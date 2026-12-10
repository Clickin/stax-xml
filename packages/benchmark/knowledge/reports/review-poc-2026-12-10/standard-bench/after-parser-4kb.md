clk: ~3.95 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                             |              avg |         min |         p75 |         p99 |         max |
| ------------------------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| stax-xml EventReaderSync (JS object)  | `282.48 µs/iter` | `123.42 µs` | `300.50 µs` | `344.38 µs` | `452.58 µs` |
| stax-xml StreamReaderSync (JS object) | `234.18 µs/iter` | `144.17 µs` | `263.92 µs` | `291.75 µs` | `301.42 µs` |
| stax-xml Converter API (JS object)    | `285.54 µs/iter` | `170.71 µs` | `317.50 µs` | `464.38 µs` | `504.75 µs` |
| fast-xml-parser XMLParser (JS object) | `369.80 µs/iter` | `230.75 µs` | `399.92 µs` | `507.25 µs` | `604.38 µs` |
| txml parse (JS object)                | ` 17.02 µs/iter` | ` 16.85 µs` | ` 17.09 µs` | ` 17.19 µs` | ` 17.19 µs` |
| xml2js parseString (JS object)        | `462.30 µs/iter` | `194.83 µs` | `533.54 µs` | `581.17 µs` | `592.79 µs` |
