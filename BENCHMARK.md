# StAX-XML Benchmarks

Generated: 2026-12-10T10:32:20.390Z
Run ID: 2026-12-10T10-32-20-389Z

The core release tables measure public pure JavaScript surfaces. Explicit cross-language reader and writer sections compare equivalent public pull APIs and real file sinks without changing that core contract.

## Environment

- Runtime: Node 26.15.0 (arm64-darwin)
- CPU: Apple M4 (~2.40 GHz)
- Package manager: pnpm@11.13.1

## Parser Fixture Series

Every row parses the same XML and returns the same canonical JavaScript record array. The benchmark validates full-result parity before measuring parse-plus-projection time.

### 2 KiB

| Library | Average | MiB/s | Ops/sec | Heap |
| --- | --- | --- | --- | --- |
| stax-xml EventReaderSync (JS object) | 179.10 us | 8.31 MiB/s | 5,584 ops/sec | 68.5 KiB |
| stax-xml StreamReaderSync (JS object) | 154.63 us | 9.62 MiB/s | 6,467 ops/sec | 34.0 KiB |
| stax-xml Converter API (JS object) | 193.10 us | 7.70 MiB/s | 5,179 ops/sec | 47.1 KiB |
| fast-xml-parser XMLParser (JS object) | 241.77 us | 6.15 MiB/s | 4,136 ops/sec | 202.9 KiB |
| txml parse (JS object) | 7.56 us | 196.87 MiB/s | 132,331 ops/sec | 3.9 KiB |
| xml2js parseString (JS object) | 318.40 us | 4.67 MiB/s | 3,141 ops/sec | 196.1 KiB |

### 4 KiB

| Library | Average | MiB/s | Ops/sec | Heap |
| --- | --- | --- | --- | --- |
| stax-xml EventReaderSync (JS object) | 284.10 us | 14.87 MiB/s | 3,520 ops/sec | 134.6 KiB |
| stax-xml StreamReaderSync (JS object) | 242.62 us | 17.42 MiB/s | 4,122 ops/sec | 61.6 KiB |
| stax-xml Converter API (JS object) | 273.64 us | 15.44 MiB/s | 3,654 ops/sec | 112.0 KiB |
| fast-xml-parser XMLParser (JS object) | 377.56 us | 11.19 MiB/s | 2,649 ops/sec | 679.9 KiB |
| txml parse (JS object) | 17.13 us | 246.64 MiB/s | 58,365 ops/sec | 2.9 KiB |
| xml2js parseString (JS object) | 475.63 us | 8.88 MiB/s | 2,102 ops/sec | 511.4 KiB |

### 13 MiB

| Library | Average | MiB/s | Ops/sec | Heap |
| --- | --- | --- | --- | --- |
| stax-xml EventReaderSync (JS object) | 113.67 ms | 113.97 MiB/s | 8.8 ops/sec | 11.8 MiB |
| stax-xml StreamReaderSync (JS object) | 91.55 ms | 141.51 MiB/s | 10.92 ops/sec | 17.7 MiB |
| stax-xml Converter API (JS object) | 90.29 ms | 143.49 MiB/s | 11.08 ops/sec | 12.4 MiB |
| fast-xml-parser XMLParser (JS object) | 489.79 ms | 26.45 MiB/s | 2.04 ops/sec | 135.1 MiB |
| txml parse (JS object) | 92.86 ms | 139.51 MiB/s | 10.77 ops/sec | 126.9 MiB |
| xml2js parseString (JS object) | 453.39 ms | 28.57 MiB/s | 2.21 ops/sec | 93.6 MiB |

### 98 MiB

| Library | Average | MiB/s | Ops/sec | Heap |
| --- | --- | --- | --- | --- |
| stax-xml EventReaderSync (JS object) | 804.26 ms | 120.81 MiB/s | 1.24 ops/sec | 46.7 MiB |
| stax-xml StreamReaderSync (JS object) | 617.80 ms | 157.27 MiB/s | 1.62 ops/sec | 40.2 MiB |
| stax-xml Converter API (JS object) | 579.55 ms | 167.65 MiB/s | 1.73 ops/sec | 32.5 MiB |
| fast-xml-parser XMLParser (JS object) | 3.60 s | 26.96 MiB/s | 0.28 ops/sec | 963.3 MiB |
| txml parse (JS object) | 727.83 ms | 133.50 MiB/s | 1.37 ops/sec | 874.2 MiB |
| xml2js parseString (JS object) | 3.40 s | 28.59 MiB/s | 0.29 ops/sec | 642.2 MiB |

