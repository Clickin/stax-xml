clk: ~4.00 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                            |              avg |         min |         p75 |         p99 |         max |
| ------------------------------------ | ---------------- | ----------- | ----------- | ----------- | ----------- |
| fast-xml-parser builder (big.json)   | ` 18.11 ms/iter` | ` 15.46 ms` | ` 19.27 ms` | ` 19.61 ms` | ` 19.87 ms` |
| stax-xml writer (big.json)           | ` 18.56 ms/iter` | ` 14.49 ms` | ` 22.30 ms` | ` 22.63 ms` | ` 22.66 ms` |
| stax-xml writer sync (big.json)      | `  6.14 ms/iter` | `  3.49 ms` | `  9.59 ms` | ` 10.05 ms` | ` 10.09 ms` |
| stax-xml writer sync sink (big.json) | `  6.71 ms/iter` | `  3.64 ms` | ` 10.61 ms` | ` 10.98 ms` | ` 11.01 ms` |
