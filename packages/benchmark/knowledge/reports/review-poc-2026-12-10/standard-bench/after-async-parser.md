clk: ~4.01 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark            |              avg |         min |         p75 |         p99 |         max |
| -------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| async parser (1MB)   | ` 12.03 ms/iter` | `  7.23 ms` | ` 12.26 ms` | ` 19.56 ms` | ` 19.59 ms` |
| sync parser (1MB)    | `  9.76 ms/iter` | `  5.81 ms` | ` 14.60 ms` | ` 15.37 ms` | ` 15.59 ms` |
| async parser (10MB)  | ` 80.04 ms/iter` | ` 79.46 ms` | ` 80.33 ms` | ` 80.67 ms` | ` 80.84 ms` |
| sync parser (10MB)   | ` 59.55 ms/iter` | ` 59.16 ms` | ` 59.69 ms` | ` 59.95 ms` | ` 60.36 ms` |
| async parser (100MB) | `741.05 ms/iter` | `737.96 ms` | `742.74 ms` | `744.73 ms` | `745.63 ms` |
| sync parser (100MB)  | `542.88 ms/iter` | `537.70 ms` | `547.01 ms` | `547.49 ms` | `548.19 ms` |
| async parser (1GB)   | `   7.39 s/iter` | `   7.24 s` | `   7.44 s` | `   7.45 s` | `   7.46 s` |
