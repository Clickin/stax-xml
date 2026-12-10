clk: ~3.99 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

| benchmark                             |              avg |         min |         p75 |         p99 |         max |
| ------------------------------------- | ---------------- | ----------- | ----------- | ----------- | ----------- |
| stax-xml EventReaderSync (JS object)  | `111.30 ms/iter` | `109.60 ms` | `111.77 ms` | `112.17 ms` | `112.54 ms` |
| stax-xml StreamReaderSync (JS object) | ` 90.37 ms/iter` | ` 89.55 ms` | ` 90.66 ms` | ` 91.03 ms` | ` 91.03 ms` |
| stax-xml Converter API (JS object)    | ` 90.83 ms/iter` | ` 89.42 ms` | ` 91.46 ms` | ` 91.60 ms` | ` 91.72 ms` |
| fast-xml-parser XMLParser (JS object) | `486.82 ms/iter` | `480.50 ms` | `490.57 ms` | `492.01 ms` | `497.79 ms` |
| txml parse (JS object)                | ` 91.89 ms/iter` | ` 90.37 ms` | ` 92.16 ms` | ` 92.33 ms` | ` 94.26 ms` |
| xml2js parseString (JS object)        | `455.47 ms/iter` | `447.54 ms` | `457.73 ms` | `459.35 ms` | `464.08 ms` |
