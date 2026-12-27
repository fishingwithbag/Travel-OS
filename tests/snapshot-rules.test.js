// Direct writes against the production Rules; bypass all application validation.
import {afterAll,beforeAll,beforeEach,describe,expect,it} from 'vitest';
import {assertFails,assertSucceeds,initializeTestEnvironment} from '@firebase/rules-unit-testing';
import {readFile} from 'node:fs/promises';
import {get,ref,set,update} from 'firebase/database';
import * as databaseSdk from 'firebase/database';
import {createExpense,createPlace,createRental,createStay,createItem,createTrip,touchTrip,validateBackup,restoredTripCopy} from '../src/domain/trip.js';
import {removeGroup} from '../src/domain/groups.js';
import {FirebaseTripStore,serializeFirebaseTrip,firebaseTripValue} from '../src/storage/firebase-store.js';
import {prepareStoreSwitch} from '../src/storage/store-switch.js';

let environment,source;
const target=uid=>ref(environment.authenticatedContext(uid).database(),'trips/trip-a');
const publish=next=>({head:next.revision,[`versions/${next.revision}`]:serializeFirebaseTrip(next),[`versions/${next.revision-1}`]:null});
function addBookings(trip) {
  trip.rentals=[createRental({company:'Example rental',groupId:'a',pickupDate:trip.startDate,pickupTime:'09:00',pickupLocation:'Station',returnDate:trip.endDate,returnTime:'18:00',returnLocation:'Airport',amount:45,currency:'USD'},trip,'rental')];
  trip.stays=[createStay({title:'Example hotel',location:'Example street',checkInDate:trip.startDate,checkInTime:'15:00',checkOutDate:trip.endDate,checkOutTime:'11:00',guests:2,groupId:'a',amount:9000,currency:'JPY'},trip,'stay')];
  trip.expenses=[createExpense({title:'Dinner',date:trip.startDate,amount:10,splitCount:3,groupId:'a',currency:'USD'},trip,'expense')];
}
async function connect(uid,project=environment) {
  const store=new FirebaseTripStore(async()=>[
    {initializeApp:()=>({}),deleteApp:async()=>{}},
    {getAuth:()=>({}),setPersistence:async()=>{},inMemoryPersistence:{},signInWithEmailAndPassword:async()=>({user:{uid}}),signOut:async()=>{}},
    {...databaseSdk,getDatabase:()=>project.authenticatedContext(uid).database()},
  ]);
  await store.connect({projectId:project.projectId},{email:'emulator@example.com',password:'emulator-only'});
  return store;
}

beforeAll(async()=>{
  const rules=JSON.parse(await readFile(new URL('../firebase/database.rules.json',import.meta.url),'utf8'));
  environment=await initializeTestEnvironment({projectId:'demo-travel-os-snapshot',database:{rules:JSON.stringify(rules)}});
});
beforeEach(async()=>{
  source={...createTrip({title:'Snapshot example',destination:'Example',startDate:'2027-01-01',endDate:'2027-01-02',timeZone:'UTC'},'trip-a'),groups:[{id:'a',name:'A'},{id:'b',name:'B'}]};
  source.items=[createItem({title:'Museum',type:'place',date:source.startDate,groupId:'a',parking:{mode:'split',byGroup:{a:{primary:{name:'Garage'},notes:'Entrance'}}}},source,'item')];
  await environment.clearDatabase();
  await assertSucceeds(set(target('owner'),{ownerId:'owner',members:{owner:'owner',editor:'editor',viewer:'viewer'},head:1,versions:{1:serializeFirebaseTrip(source)}}));
});
afterAll(async()=>environment?.cleanup());

