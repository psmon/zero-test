# Cycle #1 — ao 자가개선: tool-call 자가복구 가설 & write_file 한계 발견

**날짜**: 2026-12-16
**대상**: agent-one (ao) · `C:\code\zero-test` 웹채팅 플랫폼 빌드
**모델**: basic `google/gemma-4-26b-a4b` (a1) · reasoning `qwen4-35b-a3b` (a3)
**실행**: `agent-one ask --jsonl --yes` (smart 모드, 무인)
**빌드 수정 반영**: 자가복구 커밋 `3bf21fa` (malformed tool-call 3회 교정 재시도)

---

## Plan — 가설

> 자가복구 수정(`3bf21fa`)이 적용된 ao는 깨진 tool-call을 3회 이내로 복구해 webchat 멀티파일 빌드를 완주하고, 파일이 디스크에 남는다. (수정 전 런은 `Repeat` 로 **0파일** 즉사했다.)

## Do — 실행

1. **1차 빌드 런**: a3가 설계 → 환경확인 → 폴더생성 → package.json·server.js·server/rooms.js 작성(3파일) → 이후 a1 연결이 **3회 drop**(52m→104m→7.4h) → `ProviderError` 종료.
   - ⚠️ drop 원인은 **호출자(a1) PC를 중간에 끈 전원 차단** (Modern Standby 동결 계열). 모델 런어웨이가 아님.
2. **resume**: 살아있는 세션 서버(pid 50520)에 재접속 → a3 재설계 → 클라이언트를 모듈로 분할 생성. 최종 **11파일**(server·rooms·package / public: index.html·chat.html·css / js: ws·state·ui·chat·app). **drop 0.** 단 거대 재작성 churn(90~102K자, index.html 중복 write)으로 29분째 cancel.
3. **e2e 검증 요청**: ao가 헤드리스 node 통합테스트(`e2e/test_runner.js`) 작성·실행 — server.js child process 기동 + `fetch` 생존확인 + `ws` 클라이언트 2개로 방 join·메시지 송수신 검증.

## Study — 관찰

| 항목 | 결과 |
|---|---|
| 자가복구 수정 | ✅ 무죄·**미발동** (`Correction attempt` 0 — 이번 샘플링은 tool-call JSON 파싱 정상) |
| 파일 생성 | ✅ 수정전 0 → **11파일** (개선은 자가복구가 아닌 a3 설계+실행 덕) |
| resume 거동 | ✅ 끊긴 턴 복원·이어감, PC 깨어있으면 drop 없음 |
| write_file 단일 한계 | ⚠️ 부분편집 수단 부재 → **거대 재작성·중복 write churn** (90~102K자) |
| Jev 결정엔진 | ✅ 작동(26 calls). 명령 **승인만 `--yes` 자동** (대리 입력 아님) |
| **e2e 실측 결함** | ❗ 서버 **`uuid` 의존성 에러**로 미기동 → 메시지교환 미검증(turn3 `Repeat`) · 테스트 스크립트 자체도 `WS_URL` 템플릿 버그(작은따옴표) · **UI 팝업 흐름 미검증** |

**핵심 발견**: "파일이 다 생겼다 ≠ 작동한다." e2e가 없었다면 uuid 결함을 못 보고 "완성"으로 오판했을 것. write_file 단일 능력은 거대/중복 재작성을 강제한다.

## Act — 개선·결론

이번 회차는 **코드 변경 없이 학습사항만 확정**(구현은 Cycle #2로 이월):

1. **부분 편집 도입 필요** — `edit_file(str_replace)` `{path, old_text, new_text}` + `read_file` 부분읽기(offset/limit). 전체 재작성 대신 구간 수정 → churn·drop 취약성 감소. (매칭 방식: str_replace 채택)
2. **e2e(작동검증)를 사이클 필수 단계로 승격** — 코드 작성 후 반드시 실행·검증. "파일 존재"로 PASS 판정 금지.
3. **브라우저 e2e 보강 대상** — 팝업/새창 UI 흐름은 헤드리스로 불가. Chrome(9222)+playwright-cli 셋업 필요.

## 다음 사이클 (#2) — Plan 예약

> `edit_file(str_replace)` + `read_file(offset/limit)` 를 구현하고, 동일 webchat 빌드에서 ① 거대 재작성 감소 ② uuid 결함 수정 후 e2e **PASS** 도달 ③ 브라우저 e2e로 팝업 흐름 검증까지 확인한다.

---

## 평가 (tech-writer 3축)

| 축 | 등급 | 근거 |
|---|---|---|
| 정확성(사실 일치) | A | 모든 수치·결함을 jsonl/디스크/세션상태 실측에 근거 |
| 추적성(재현 가능) | A | 세션 `zero-test-beaaeda5ea`, 실행 커맨드·파일경로 명시 |
| 실행 연계(다음 행동) | B+ | Cycle #2 Plan 구체화. 단 구현·검증은 미수행(이월) |
