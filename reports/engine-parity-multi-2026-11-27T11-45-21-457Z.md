# Multi-SKU engine parity

- seed: `loop1`
- cases: 102
- matches: 101
- mismatches: 1
- generated: 2026-11-27T11:45:21.457Z

## First 1 mismatches
### case edge-1
```json
{
  "id": "edge-1",
  "seed": "edge",
  "items": [
    {
      "name": "A",
      "l": 40,
      "w": 30,
      "h": 20,
      "qty": 50,
      "weight": 30
    }
  ],
  "container": {
    "type": "20ft_standard",
    "max_weight_kg": 1000
  }
}
```
py: fitted=33 unfit=17 util=2.4
ts: fitted=33 unfit=17 util=2.4
diffs: placements[14].x py=560 ts=0
