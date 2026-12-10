# Converter Compiled Batch-Plan Benchmark

Generated: 2026-12-10T10:31:50.627Z

This benchmark compares a manual `StreamReaderSync` projection with the public IR JIT converter `schema.parseSync` path.

## Results

| Case | Throughput | Average | Min | Max | Heap delta | RSS delta | Events | Checksum |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| manual-cursor-reader-sync | 111.40 MiB/s | 143.63 ms | 134.87 ms | 154.07 ms | 53.74 MiB | 3.40 MiB | 139458 | -1845341048 |
| converter-auto-compiled-batch-plan | 88.55 MiB/s | 180.69 ms | 178.08 ms | 183.03 ms | 67.93 MiB | 3.50 MiB | 139458 | -1845341048 |
