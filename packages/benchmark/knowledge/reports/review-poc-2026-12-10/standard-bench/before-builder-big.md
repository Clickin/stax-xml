clk: ~4.00 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                            |              avg |         min |         p75 |         p99 |         max |
| ------------------------------------ | ---------------- | ----------- | ----------- | ----------- | ----------- |
| fast-xml-parser builder (big.json)   | ` 16.49 ms/iter` | ` 14.77 ms` | ` 17.09 ms` | ` 17.84 ms` | ` 17.86 ms` |
| stax-xml writer (big.json)           | ` 27.97 ms/iter` | ` 26.38 ms` | ` 29.08 ms` | ` 29.99 ms` | ` 30.25 ms` |
| stax-xml writer sync (big.json)      | ` 11.60 ms/iter` | ` 10.30 ms` | ` 12.22 ms` | ` 12.65 ms` | ` 12.71 ms` |
| stax-xml writer sync sink (big.json) | `  9.97 ms/iter` | `  6.24 ms` | ` 13.54 ms` | ` 13.76 ms` | ` 13.83 ms` |