describe('Immutable snapshots: production Rules',()=>{
  it('isolates the same UID, trip and place IDs across two database namespaces and back',async()=>{
    const rules=await readFile(new URL('../firebase/database.rules.json',import.meta.url),'utf8');
    const second=await initializeTestEnvironment({projectId:'demo-travel-os-second',database:{rules}});
    const stores=[];
    try {
      await second.clearDatabase();
      await environment.withSecurityRulesDisabled(context=>set(ref(context.database(),'userTrips/owner/trip-a'),true));
      const first=await connect('owner');stores.push(first);
      const place=createPlace({title:'First favorite',favorite:true},'same-place');
      await first.saveTrip(touchTrip({...source,places:[place]}));
      const other=await connect('owner',second);stores.push(other);
      expect(await prepareStoreSwitch(first,other)).toEqual([]);
      await expect(first.getTrip(source.id)).rejects.toThrow(/登入/);
      await other.saveTrip({...source,title:'Second project',places:[{...place,title:'Second place',favorite:false}]});
      expect((await other.listTrips())[0].places[0]).toMatchObject({title:'Second place',favorite:false});
      const back=await connect('owner');stores.push(back);
      const trips=await prepareStoreSwitch(other,back);
      expect(trips).toHaveLength(1);
      expect(trips[0]).toMatchObject({id:source.id,title:source.title,places:[place]});
      await expect(other.getTrip(source.id)).rejects.toThrow(/登入/);
    } finally {
      await Promise.all(stores.map(store=>store.close()));
      await second.cleanup();
    }
  });
  it('requires old-version cleanup in the same publish and rejects extra retained history',async()=>{
    const next=touchTrip(source);
    await assertFails(update(target('editor'),{head:2,'versions/2':serializeFirebaseTrip(next)}));
    await assertSucceeds(update(target('editor'),publish(next)));
    const raw=(await get(target('owner'))).val();
    expect(Object.keys(raw.versions)).toEqual(['2']);
  });
  it.each(['owner','editor'])('rejects %s partial deletion and mutation of a published snapshot',async uid=>{
    await assertFails(update(target(uid),{'versions/1/groups/a':null}));
    await assertFails(update(target(uid),{'versions/1/items/item/title':'Changed'}));
    await assertFails(update(target(uid),{'versions/1':null}));
  });
  it('rejects orphaned group and parking references even when copied unchanged',async()=>{
    const changes=publish(touchTrip(source)),raw=changes['versions/2'];
    delete raw.groups.a;
    await assertFails(update(target('editor'),changes));
    raw.items.item.groupId='b';
    await assertFails(update(target('editor'),changes));
    raw.items.item.parking.byGroup={b:raw.items.item.parking.byGroup.a};
    await assertSucceeds(update(target('editor'),changes));
  });
  it('recovers a damaged current snapshot only on save and transfers every reference through the SDK',async()=>{
    addBookings(source);
    const raw=serializeFirebaseTrip(source);
    delete raw.groups.a;
    await environment.withSecurityRulesDisabled(context=>update(ref(context.database()),{
      'trips/trip-a/versions/1':raw,'userTrips/editor/trip-a':true,'userTrips/viewer/trip-a':true,
    }));
    const editor=await connect('editor'),viewer=await connect('viewer');
    try {
      const before=(await get(target('owner'))).val(),preview=await editor.getTrip(source.id);
      expect(editor.needsMigration(source.id)).toBe(false);
      expect(editor.groupRecovery(source.id)).toEqual([{id:'a',name:'待確認群組 1'}]);
      await assertFails(viewer.saveTrip(touchTrip(preview)));
      expect((await get(target('owner'))).val()).toEqual(before);
      await editor.saveTrip(touchTrip(preview));
      expect(editor.groupRecovery(source.id)).toEqual([]);
      let current=await editor.getTrip(source.id);
      expect(current.groups).toContainEqual({id:'a',name:'待確認群組 1'});
      expect(editor.groupRecovery(source.id)).toEqual([]);
      for(const [from,to] of [['a','b'],['b','']]) {
        await editor.saveTrip(touchTrip(removeGroup(current,from,to)));
        current=await viewer.getTrip(source.id);
        expect(current.groups.map(group=>group.id)).toEqual(to ? ['b'] : []);
        for(const field of ['rentals','stays','expenses']) expect(current[field]).toEqual([{...source[field][0],groupId:to}]);
        const parking=source.items[0].parking.byGroup.a;
        expect(current.items[0].groupId).toBe(to);
        expect(current.items[0].parking).toMatchObject(to ? {mode:'split',byGroup:{b:parking}} : {mode:'shared',...parking});
        expect(viewer.groupRecovery(source.id)).toEqual([]);
      }
      expect((await get(target('owner'))).val().members).toEqual(before.members);
    } finally {await editor.disconnect();await viewer.disconnect();}
  });
  it('rejects a stale transfer after the owner adds conflicting parking and updates reservations',async()=>{
    await environment.withSecurityRulesDisabled(context=>update(ref(context.database()),{
      'userTrips/editor/trip-a':true,'userTrips/owner/trip-a':true,
    }));
    const owner=await connect('owner'),editor=await connect('editor');
    try {
      const stale=touchTrip(removeGroup(await editor.getTrip(source.id),'a','b'));
      addBookings(source);
      source.items[0].parking.byGroup.b={backup:{name:'Other garage',walkMinutes:0,feeMinor:800,currency:'JPY'}};
      const winner=touchTrip(source);
      await owner.saveTrip(winner);
      await expect(editor.saveTrip(stale)).rejects.toThrow(/其他裝置更新/);
      const refreshed=await editor.getTrip(source.id);
      expect(()=>removeGroup(refreshed,'a','b')).toThrow(/已有停車/);
      expect(()=>removeGroup(refreshed,'a','')).toThrow(/其他群組/);
      const stored=firebaseTripValue((await get(target('viewer'))).val());
      expect(stored.revision).toBe(2);
      expect(stored.items.item.parking.byGroup).toMatchObject(source.items[0].parking.byGroup);
      for(const field of ['rentals','stays','expenses']) expect(refreshed[field]).toEqual(winner[field]);
    } finally {await owner.disconnect();await editor.disconnect();}
  });
  it('allows complete transfer and atomic cleanup without retaining unbounded history',async()=>{
    const next=touchTrip(removeGroup(source,'a','b'));
    await assertSucceeds(update(target('editor'),{...publish(next),'versions/1':null}));
    const final=touchTrip(removeGroup(next,'b',''));
    await assertSucceeds(update(target('editor'),{...publish(final),'versions/2':null}));
    await assertFails(update(target('editor'),{'versions/1':serializeFirebaseTrip(source)}));
  });
  it('rejects head-only, unpublished, stale and skipped revisions',async()=>{
    const next=touchTrip(source);
    await assertFails(update(target('editor'),{head:2}));
    await assertFails(update(target('editor'),{'versions/2':serializeFirebaseTrip(next)}));
    await assertFails(update(target('editor'),publish({...next,revision:3})));
    await assertSucceeds(update(target('editor'),publish(next)));
    await assertFails(update(target('editor'),publish(next)));
    await assertFails(update(target('editor'),{head:1}));
    await assertFails(update(target('owner'),{head:null}));
    await assertFails(update(target('owner'),{versions:null}));
  });
  it('rejects extra pre-seeded revisions during initial creation',async()=>{
    await assertSucceeds(set(target('owner'),null));
    await assertFails(set(target('owner'),{
      ownerId:'owner',members:{owner:'owner'},head:1,
      versions:{1:serializeFirebaseTrip(source),2:serializeFirebaseTrip(touchTrip(source))},
    }));
  });
  it('rejects viewer/outsider writes, outsider reads and editor escalation',async()=>{
    for(const uid of ['viewer','outsider']) await assertFails(update(target(uid),publish(touchTrip(source))));
    await assertFails(get(target('outsider')));
    await assertFails(update(target('editor'),{'members/editor':'owner'}));
    await assertFails(update(target('owner'),{'members/owner':null}));
    await assertSucceeds(update(target('owner'),{'members/editor':'viewer'}));
    await assertFails(update(target('editor'),publish(touchTrip(source))));
  });
  it('allows only the owner to delete the whole trip',async()=>{
    await assertFails(set(target('editor'),null));
    await assertSucceeds(set(target('owner'),null));
  });
  it('freezes legacy writes and permits only an atomic owner migration',async()=>{
    const legacy={ownerId:'owner',members:{owner:'owner',editor:'editor',viewer:'viewer'},data:serializeFirebaseTrip(source)};
    await environment.withSecurityRulesDisabled(context=>set(ref(context.database(),'trips/trip-a'),legacy));
    for(const uid of ['owner','editor','viewer']) {
      await assertSucceeds(get(target(uid)));
      await assertFails(update(target(uid),{'data/title':'Old writer','data/revision':2}));
      await assertFails(update(target(uid),{data:null}));
    }
    const next=touchTrip(source),migration={data:null,head:2,'versions/2':serializeFirebaseTrip(next)};
    await assertFails(update(target('editor'),migration));
    await assertFails(update(target('owner'),{...migration,data:legacy.data}));
    await assertFails(update(target('owner'),{...migration,head:3}));
    await assertSucceeds(update(target('owner'),migration));
    expect((await get(target('owner'))).val().members).toEqual(legacy.members);
    await assertFails(update(target('owner'),{'data':legacy.data}));
  });
  it('rejects an invalid migration atomically and leaves all legacy data untouched',async()=>{
    const legacy={ownerId:'owner',members:{owner:'owner'},data:serializeFirebaseTrip(source)};
    await environment.withSecurityRulesDisabled(context=>set(ref(context.database(),'trips/trip-a'),legacy));
    const before=(await get(target('owner'))).val();
    const invalid=serializeFirebaseTrip(touchTrip(source));delete invalid.groups.a;
    await assertFails(update(target('owner'),{data:null,head:2,'versions/2':invalid}));
    expect((await get(target('owner'))).val()).toEqual(before);
    await assertFails(update(target('owner'),{data:null,head:2,'versions/2':{...serializeFirebaseTrip(touchTrip(source)),createdAt:'2020-01-01T00:00:00.000Z'}}));
  });
  it('migrates recovered data through the real SDK and restores the backup as a fresh owned trip',async()=>{
    source.places=[createPlace({title:'Example café',favorite:true},'place')];
    addBookings(source);
    const original=serializeFirebaseTrip(source);delete original.groups.a;
    const legacy={ownerId:'owner',members:{owner:'owner',editor:'editor',viewer:'viewer'},data:original};
    await environment.withSecurityRulesDisabled(async context=>{
      await set(ref(context.database(),'trips/trip-a'),legacy);
      await set(ref(context.database(),'userTrips/owner/trip-a'),true);
    });
    const owner=await connect('owner'),editor=await connect('editor');
    try {
      const before=(await get(target('owner'))).val();
      const preview=await owner.prepareMigration('trip-a');
      expect(preview.recovered).toEqual([{id:'a',name:'待確認群組 1'}]);
      expect(preview.backup.migrationOriginalData).toEqual(before.data);
      await expect(editor.migrateTrip('trip-a',1)).rejects.toThrow(/只有旅程擁有者/);
      await expect(owner.migrateTrip('trip-a',99)).rejects.toThrow(/重新下載備份/);
      expect((await get(target('owner'))).val()).toEqual(before);
      const migrated=await owner.migrateTrip('trip-a',1);
      expect(migrated.items).toEqual(source.items);expect(migrated.revision).toBe(2);
      const byId=groups=>[...groups].sort((a,b)=>a.id.localeCompare(b.id));
      expect(byId((await owner.getTrip('trip-a')).groups)).toEqual(byId(preview.trip.groups));
      for(const field of ['items','places','rentals','stays','expenses']) expect(migrated[field]).toEqual(source[field]);
      expect((await get(target('owner'))).val().members).toEqual(legacy.members);
      const restored=restoredTripCopy(validateBackup(preview.backup).trips[0],'restored');
      await owner.saveTrip(restored);
      expect(await owner.getTrip('restored')).toEqual({...restored,groups:byId(restored.groups)});
      await assertFails(get(ref(environment.authenticatedContext('viewer').database(),'trips/restored')));
      expect((await owner.getTrip('trip-a')).revision).toBe(2);
    } finally {await owner.disconnect();await editor.disconnect();}
  });
  it('allows exactly one competing SDK save and preserves the winning full snapshot',async()=>{
    await environment.withSecurityRulesDisabled(context=>set(ref(context.database(),'userTrips/owner/trip-a'),true));
    const first=await connect('owner'),second=await connect('owner');
    try {
      const results=await Promise.allSettled([
        first.saveTrip(touchTrip({...source,title:'First writer'})),
        second.saveTrip(touchTrip({...source,title:'Second writer'})),
      ]);
      expect(results.filter(result=>result.status==='fulfilled')).toHaveLength(1);
      const rejected=results.find(result=>result.status==='rejected');
      expect(rejected.reason.message).toMatch(/其他裝置更新/);
      const raw=(await get(target('owner'))).val();
      expect(Object.keys(raw.versions)).toEqual(['2']);
      expect(firebaseTripValue(raw).title).toBe(results.find(result=>result.status==='fulfilled').value.title);
    } finally {await first.disconnect();await second.disconnect();}
  });
  it('requires the current diagnostic format, so old Rules cannot falsely pass the wizard probe',async()=>{
    const check=ref(environment.authenticatedContext('owner').database(),'diagnostics/owner/check');
    await assertFails(set(check,{createdAt:Date.now()}));
    await assertFails(set(check,{createdAt:Date.now(),storageFormat:3}));
    await assertSucceeds(set(check,{createdAt:Date.now(),storageFormat:2}));
    await assertSucceeds(set(check,null));
  });
  it('fails the current connection probe against the previous diagnostic Rules',async()=>{
    const oldEnvironment=await initializeTestEnvironment({projectId:'demo-travel-os-old-rules',database:{rules:JSON.stringify({rules:{diagnostics:{$uid:{'.read':'auth != null && auth.uid === $uid','.write':'auth != null && auth.uid === $uid',$entry:{'.validate':"newData.hasChildren(['createdAt'])",createdAt:{'.validate':'newData.isNumber()'},$other:{'.validate':false}}}}}})}});
    const store=new FirebaseTripStore(async()=>[
      {initializeApp:()=>({}),deleteApp:async()=>{}},
      {getAuth:()=>({}),setPersistence:async()=>{},inMemoryPersistence:{},signInWithEmailAndPassword:async()=>({user:{uid:'owner'}}),signOut:async()=>{}},
      {...databaseSdk,getDatabase:()=>oldEnvironment.authenticatedContext('owner').database()},
    ]);
    try {await expect(store.connect({projectId:'demo-travel-os-old-rules'},{email:'emulator@example.com',password:'emulator-only'})).rejects.toThrow(/Step 2/);}
    finally {await store.disconnect();await oldEnvironment.cleanup();}
  });
});
