clk: ~4.01 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                 |              avg |         min |         p75 |         p99 |         max |
| ------------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| fast-xml-parser builder   | ` 94.39 µs/iter` | ` 89.46 µs` | ` 95.38 µs` | `107.88 µs` | `120.58 µs` |
| stax-xml writer           | `145.36 µs/iter` | `133.21 µs` | `147.46 µs` | `179.96 µs` | `219.13 µs` |
| stax-xml writer sync      | `  8.71 µs/iter` | `  8.45 µs` | `  8.79 µs` | `  8.86 µs` | `  8.89 µs` |
| stax-xml writer sync sink | ` 10.12 µs/iter` | `  9.96 µs` | ` 10.20 µs` | ` 10.28 µs` | ` 10.30 µs` |
| xml2js builder            | `156.76 µs/iter` | `139.96 µs` | `159.63 µs` | `189.63 µs` | `275.25 µs` |
