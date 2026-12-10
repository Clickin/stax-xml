# 코드 리뷰 성능 제안 PoC 평가 (2026-12-10)

- 기준: master `75750548` (v1.1.3)
- PoC 브랜치: `poc/review-eval-2026-12-10` (worktree `/Users/senghyunjo/github/stax-xml-poc`, 최종 HEAD `ba5f53ff`), 항목별 1커밋, 기각 항목은 revert 커밋
- Design J 재측정: master + `bb3d99e8` cherry-pick 임시 worktree에서 측정 후 PoC 브랜치에 통합 (`ba5f53ff`)
- 환경: Apple M4, Node v26.15.0, Bun(로컬 설치본)
- 측정: `bench.mjs` — 빌드된 dist 스냅샷 두 개를 별도 프로세스에서 번갈아 실행, 프로세스별 warm 구간 median의 median. 실행마다 전체 출력(Writer XML 문자열, Reader 토큰 스트림, Converter 결과 JSON)의 sha1을 비교해 동작 동일성 확인 → 전 구간 불일치 0건
- 수치 정의: `+X%` = (기준 시간 ÷ 새 시간 − 1). 처리량 기준이라 +146%는 2.46배 빠름을 뜻함(시간 146% 감소가 아님)
- 노이즈 바닥(A/A, master vs master): -0.3% ~ +3.7%
- 판정 규칙(저장소 선례 `writer-optimization/results/FINAL-ANALYSIS.md` + A/A): 대상 워크로드 ≥ +5% 이고 A/A 범위 밖, 어떤 워크로드도 -5% 이하 퇴행 없음
- 정확성 게이트: unit 684/684, W3C XML TS failed 0 (모든 TokenCursor 변경마다 실행)

## 판정표 (각 항목은 직전 스냅샷 대비 증분 측정)

| 항목 | 판정 | 근거 (+ = 빨라짐) |
|---|---|---|
| 1-1 writeStartElement 단순 요소 fast path, Set 지연 할당 | **수용** | w.catalog +29.9%, w.plain +37.7%, w.entities +24.0%, cw.sync +18.7% |
| 1-2 문자 검증+이스케이프 단일 패스, NCName ASCII LUT | **수용** | w.plain +72.9%, w.catalog +15.3%, cw.sync +19.4%; w.entities +2.4%(노이즈) |
| 1-3a `delete` 제거, 배열 루프 옵션 호이스팅, shape 단일 패스 | **수용** | cw.sync +11.6%, cw.async +49.4% |
| 1-3b `write()`의 UTF-8 왕복 제거 (텍스트 싱크로 문자열 수집) | **기각(이 구현 방식)** | 텍스트 싱크 구현은 cw.async **-39.6%** (1-4 적용 후에도 되돌리면 +15.5%). 왕복 제거 아이디어 전체가 아니라 이 구현이 기각된 것 |
| 1-4 async Writer 동기 버퍼 fast path, `Array.from` → `codePointAt`, WriterSyncSink 소청크 경로 | **수용** | w.async.catalog +43.3%, cw.async +39.5%; `enableAutoFlush:false` + 6.3MB 한글 1회 쓰기: **7,410ms → 6.7ms** (O(N²) 실제 버그). WriterSyncSink 부분은 별도 워크로드 없음(미측정) |
| 2-1 이름 스캔 ASCII LUT | **수용** | r.stream.mid +7.6%, r.stream.attr +9.2%, r.conv.mid +7.7%, r.event.mid +4.6% |
| 2-2 parseEnd slice 제거 | **기각** | 2회 측정 모두 퇴행: r.stream.mid -3.0/-3.1%, r.conv.mid -2.6/-5.3% |
| 2-3 텍스트 스캔 상한 고정, 무할당 엔티티 검증 | **수용(부분)** | r.stream.entity +14.2%, 나머지 중립. `this.final` 재검증은 미변경(코드 확인 기반, PoC 없음): 문서 끝 trailing text에서만 타고, `semi < 0` break 이후를 잡는 역할이 있어 완전 중복이 아님 |
| 2-4 무-xmlns/무-접두사 속성 fast path | **기각** | 6라운드 재측정 ±2.3% 이내(중립). parseStart 코드 증가만 남음 |
| 2-5a StreamReader(Sync/async) 속성 접근자 직접 경로 | **수용** | attributeName 사용 워크로드 r.stream.attr +54.8% |
| 2-5b materializeTokenEvent 메모 생략 | **기각** | r.event.mid -0.3%(중립) → 최종 브랜치에서 제거 |
| 2-6 Design J (perf/native-span-scan) | **수용 권고** | 현 master 위 재측정: r.stream.long(≈1,100자 span) +34.4%, mid/event/entity/conv ±1.5%. unit/W3C 통과. 2-3과 같은 함수(`findTextEndValidated`)를 수정하므로 병합 시 수동 통합 필요 |
| 3-1 compileCursorExecutor 핫 루프 정리 | **기각** | -4.0% ~ +1.7% (중립). 실행기는 plan 단위 캐시라 `trimText` 등 호출별 옵션의 컴파일 타임 특수화는 애초에 불가 |
| 3-2 팩토리/완료 마스크/trim 가드/processor 캐싱 | **기각** | 4개 워크로드 모두 ±1% 이내. processor는 생성자 `options`를 보관하므로 "무상태"가 아님(옵션 없는 호출만 캐싱 가능) |
| 3-3 이벤트 속성 Map 직접 조회, ≤8 속성 직접 스캔 | **수용** | r.conv.attr +31.2%, r.conv.events +146.2%. 부수 효과로 master 버그 수정: Iterable 이벤트 입력에서 `./@toString` 같은 없는 속성이 `Object.prototype` 함수로 해석됨 (`proto-attr-lookup.mjs`: master `function`, PoC `""`) |
| 4 async reader tail-carry | **기각(이미 반영, 코드 확인 기반, PoC 없음)** | v1 `TokenCursor.push()`가 미소비 tail만 보존하고, `StreamReader`는 청크마다 `decode(..., {stream:true})` 1회. 리포트(ASYNC_FAST_PATH_POC_REPORT)는 v0.5.2 구조 대상. 대용량 청크 배칭은 64KB 청크 입력에서 이득 경로가 없음 |

