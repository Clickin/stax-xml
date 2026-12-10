clk: ~4.01 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                               |              avg |         min |         p75 |         p99 |         max |
| --------------------------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| sync writer core (pretty, 250 books)    | `925.11 µs/iter` | `566.42 µs` | `  1.00 ms` | `  1.07 ms` | `  1.08 ms` |
| async writer core (pretty, 250 books)   | `  1.92 ms/iter` | `  1.56 ms` | `  2.00 ms` | `  2.12 ms` | `  2.15 ms` |
| sync writer core (compact, 5000 books)  | ` 10.76 ms/iter` | `  4.95 ms` | ` 14.60 ms` | ` 16.11 ms` | ` 16.21 ms` |
| async writer core (compact, 5000 books) | ` 21.57 ms/iter` | ` 16.04 ms` | ` 22.99 ms` | ` 25.13 ms` | ` 25.42 ms` |
