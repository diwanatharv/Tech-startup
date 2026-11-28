# Python legacy vs refactor

- seed: `full`
- cases: 10005
- matches (within tolerance): 9971
- mismatches: 34
- position tolerance: 0.0001 cm (= 0.001 mm)
- utilization tolerance: 0.01 pp (display display-only drift)
- generated: 2026-11-27T11:32:35.303Z

## First 34 mismatches
### case 844
```json
{
  "id": 844,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 22.8,
      "w": 41,
      "h": 77.2,
      "qty": 2918
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=504 unfit=2414 util=62.11
new:    fitted=560 unfit=2358 util=69.01
diffs: fitted_count legacy=504 new=560; unfit_count legacy=2414 new=2358; utilization_pct legacy=62.11 new=69.01; placements.length legacy=504 new=560

### case 1149
```json
{
  "id": 1149,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 50.4,
      "w": 22.8,
      "h": 122.9,
      "qty": 2528
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=200 unfit=2328 util=48.23
new:    fitted=220 unfit=2308 util=53.05
diffs: fitted_count legacy=200 new=220; unfit_count legacy=2328 new=2308; utilization_pct legacy=48.23 new=53.05; placements.length legacy=200 new=220

### case 1749
```json
{
  "id": 1749,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 115.7,
      "w": 80.1,
      "h": 50.3,
      "qty": 1506
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=72 unfit=1434 util=57.31
new:    fitted=80 unfit=1426 util=63.68
diffs: fitted_count legacy=72 new=80; unfit_count legacy=1434 new=1426; utilization_pct legacy=57.31 new=63.68; placements.length legacy=72 new=80

### case 2494
```json
{
  "id": 2494,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 32.1,
      "w": 17.8,
      "h": 85.8,
      "qty": 307
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=307 unfit=0 util=25.7
new:    fitted=307 unfit=0 util=25.7
diffs: placements[64].x legacy=0 new=1139.2 (diff 1139.2)

### case 2927
```json
{
  "id": 2927,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 148,
      "w": 5.7,
      "h": 44.3,
      "qty": 2868
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=1365 unfit=1503 util=87.11
new:    fitted=1400 unfit=1468 util=89.34
diffs: fitted_count legacy=1365 new=1400; unfit_count legacy=1503 new=1468; utilization_pct legacy=87.11 new=89.34; placements.length legacy=1365 new=1400

### case 2952
```json
{
  "id": 2952,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 80.2,
      "w": 80.1,
      "h": 56.8,
      "qty": 1758
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=120 unfit=1638 util=57.82
new:    fitted=120 unfit=1638 util=57.82
diffs: placements[0].l legacy=80.1 new=80.2 (diff 0.10000000000000853)

### case 3651
```json
{
  "id": 3651,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 81.5,
      "w": 70.4,
      "h": 14.8,
      "qty": 2262
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=588 unfit=1674 util=85.26
new:    fitted=630 unfit=1632 util=91.35
diffs: fitted_count legacy=588 new=630; unfit_count legacy=1674 new=1632; utilization_pct legacy=85.26 new=91.35; placements.length legacy=588 new=630

### case 3929
```json
{
  "id": 3929,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 95.7,
      "w": 115.5,
      "h": 14.8,
      "qty": 1666
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=280 unfit=1386 util=78.22
new:    fitted=300 unfit=1366 util=83.8
diffs: fitted_count legacy=280 new=300; unfit_count legacy=1386 new=1366; utilization_pct legacy=78.22 new=83.8; placements.length legacy=280 new=300

### case 4138
```json
{
  "id": 4138,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 45.1,
      "w": 80.2,
      "h": 135.7,
      "qty": 1010
    }
  ],
  "container": {
    "type": "40ft_open_top"
  }
}
```
legacy: fitted=70 unfit=940 util=53.3
new:    fitted=75 unfit=935 util=57.11
diffs: fitted_count legacy=70 new=75; unfit_count legacy=940 new=935; utilization_pct legacy=53.3 new=57.11; placements.length legacy=70 new=75

### case 4283
```json
{
  "id": 4283,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 22.8,
      "w": 45.6,
      "h": 79.8,
      "qty": 323
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=323 unfit=0 util=45.76
new:    fitted=323 unfit=0 util=45.76
diffs: placements[0].l legacy=45.6 new=22.8 (diff 22.8)

### case 4437
```json
{
  "id": 4437,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 9.9,
      "w": 22.8,
      "h": 77,
      "qty": 152
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=152 unfit=0 util=4.51
new:    fitted=152 unfit=0 util=4.51
diffs: placements[0].l legacy=22.8 new=9.9 (diff 12.9)

### case 4488
```json
{
  "id": 4488,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 80.2,
      "w": 64.2,
      "h": 54.3,
      "qty": 677
    }
  ],
  "container": {
    "type": "40ft_open_top"
  }
}
```
legacy: fitted=168 unfit=509 util=72.86
new:    fitted=180 unfit=497 util=78.07
diffs: fitted_count legacy=168 new=180; unfit_count legacy=509 new=497; utilization_pct legacy=72.86 new=78.07; placements.length legacy=168 new=180

### case 4776
```json
{
  "id": 4776,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 40.1,
      "w": 8.1,
      "h": 72.1,
      "qty": 2300
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=2300 unfit=0 util=71.13
new:    fitted=2300 unfit=0 util=71.13
diffs: placements[29].x legacy=0 new=1162.9 (diff 1162.9)

### case 5256
```json
{
  "id": 5256,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 5.2,
      "w": 85.5,
      "h": 76.7,
      "qty": 2010
    }
  ],
  "container": {
    "type": "20ft_standard"
  }
}
```
legacy: fitted=792 unfit=1218 util=81.99
new:    fitted=810 unfit=1200 util=83.85
diffs: fitted_count legacy=792 new=810; unfit_count legacy=1218 new=1200; utilization_pct legacy=81.99 new=83.85; placements.length legacy=792 new=810

### case 5470
```json
{
  "id": 5470,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 40.1,
      "w": 46.1,
      "h": 93.1,
      "qty": 2790
    }
  ],
  "container": {
    "type": "40ft_open_top"
  }
}
```
legacy: fitted=290 unfit=2500 util=77.42
new:    fitted=300 unfit=2490 util=80.09
diffs: fitted_count legacy=290 new=300; unfit_count legacy=2500 new=2490; utilization_pct legacy=77.42 new=80.09; placements.length legacy=290 new=300

### case 5533
```json
{
  "id": 5533,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 111.8,
      "w": 89.7,
      "h": 14.8,
      "qty": 1757
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=336 unfit=1421 util=85.16
new:    fitted=360 unfit=1397 util=91.24
diffs: fitted_count legacy=336 new=360; unfit_count legacy=1421 new=1397; utilization_pct legacy=85.16 new=91.24; placements.length legacy=336 new=360

### case 5734
```json
{
  "id": 5734,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 15.3,
      "w": 115.7,
      "h": 114.4,
      "qty": 2479
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=126 unfit=2353 util=43.57
new:    fitted=140 unfit=2339 util=48.41
diffs: fitted_count legacy=126 new=140; unfit_count legacy=2353 new=2339; utilization_pct legacy=43.57 new=48.41; placements.length legacy=126 new=140

### case 6027
```json
{
  "id": 6027,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 40.1,
      "w": 10.9,
      "h": 13.5,
      "qty": 737
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=737 unfit=0 util=5.74
new:    fitted=737 unfit=0 util=5.74
diffs: placements[29].x legacy=0 new=1162.9 (diff 1162.9)

### case 6087
```json
{
  "id": 6087,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 64.3,
      "w": 5.2,
      "h": 102.1,
      "qty": 878
    }
  ],
  "container": {
    "type": "40ft_standard"
  }
}
```
legacy: fitted=878 unfit=0 util=44.55
new:    fitted=878 unfit=0 util=44.55
diffs: placements[792].y legacy=0 new=228.8 (diff 228.8)

### case 6935
```json
{
  "id": 6935,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 82.4,
      "w": 80.2,
      "h": 69.4,
      "qty": 988
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=84 unfit=904 util=50.88
new:    fitted=90 unfit=898 util=54.51
diffs: fitted_count legacy=84 new=90; unfit_count legacy=904 new=898; utilization_pct legacy=50.88 new=54.51; placements.length legacy=84 new=90

### case 7396
```json
{
  "id": 7396,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 72.9,
      "w": 80.2,
      "h": 40,
      "qty": 347
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=252 unfit=95 util=77.83
new:    fitted=270 unfit=77 util=83.39
diffs: fitted_count legacy=252 new=270; unfit_count legacy=95 new=77; utilization_pct legacy=77.83 new=83.39; placements.length legacy=252 new=270

### case 7844
```json
{
  "id": 7844,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 142.5,
      "w": 5.2,
      "h": 62.3,
      "qty": 963
    }
  ],
  "container": {
    "type": "20ft_standard"
  }
}
```
legacy: fitted=528 unfit=435 util=74
new:    fitted=540 unfit=423 util=75.68
diffs: fitted_count legacy=528 new=540; unfit_count legacy=435 new=423; utilization_pct legacy=74 new=75.68; placements.length legacy=528 new=540

### case 7855
```json
{
  "id": 7855,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 39.5,
      "w": 5.2,
      "h": 47.5,
      "qty": 2421
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=2421 unfit=0 util=31.19
new:    fitted=2421 unfit=0 util=31.19
diffs: placements[1320].y legacy=0 new=228.8 (diff 228.8)

### case 8026
```json
{
  "id": 8026,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 115.7,
      "w": 29.6,
      "h": 102.8,
      "qty": 2932
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=126 unfit=2806 util=75.75
new:    fitted=140 unfit=2792 util=84.16
diffs: fitted_count legacy=126 new=140; unfit_count legacy=2806 new=2792; utilization_pct legacy=75.75 new=84.16; placements.length legacy=126 new=140

### case 8054
```json
{
  "id": 8054,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 5.2,
      "w": 98,
      "h": 71.9,
      "qty": 1355
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=1355 unfit=0 util=65.56
new:    fitted=1355 unfit=0 util=65.56
diffs: placements[528].y legacy=0 new=228.8 (diff 228.8)

### case 8067
```json
{
  "id": 8067,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 5.2,
      "w": 89.4,
      "h": 125.5,
      "qty": 828
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=828 unfit=0 util=63.79
new:    fitted=828 unfit=0 util=63.79
diffs: placements[572].y legacy=0 new=228.8 (diff 228.8)

### case 8273
```json
{
  "id": 8273,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 35.9,
      "w": 40.1,
      "h": 33.3,
      "qty": 2746
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=1392 unfit=1354 util=88.12
new:    fitted=1440 unfit=1306 util=91.16
diffs: fitted_count legacy=1392 new=1440; unfit_count legacy=1354 new=1306; utilization_pct legacy=88.12 new=91.16; placements.length legacy=1392 new=1440

### case 8379
```json
{
  "id": 8379,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 72.1,
      "w": 115.7,
      "h": 35.2,
      "qty": 1011
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=162 unfit=849 util=81.23
new:    fitted=180 unfit=831 util=90.25
diffs: fitted_count legacy=162 new=180; unfit_count legacy=849 new=831; utilization_pct legacy=81.23 new=90.25; placements.length legacy=162 new=180

### case 8414
```json
{
  "id": 8414,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 5.2,
      "w": 84.8,
      "h": 90.2,
      "qty": 2802
    }
  ],
  "container": {
    "type": "40ft_standard"
  }
}
```
legacy: fitted=1232 unfit=1570 util=72.83
new:    fitted=1260 unfit=1542 util=74.49
diffs: fitted_count legacy=1232 new=1260; unfit_count legacy=1570 new=1542; utilization_pct legacy=72.83 new=74.49; placements.length legacy=1232 new=1260

### case 8522
```json
{
  "id": 8522,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 40.1,
      "w": 71.3,
      "h": 66.1,
      "qty": 2489
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=348 unfit=2141 util=86.85
new:    fitted=360 unfit=2129 util=89.85
diffs: fitted_count legacy=348 new=360; unfit_count legacy=2141 new=2129; utilization_pct legacy=86.85 new=89.85; placements.length legacy=348 new=360

### case 8655
```json
{
  "id": 8655,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 70.5,
      "w": 11.4,
      "h": 148.2,
      "qty": 1222
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=304 unfit=918 util=61.83
new:    fitted=320 unfit=902 util=65.08
diffs: fitted_count legacy=304 new=320; unfit_count legacy=918 new=902; utilization_pct legacy=61.83 new=65.08; placements.length legacy=304 new=320

### case 8867
```json
{
  "id": 8867,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 18.9,
      "w": 40.1,
      "h": 103.1,
      "qty": 703
    }
  ],
  "container": {
    "type": "40ft_hc"
  }
}
```
legacy: fitted=696 unfit=7 util=71.82
new:    fitted=703 unfit=0 util=72.54
diffs: fitted_count legacy=696 new=703; unfit_count legacy=7 new=0; utilization_pct legacy=71.82 new=72.54; placements.length legacy=696 new=703

### case 9402
```json
{
  "id": 9402,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 115.7,
      "w": 87.1,
      "h": 56.5,
      "qty": 2659
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=54 unfit=2605 util=52.5
new:    fitted=60 unfit=2599 util=58.34
diffs: fitted_count legacy=54 new=60; unfit_count legacy=2605 new=2599; utilization_pct legacy=52.5 new=58.34; placements.length legacy=54 new=60

### case 9968
```json
{
  "id": 9968,
  "seed": "full",
  "items": [
    {
      "name": "Box",
      "l": 141.9,
      "w": 115.7,
      "h": 73.7,
      "qty": 935
    }
  ],
  "container": {
    "type": "40ft_reefer"
  }
}
```
legacy: fitted=27 unfit=908 util=55.79
new:    fitted=30 unfit=905 util=61.98
diffs: fitted_count legacy=27 new=30; unfit_count legacy=908 new=905; utilization_pct legacy=55.79 new=61.98; placements.length legacy=27 new=30