## 누적 결과 (master → 최종 PoC 브랜치, 출력 해시 전부 일치)

2-6(Design J)은 별도 worktree라 이 표에 포함되지 않음. 측정은 `writeEvent` reject 수정 커밋 이전 스냅샷(동작 동일, 오류 경로만 변경).

| 워크로드 | Node 26 | Bun |
|---|---:|---:|
| w.catalog | 38.95 → 25.53 ms (52.6%) | 21.29 → 12.87 ms (65.4%) |
| w.plain | 24.63 → 10.73 ms (129.6%) | 13.16 → 7.08 ms (86.0%) |
| w.entities | 49.38 → 39.53 ms (24.9%) | 29.46 → 14.14 ms (108.4%) |
| w.async.catalog | 46.33 → 28.72 ms (61.3%) | 53.58 → 23.90 ms (124.2%) |
| w.async.korean | 6.91 → 5.99 ms (15.3%) | — |
| cw.sync | 32.31 → 20.39 ms (58.5%) | 18.70 → 9.83 ms (90.2%) |
| cw.async | 52.73 → 32.26 ms (63.5%) | 61.23 → 28.94 ms (111.6%) |
| r.stream.mid | 91.32 → 79.36 ms (15.1%) | 82.75 → 64.79 ms (27.7%) |
| r.event.mid | 100.39 → 92.14 ms (9.0%) | — |
| r.stream.entity | 107.97 → 94.56 ms (14.2%) | 95.99 → 75.75 ms (26.7%) |
| r.stream.attr | 149.80 → 89.14 ms (68.1%) | 151.13 → 86.53 ms (74.7%) |
| r.stream.long | 24.33 → 22.82 ms (6.6%) | — |
| r.conv.mid | 79.97 → 72.34 ms (10.5%) | 77.81 → 62.62 ms (24.3%) |
| r.conv.small | 43.02 → 38.56 ms (11.6%) | — |
| r.conv.attr | 192.76 → 138.25 ms (39.4%) | 146.68 → 114.97 ms (27.6%) |
| r.conv.events | 25.08 → 10.04 ms (149.7%) | 13.83 → 8.67 ms (59.5%) |
| r.async.mid | 137.64 → 129.36 ms (6.4%) | — |

워크로드 정의는 `bench.mjs`의 `W` 객체 참조 (w.* = WriterSync/Writer, cw.* = converter 직렬화, r.* = 읽기). 원자료: `results.json`.

## 머지 전 작업 완료 (`ba5f53ff`)

1. **Design J + 2-3 통합**: `findTextEndValidated`에서 '<' 경계가 있고 128자 이상인 span은 네이티브 char-class 스캔, 나머지는 경계까지로 제한된 인라인 루프. native-span-scan evidence의 parity2 64/64, parity4 56/56 (master dist 대비) 통과.
2. **커버리지 100% 복구**: `test/review-poc-coverage.test.ts` 추가, 도달 불가가 된 분기 제거(async Writer `run()`, 비 ASCII 이름 경로의 ':' 처리, `for...in` hasOwn 분기). `coverage:branch-gate` PASS 2619/2619.
3. **검증**: unit 694/694, W3C failed 0, `writeEvent(undefined)` rejection 수정 포함.
4. 3-3의 `.get()` 사용은 `EventAttributes extends ReadonlyMap` 선언 범위 안이므로 별도 조치 불필요.

### 최종 누적 결과 (master → `ba5f53ff`, Design J 포함, 출력 해시 전부 일치)

| 워크로드 | Node 26 | Bun |
|---|---:|---:|
| w.catalog | 41.31 → 26.09 ms (58.3%) | 20.90 → 13.11 ms (59.4%) |
| w.plain | 25.97 → 10.78 ms (140.9%) | — |
| w.entities | 52.15 → 40.14 ms (29.9%) | — |
| w.async.catalog | 46.88 → 29.28 ms (60.1%) | 53.97 → 24.03 ms (124.5%) |
| w.async.korean | 7.06 → 5.93 ms (19.1%) | — |
| cw.sync | 37.29 → 20.61 ms (81.0%) | 18.64 → 10.22 ms (82.4%) |
| cw.async | 53.61 → 33.08 ms (62.1%) | 62.19 → 28.72 ms (116.5%) |
| r.stream.mid | 92.75 → 83.12 ms (11.6%) | 83.58 → 65.48 ms (27.7%) |
| r.event.mid | 102.26 → 93.55 ms (9.3%) | — |
| r.stream.entity | 108.18 → 94.54 ms (14.4%) | — |
| r.stream.attr | 148.76 → 94.87 ms (56.8%) | 149.64 → 85.37 ms (75.3%) |
| r.stream.long | 24.38 → 15.40 ms (58.3%) | 15.42 → 13.08 ms (17.9%) |
| r.conv.mid | 80.15 → 72.12 ms (11.1%) | 77.35 → 62.26 ms (24.2%) |
| r.conv.small | 42.42 → 38.74 ms (9.5%) | — |
| r.conv.attr | 190.69 → 136.61 ms (39.6%) | — |
| r.conv.events | 24.92 → 9.69 ms (157.1%) | 13.61 → 8.41 ms (61.8%) |
| r.async.mid | 135.91 → 128.19 ms (6.0%) | — |
