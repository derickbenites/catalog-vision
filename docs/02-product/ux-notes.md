# UX and product notes

## Surfaces

- **Consumer-facing flow:** minimal friction upload + optional prompt + results list/grid  
- **Admin / back-office:** clearly separated route or tab; avoids confusion with shopper UX  

## States

- **Loading:** AI + DB latency — show progress or skeleton  
- **Empty:** no image submitted yet — instruct acceptable formats/size  
- **No good matches:** optional honest copy (nice-to-have per brief); prefer suggesting prompt refinement if implemented  
- **API failure:** distinguish user misconfiguration (bad key) vs. upstream outage  

## Edge cases (nice-to-have)

Low-light photos, non-furniture images, occlusions — degrade gracefully without crashing.

Cross-reference functional priorities in [Requirements & flows](requirements-and-flows.md).
