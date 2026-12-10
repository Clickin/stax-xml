clk: ~4.00 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                             |              avg |         min |         p75 |         p99 |         max |
| ------------------------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| stax-xml EventReaderSync (JS object)  | `121.89 ms/iter` | `117.59 ms` | `123.47 ms` | `124.19 ms` | `124.41 ms` |
| stax-xml StreamReaderSync (JS object) | `101.63 ms/iter` | `101.04 ms` | `101.97 ms` | `102.25 ms` | `102.36 ms` |
| stax-xml Converter API (JS object)    | `101.25 ms/iter` | ` 99.54 ms` | `102.15 ms` | `102.30 ms` | `102.41 ms` |
| fast-xml-parser XMLParser (JS object) | `494.56 ms/iter` | `488.03 ms` | `496.58 ms` | `499.69 ms` | `504.19 ms` |
| txml parse (JS object)                | ` 91.27 ms/iter` | ` 90.22 ms` | ` 91.70 ms` | ` 92.10 ms` | ` 92.16 ms` |
| xml2js parseString (JS object)        | `451.93 ms/iter` | `445.02 ms` | `455.20 ms` | `455.93 ms` | `456.73 ms` |
