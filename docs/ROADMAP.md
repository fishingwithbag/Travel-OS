# Implementation roadmap

| Milestone | Deliverable | Exit condition |
|---|---|---|
| S0 | Clean repository and architecture decisions | No private source or credentials are tracked |
| S1 | Generic trip model and IndexedDB planner | Trips and itinerary items survive reloads |
| S2 | Firebase setup wizard and tenant rules | Authenticated membership controls all cloud access |
| S3 | Optional Google browser features | Core planner remains usable with no key |
| S4 | Backup, restore, accessibility and deployment checks | Clean restore and responsive browser checks pass |
| S5 | Public documentation, CI and beta | GitHub Pages deploys only after quality checks |
| S6 | [v1.0.0 · First official open-source release](https://github.com/fishingwithbag/Travel-OS/releases/tag/v1.0.0) | Package, demo, documentation and release agree on the version. Previous tags remain available. |

The [verification checklist](RELEASE_ACCEPTANCE.zh-TW.md) tracks physical phone tests, simultaneous edits across devices, cloud group transfers and switching between live Firebase projects. Google place search and route estimates remain optional. Trips can be planned manually and opened in Google Maps.