## Maintained Node XML Parser Comparison

| Library | Average | Ops/sec | Heap |
| --- | --- | --- | --- |
| stax-xml EventReaderSync (JS event checksum) | 301.65 us | 3,315 ops/sec | 159.1 KiB |
| stax-xml StreamReaderSync (JS event checksum) | 260.54 us | 3,838 ops/sec | 89.3 KiB |
| fast-xml-parser XMLParser | 372.94 us | 2,681 ops/sec | 737.5 KiB |
| txml parse | 67.15 us | 14,893 ops/sec | 79.7 KiB |
| xml2js parseString | 477.54 us | 2,094 ops/sec | 530.4 KiB |
| sax strict event parser | 400.24 us | 2,499 ops/sec | 394.8 KiB |
| saxes event parser | 240.04 us | 4,166 ops/sec | 92.6 KiB |
| htmlparser2 xmlMode parser | 328.33 us | 3,046 ops/sec | 284.4 KiB |

## StreamReaderSync Incremental Size Series

| Size | Throughput | Average | Heap delta | RSS delta |
| --- | --- | --- | --- | --- |
| (1MiB generated chunks) | 54.03 MiB/s | 18.51 ms | 4.0 MiB | 752.0 KiB |
| (10MiB generated chunks) | 81.74 MiB/s | 122.34 ms | 7.2 MiB | 8.5 MiB |
| (100MiB generated chunks) | 85.17 MiB/s | 1.17 s | 12.2 MiB | 33.2 MiB |
| (1GiB generated chunks) | 86.99 MiB/s | 11.77 s | 10.3 MiB | 67.1 MiB |
| (4GiB generated chunks) | 96.00 MiB/s | 42.67 s | 29.8 MiB | 78.0 MiB |

## Runtime Matrix

The same generated 16 MiB fixture and checksum workloads run on Node and Bun. Memory columns are absolute measured-run endpoint peaks for each runtime process.

| Runtime | Workload | Throughput | Average | Peak heap | Peak RSS | Events | Checksum |
| --- | --- | --- | --- | --- | --- | --- | --- |
| node 26.15.0 | stream-sync-type-only | 142.99 MiB/s | 111.90 ms | 7.7 MiB | 116.1 MiB | 1,024,909 | 879435954 |
| node 26.15.0 | stream-sync-name-text | 92.84 MiB/s | 172.33 ms | 8.5 MiB | 117.0 MiB | 1,024,909 | -1201287088 |
| node 26.15.0 | stream-sync-full | 75.27 MiB/s | 212.58 ms | 15.8 MiB | 126.4 MiB | 1,024,909 | -855783368 |
| node 26.15.0 | event-sync-full | 61.19 MiB/s | 261.46 ms | 8.4 MiB | 140.0 MiB | 1,024,909 | -855783368 |
| bun 1.3.14 | stream-sync-type-only | 277.31 MiB/s | 57.70 ms | 33.1 MiB | 176.5 MiB | 1,024,909 | 879435954 |
| bun 1.3.14 | stream-sync-name-text | 183.70 MiB/s | 87.10 ms | 32.9 MiB | 207.1 MiB | 1,024,909 | -1201287088 |
| bun 1.3.14 | stream-sync-full | 102.00 MiB/s | 156.86 ms | 33.0 MiB | 217.9 MiB | 1,024,909 | -855783368 |
| bun 1.3.14 | event-sync-full | 81.86 MiB/s | 195.44 ms | 17.1 MiB | 266.6 MiB | 1,024,909 | -855783368 |

## Cross-Language Reader Comparison

The same UTF-8 file is read and parsed by public pull-reader APIs in Node, Java, and Rust. Every timed run includes file I/O; all element names, non-whitespace text, and attribute names/values are materialized and must preserve the same event count and checksum.

