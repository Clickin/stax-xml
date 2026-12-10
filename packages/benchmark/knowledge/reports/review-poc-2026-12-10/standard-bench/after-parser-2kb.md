clk: ~4.02 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                             |              avg |         min |         p75 |         p99 |         max |
| ------------------------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| stax-xml EventReaderSync (JS object)  | `179.94 µs/iter` | `169.75 µs` | `180.83 µs` | `201.04 µs` | `331.92 µs` |
| stax-xml StreamReaderSync (JS object) | `154.62 µs/iter` | `144.08 µs` | `156.17 µs` | `178.04 µs` | `210.38 µs` |
| stax-xml Converter API (JS object)    | `191.63 µs/iter` | `177.42 µs` | `191.63 µs` | `310.54 µs` | `423.08 µs` |
| fast-xml-parser XMLParser (JS object) | `243.91 µs/iter` | `222.04 µs` | `248.63 µs` | `293.29 µs` | `304.42 µs` |
| txml parse (JS object)                | `  7.57 µs/iter` | `  7.46 µs` | `  7.59 µs` | `  7.83 µs` | `  7.83 µs` |
| xml2js parseString (JS object)        | `312.55 µs/iter` | `294.29 µs` | `317.29 µs` | `348.21 µs` | `366.79 µs` |
