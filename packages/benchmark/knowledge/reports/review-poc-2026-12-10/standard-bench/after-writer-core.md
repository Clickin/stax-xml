clk: ~4.01 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                               |              avg |         min |         p75 |         p99 |         max |
| --------------------------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| sync writer core (pretty, 250 books)    | `848.42 µs/iter` | `608.21 µs` | `891.88 µs` | `936.54 µs` | `997.58 µs` |
| async writer core (pretty, 250 books)   | `  1.42 ms/iter` | `  1.17 ms` | `  1.44 ms` | `  1.51 ms` | `  1.55 ms` |
| sync writer core (compact, 5000 books)  | `  6.84 ms/iter` | `  3.94 ms` | `  8.33 ms` | ` 10.66 ms` | ` 10.71 ms` |
| async writer core (compact, 5000 books) | ` 14.05 ms/iter` | `  9.88 ms` | ` 15.35 ms` | ` 18.22 ms` | ` 18.22 ms` |