| Reader | Median throughput | Median time | Events | Checksum |
| --- | --- | --- | --- | --- |
| stax-xml StreamReaderSync (v26.15.0) | 106.2 MiB/s | 150.70 ms | 967,965 | 36104832 |
| Woodstox 6.7.0 (Java 25.0.5) | 314.6 MiB/s | 50.86 ms | 967,965 | 36104832 |
| quick-xml 0.40.1 (Rust 1.98.1) | 565.2 MiB/s | 28.31 ms | 967,965 | 36104832 |

## Converter IR Projection

Converter section generated: 2026-12-10T10:31:50.627Z

| Projection | Throughput | Average | Heap delta | RSS delta | Checksum |
| --- | --- | --- | --- | --- | --- |
| Manual StreamReaderSync projection | 111.40 MiB/s | 143.63 ms | 53.7 MiB | 3.4 MiB | -1845341048 |
| Converter schema.parseSync(bytes) | 88.55 MiB/s | 180.69 ms | 67.9 MiB | 3.5 MiB | -1845341048 |

The converter row uses `schema.parseSync(bytes)`: schema is lowered to IR, then executed by generated code when runtime code generation is available. It is compared only with the equivalent manual object projection on this catalog fixture.

## Cross-Language Writer Comparison

The public writer APIs in Node, Java, and Rust generate the same compact XML workload and write it to a real file sink. Rows are medians of three end-to-end runs.

| Writer | Median throughput | Median time | Written | Records |
| --- | --- | --- | --- | --- |
| stax-xml WriterSyncSink (v26.15.0) | 254.5 MiB/s | 40.38 ms | 10.3 MiB | 12,798 |
| Woodstox 6.7.0 (Java 25.0.5) | 130.5 MiB/s | 78.73 ms | 10.3 MiB | 12,798 |
| quick-xml 0.40.1 (Rust 1.98.1) | 350.5 MiB/s | 29.32 ms | 10.3 MiB | 12,798 |

### Reader/Writer Throughput Asymmetry

The 1 GiB rows are intentionally different workloads. `WriterSyncSink` writing to a temp file is mostly deterministic append work: the caller already knows each element name, attribute, and text value, so the writer validates its own state, encodes known JavaScript strings, and flushes large sequential chunks to the file descriptor. It does not search arbitrary XML for delimiters, recover tokens across chunk boundaries, or discover names, text, and attributes from incoming bytes.

`StreamReaderSync` is a CPU-bound parsing path. The current 1 GiB row uses generated byte batches rather than disk I/O, so storage speed is not the limiter. The reader must scan every byte, classify markup versus text, maintain XML state, keep the accessor API stable, and decode/materialize JavaScript strings for names, text, and attributes when the consumer asks for them. The main restriction is pure-JavaScript byte scanning plus UTF-8 span decoding/string materialization; native parsers such as Woodstox or quick-xml can put delimiter search and tokenization in JVM/Rust code with lower-level buffer access.

Native-addon or FFI-style experiments do not change that public-contract boundary. A Rust, C, or C++ tokenizer can reduce delimiter-search cost, and a lower-level boundary can expose pointers, buffers, or spans more directly. It still cannot hand ordinary JavaScript consumers a ready-made zero-copy StAX event stream with JavaScript strings. Once the benchmark contract requires JavaScript strings and events, V8 heap objects must be created or copied, and that materialization cost dominates the tokenizer-language or boundary choice.

## Release Artifacts

- Runtime matrix: `packages/benchmark/results/release/runtime-matrix.json`
- Cross-language reader comparison: `packages/benchmark/results/release/reader-cross-runtime.json`
- 4 GiB cursor reader: `packages/benchmark/results/release/stream-reader-4gb.json`
- Converter compiled batch plan: `packages/benchmark/results/release/converter-compiled-batch-plan.json`
- 1 GiB writer raw result: `packages/benchmark/results/release/raw/writer-1gb.json`
- Cross-language writer comparison: `packages/benchmark/results/release/writer-cross-runtime.json`
