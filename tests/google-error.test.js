import {expect,it} from 'vitest';
import {googleServiceError} from '../src/providers/google-error.js';

it('shows only known Google status codes, never provider text, URLs or untrusted code values',()=>{
  for(const code of ['PERMISSION_DENIED','RESOURCE_EXHAUSTED','INVALID_ARGUMENT']) {
    expect(googleServiceError({code,message:'sensitive-url'},'手動資料保留。').message).toContain(code);
    expect(googleServiceError({code,message:'sensitive-url'},'手動資料保留。').message).not.toContain('sensitive-url');
  }
  for(const code of ['constructor','__proto__','https://example.test/?key=private','UNRECOGNIZED',null])
    expect(googleServiceError({code,message:'private'},'安全提示').message).toBe('安全提示');
});
