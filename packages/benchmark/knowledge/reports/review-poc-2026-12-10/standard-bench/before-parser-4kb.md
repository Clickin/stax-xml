clk: ~4.03 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                             |              avg |         min |         p75 |         p99 |         max |
| ------------------------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| stax-xml EventReaderSync (JS object)  | `312.70 µs/iter` | `141.63 µs` | `332.63 µs` | `449.29 µs` | `483.42 µs` |
| stax-xml StreamReaderSync (JS object) | `256.45 µs/iter` | `139.04 µs` | `293.25 µs` | `317.21 µs` | `338.33 µs` |
| stax-xml Converter API (JS object)    | `327.46 µs/iter` | `192.04 µs` | `344.96 µs` | `482.88 µs` | `547.58 µs` |
| fast-xml-parser XMLParser (JS object) | `376.25 µs/iter` | `247.71 µs` | `398.42 µs` | `565.71 µs` | `622.33 µs` |
| txml parse (JS object)                | ` 16.96 µs/iter` | ` 16.82 µs` | ` 17.02 µs` | ` 17.07 µs` | ` 17.30 µs` |
| xml2js parseString (JS object)        | `462.81 µs/iter` | `193.71 µs` | `536.38 µs` | `598.00 µs` | `651.96 µs` |
