# JavaScript Runtime Benchmark Matrix

Generated: 2026-12-10T10:29:32.900Z

This fixture compares the same built `stax-xml` JavaScript implementation on Node and Bun.
It does not compare binary parser modules or non-JavaScript parser backends.

## Environment

- CPU: Apple M4
- Fixture: /Users/senghyunjo/github/stax-xml/packages/benchmark/test-data/runtime-comparison-16mib.xml
- Fixture size: 16.00 MiB
- Runs: warmups=1, runs=3

## Scenario

<details>
<summary>Scenario details: Node and Bun runtime matrix</summary>

The matrix uses one generated single-root 16.00 MiB XML fixture.

Sample XML shape, shortened:

~~~xml
<?xml version="1.0" encoding="UTF-8"?>
<root>
  <book id="book-N" lang="en" code="...">
    <title>Runtime Benchmark N</title>
    <author>Author ...</author>
    <description>Full string checksum text payload ...</description>
    <chapter number="1">Intro ...</chapter>
    <chapter number="2">Body ...</chapter>
  </book>
</root>
~~~

Output shape:

~~~text
runtime-result = {
  scenario: "stream-sync-type-only" | "stream-sync-name-text" | "stream-sync-full" | "event-sync-full",
  eventCount: number,
  checksum: fold(the fields touched by that accessor tier),
  peakHeapUsedBytes: number,
  peakRssBytes: number
}
~~~

Runtime methods:

- Node reads text with `fs.readFileSync`, then runs the built package through `node --expose-gc`.
- Bun reads text with `Bun.file(path).text()`, then runs the same built JavaScript package.
- `stream-sync-type-only` advances `StreamReaderSync` and reads only each token type.
- `stream-sync-name-text` additionally reads element/PI names and text payloads.
- `stream-sync-full` additionally reads namespace and complete attribute fields.
- `event-sync-full` materializes `EventReaderSync` events and folds the same full checksum.
- This matrix measures only the public pure JavaScript reader path.

</details>

## Results

| Runtime | Version | Scenario | Throughput | Average | Events | Checksum | Peak heap | Peak RSS | Status |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| node | 26.15.0 | stream-sync-type-only | 143.0 MiB/s | 111.90 ms | 1024909 | 879435954 | 7.7 MiB | 116.1 MiB | ok |
| node | 26.15.0 | stream-sync-name-text | 92.8 MiB/s | 172.33 ms | 1024909 | -1201287088 | 8.5 MiB | 117.0 MiB | ok |
| node | 26.15.0 | stream-sync-full | 75.3 MiB/s | 212.58 ms | 1024909 | -855783368 | 15.8 MiB | 126.4 MiB | ok |
| node | 26.15.0 | event-sync-full | 61.2 MiB/s | 261.46 ms | 1024909 | -855783368 | 8.4 MiB | 140.0 MiB | ok |
| bun | 1.3.14 | stream-sync-type-only | 277.3 MiB/s | 57.70 ms | 1024909 | 879435954 | 33.1 MiB | 176.5 MiB | ok |
| bun | 1.3.14 | stream-sync-name-text | 183.7 MiB/s | 87.10 ms | 1024909 | -1201287088 | 32.9 MiB | 207.1 MiB | ok |
| bun | 1.3.14 | stream-sync-full | 102.0 MiB/s | 156.86 ms | 1024909 | -855783368 | 33.0 MiB | 217.9 MiB | ok |
| bun | 1.3.14 | event-sync-full | 81.9 MiB/s | 195.44 ms | 1024909 | -855783368 | 17.1 MiB | 266.6 MiB | ok |

## Contract

- `stream-sync-type-only`, `stream-sync-name-text`, and `stream-sync-full` isolate incremental public accessor cost.
- `event-sync-full` is the fully materialized event-object reference workload.
- All tiers must preserve event count; the two full tiers must also preserve the complete checksum.
