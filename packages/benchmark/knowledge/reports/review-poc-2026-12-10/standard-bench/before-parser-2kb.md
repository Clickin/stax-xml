clk: ~4.18 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                             |              avg |         min |         p75 |         p99 |         max |
| ------------------------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| stax-xml EventReaderSync (JS object)  | `184.52 µs/iter` | `173.38 µs` | `185.54 µs` | `216.63 µs` | `375.54 µs` |
| stax-xml StreamReaderSync (JS object) | `162.37 µs/iter` | `153.46 µs` | `163.96 µs` | `180.67 µs` | `194.00 µs` |
| stax-xml Converter API (JS object)    | `195.80 µs/iter` | `180.38 µs` | `196.71 µs` | `305.08 µs` | `398.96 µs` |
| fast-xml-parser XMLParser (JS object) | `240.32 µs/iter` | `220.29 µs` | `244.92 µs` | `281.71 µs` | `294.29 µs` |
| txml parse (JS object)                | `  7.65 µs/iter` | `  7.53 µs` | `  7.68 µs` | `  7.77 µs` | `  7.78 µs` |
| xml2js parseString (JS object)        | `318.47 µs/iter` | `266.00 µs` | `322.17 µs` | `383.13 µs` | `512.17 µs` |
