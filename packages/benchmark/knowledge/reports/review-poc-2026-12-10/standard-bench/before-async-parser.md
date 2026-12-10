clk: ~4.00 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark            |              avg |         min |         p75 |         p99 |         max |
| -------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| async parser (1MB)   | ` 12.52 ms/iter` | `  7.54 ms` | ` 12.09 ms` | ` 20.84 ms` | ` 20.96 ms` |
| sync parser (1MB)    | `  9.83 ms/iter` | `  6.00 ms` | ` 15.71 ms` | ` 16.98 ms` | ` 17.07 ms` |
| async parser (10MB)  | ` 85.23 ms/iter` | ` 84.18 ms` | ` 85.59 ms` | ` 87.05 ms` | ` 87.20 ms` |
| sync parser (10MB)   | ` 63.93 ms/iter` | ` 63.31 ms` | ` 64.16 ms` | ` 64.68 ms` | ` 64.73 ms` |
| async parser (100MB) | `800.88 ms/iter` | `787.77 ms` | `801.76 ms` | `817.00 ms` | `818.91 ms` |
| sync parser (100MB)  | `586.64 ms/iter` | `572.86 ms` | `590.22 ms` | `594.92 ms` | `601.40 ms` |
| async parser (1GB)   | `   7.95 s/iter` | `   7.87 s` | `   7.98 s` | `   8.00 s` | `   8.04 s` |
