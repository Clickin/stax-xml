clk: ~4.01 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                 |              avg |         min |         p75 |         p99 |         max |
| ------------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| fast-xml-parser builder   | ` 94.92 µs/iter` | ` 89.33 µs` | ` 96.13 µs` | `108.08 µs` | `114.96 µs` |
| stax-xml writer           | `125.79 µs/iter` | `114.38 µs` | `127.83 µs` | `156.88 µs` | `201.00 µs` |
| stax-xml writer sync      | `  5.73 µs/iter` | `  5.55 µs` | `  5.77 µs` | `  6.04 µs` | `  6.05 µs` |
| stax-xml writer sync sink | `  6.59 µs/iter` | `  6.40 µs` | `  6.64 µs` | `  6.93 µs` | `  6.95 µs` |
| xml2js builder            | `156.28 µs/iter` | `139.96 µs` | `158.71 µs` | `187.67 µs` | `226.38 µs` |
