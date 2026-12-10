# 표준 벤치마크: v1.1.3 vs ffe61951 (2026-12-10)

clk: ~4.02 GHz
cpu: Apple M4
runtime: node 26.15.0 (arm64-darwin)

측정 전 장비 점검: AC 전원, 열·성능 경고 없음, 저전력 모드 꺼짐, load avg 2.1~2.5 (10코어, idle 89%).
고정 CPU 루프 5회: median 101.26~101.72 ms (실행 간 0.45%), CV 0.55~1.87%, 가끔 최대 +8% 튐.
A/A (같은 빌드 두 복사본, 프로세스 분리·순서 교대): -1.9% ~ +1.9%.
→ 중앙값·평균 비교에는 적합. ±3% 이내 차이는 노이즈로 간주.

같은 세션에서 `packages/stax-xml/dist`만 v1.1.3 빌드 → ffe61951 빌드로 교체해 `packages/benchmark`의 mitata 스크립트 실행 (`--markdown --no-samples`). 변화 = v1.1.3 avg ÷ 새 avg − 1.

| 벤치 | 항목 | v1.1.3 | ffe61951 | 변화 |
|---|---|---:|---:|---:|
| parser-2kb | stax-xml EventReaderSync (JS object) | 184.5 µs | 179.9 µs | +2.5% |
| parser-2kb | stax-xml StreamReaderSync (JS object) | 162.4 µs | 154.6 µs | +5.0% |
| parser-2kb | stax-xml Converter API (JS object) | 195.8 µs | 191.6 µs | +2.2% |
| parser-4kb | stax-xml EventReaderSync (JS object) | 312.7 µs | 282.5 µs | +10.7% |
| parser-4kb | stax-xml StreamReaderSync (JS object) | 256.4 µs | 234.2 µs | +9.5% |
| parser-4kb | stax-xml Converter API (JS object) | 327.5 µs | 285.5 µs | +14.7% |
| parser-13mb | stax-xml EventReaderSync (JS object) | 121.89 ms | 111.30 ms | +9.5% |
| parser-13mb | stax-xml StreamReaderSync (JS object) | 101.63 ms | 90.37 ms | +12.5% |
| parser-13mb | stax-xml Converter API (JS object) | 101.25 ms | 90.83 ms | +11.5% |
| builder-small | stax-xml writer | 145.4 µs | 125.8 µs | +15.6% |
| builder-small | stax-xml writer sync | 8.7 µs | 5.7 µs | +52.0% |
| builder-small | stax-xml writer sync sink | 10.1 µs | 6.6 µs | +53.6% |
| builder-big | stax-xml writer (big.json) | 27.97 ms | 18.56 ms | +50.7% |
| builder-big | stax-xml writer sync (big.json) | 11.60 ms | 6.14 ms | +88.9% |
| builder-big | stax-xml writer sync sink (big.json) | 9.97 ms | 6.71 ms | +48.6% |
| writer-core | sync writer core (pretty, 250 books) | 925.1 µs | 848.4 µs | +9.0% |
| writer-core | async writer core (pretty, 250 books) | 1.92 ms | 1.42 ms | +35.2% |
| writer-core | sync writer core (compact, 5000 books) | 10.76 ms | 6.84 ms | +57.3% |
| writer-core | async writer core (compact, 5000 books) | 21.57 ms | 14.05 ms | +53.5% |
| async-parser | async parser (1MB) | 12.52 ms | 12.03 ms | +4.1% |
| async-parser | sync parser (1MB) | 9.83 ms | 9.76 ms | +0.7% |
| async-parser | async parser (10MB) | 85.23 ms | 80.04 ms | +6.5% |
| async-parser | sync parser (10MB) | 63.93 ms | 59.55 ms | +7.4% |
| async-parser | async parser (100MB) | 800.88 ms | 741.05 ms | +8.1% |
| async-parser | sync parser (100MB) | 586.64 ms | 542.88 ms | +8.1% |
| async-parser | async parser (1GB) | 7950.00 ms | 7390.00 ms | +7.6% |

`async-writer.mjs`는 두 빌드 모두 실패(스크립트가 close 이후 `flush()` 호출 → "Cannot flush: Writer is closed"). 이번 변경과 무관한 기존 벤치 스크립트 문제.
