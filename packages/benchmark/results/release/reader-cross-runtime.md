# Cross-Language Reader Benchmark

Generated: 2026-12-10T10:29:37.776Z

The same UTF-8 XML file is read and parsed through public pull-reader APIs. Each timed run includes file I/O and materializes start/end elements, non-whitespace text, and every attribute name/value into the same checksum.

| Reader | Median throughput | Median time | Events | Checksum |
| --- | ---: | ---: | ---: | ---: |
| stax-xml | 106.2 MiB/s | 150.70 ms | 967965 | 36104832 |
| woodstox | 314.6 MiB/s | 50.86 ms | 967965 | 36104832 |
| quick-xml | 565.2 MiB/s | 28.31 ms | 967965 | 36104832 |
