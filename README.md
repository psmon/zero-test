| #8 | 2026-12-19 | 3D 테트리스 · 잘 알려진 라이브러리 채택 (같은 요청 2회) | 만들기 전에 라이브러리를 찾아 채택하게 했습니다. 두 턴 모두 3D를 손으로 짜지 않고 Three.js를 골라 이유를 남겼습니다. A는 사이클 처음으로 정상 테트리스가 됐습니다(심판 11/12, 운영자 확인). B는 공식 문서를 읽고도 불러오는 주소를 기억으로 써(Skypack) 빈 화면입니다(3/12). 웹 검색은 봇 확인 페이지에 막혀 4회 모두 결과가 없었습니다. | [md](pdsa/cycle-8.md) |
| #9 | 2026-12-20 | Cycle #8 테트리스에 WebMCP + Jev로 플레이하는 테스트 도구 (사람은 Jev 사용법·키만) | ao는 작업공간의 `JEV.md`를 스스로 찾아 읽고, 키를 파일에서 읽는 코드를 문서대로 짰습니다(유출 0). 하지만 WebMCP는 조사하지 않고 전역 객체로 대신했고, Jev는 "몇 판 할지"에만 썼습니다. 결정적으로 Gemma 고유 문법의 맨 값이 코드 안의 `}`·쉼표에서 잘린 채 43번 쓰여 게임이 지워졌고(main.js 1,288 → 13바이트), 도구는 한 번도 돌지 않았습니다. 변환기를 고쳤고, 같은 요청으로 다시 돌립니다. | [md](pdsa/cycle-9.md) |
| #9 재실행 | 2026-12-26 | 같은 요청, 잘린 쓰기 수정 뒤 | 잘린 쓰기는 43회에서 0회가 됐습니다. ao의 도구가 실제 창에서 Jev에게 76번 물어 두 판을 끝까지 뒀습니다. 하지만 Jev는 기다리기와 떨어뜨리기만 골라 두 판 모두 0줄·0점이고, 도구는 WebMCP가 아니라 전역 객체였습니다. 뒤늦게 WebMCP로 바꾸다 없는 export를 import해 페이지가 뜨지 않는 상태로 끝났습니다. 104분 중 34분은 온전한 호출 등 22건을 거절당해 다시 쓰는 데 썼고, 이것을 고쳤습니다. | [md](pdsa/cycle-9-rerun.md) |
# zero-test — agent-one PDSA 공개 테스트베드

**agent-one**을 공개하고 소개하기 위한 저장소입니다. agent-one이 실제로 무엇을 만들고 어디서 틀리는지를 기록합니다.
AgentZero가 그랬듯, 잘 된 결과만 보여주지 않고 측정한 결과를 그대로 남깁니다.

> *A public test bed for **agent-one**, a small-model CLI agent. Each PDSA cycle gives agent-one a real build
> request in this folder, checks the result independently (never from its own report), fixes what was measured
> in agent-one, and records it here and on Notion.*

## agent-one은

- 터미널에서 쓰는 크로스플랫폼 CLI 에이전트입니다. Native AOT 단일 바이너리이고, npm으로 설치합니다:
  `npm i -g @webnori/agent-one`
- 온디바이스·로컬 엔드포인트의 작은 모델로 돌아갑니다. 이 테스트베드에서는 일상 모델 `google/gemma-4-26b-a4b`, 설계·추론 모델
  `qwen4-35b-a3b`를 쓰고, 판단 엔진 Jev(smart 모드)를 붙였습니다.
- 소스와 문서: [psmon/AgentZeroLite — Project/AgentOne](https://github.com/psmon/AgentZeroLite/tree/main/Project/AgentOne)
  (AgentZero와 같은 저장소에 있지만, 아무것도 참조하지 않는 독립 제품입니다)

## PDSA 자가개선 사이클

한 사이클은 Plan → Do → Study → Act입니다.

1. **Plan**: 가설을 세우고, 판정 기준을 미리 실행 가능한 형태로 정합니다.
2. **Do**: 무인으로 실행합니다. `agent-one ask --jsonl --yes -r <이 폴더>`
3. **Study**: 독립적으로 판정합니다. ao의 보고는 근거로 쓰지 않습니다.
4. **Act**: 측정된 결함을 agent-one 코드에 반영하고, 테스트로 고정한 뒤 기록합니다.

### 판정 원칙

- **보고 ≠ 작동**: 파일이 있다고, ao가 "PASS"라고 썼다고 작동하는 것은 아닙니다. 직접 실행해 판정합니다.
- **독립 심판**: 화면을 픽셀로 보는 스크립트처럼, 구현 방식과 무관한 검증을 씁니다. 심판 자체도 레퍼런스와 변이본으로 먼저 검증합니다.
- **변이 테스트**: 결함을 일부러 심은 사본에 ao가 쓴 테스트를 돌립니다. 결함을 못 잡는 테스트는 검증이 아닙니다.

### 기록

전체 기록(노션): **[AgentZero PDSA 자가개선 로그](https://luxuriant-brazil-09c.notion.site/AgentZero-PDSA-438b85459d5581c69530e7d231904a76)**

| 회차 | 날짜 | 과제 | 핵심 결과 | 기록 |
|---|---|---|---|---|
| #1 | 2026-12-16 | 웹채팅 플랫폼 빌드 | 수정 전 0파일에서 11파일 빌드로 나아졌습니다(설계 모델 덕분이고, 새로 넣은 tool-call 자가복구는 발동하지 않았습니다). 하지만 `write_file`만으로는 수정마다 파일 전체를 다시 써서 90,000~103,000자짜리 호출이 반복됐습니다. | [md](pdsa/cycle-1.md) · [노션](https://luxuriant-brazil-09c.notion.site/Cycle-1-tool-call-write_file-2026-12-16-438b85459d558189b52be38c4147e4df) |
| #2 | 2026-12-16 | 웹채팅 e2e 완주 | `edit_file`(부분 편집) 도입으로 최대 호출이 3,011자로 줄었습니다. 서버 e2e는 PASS, 브라우저 팝업 수용 테스트는 7/7을 통과했습니다. | [md](pdsa/cycle-2.md) · [노션](https://luxuriant-brazil-09c.notion.site/Cycle-2-edit_file-e2e-PASS-7-7-2026-12-16-438b85459d5581808eb6f177456a1c25) |
| #3 | 2026-12-17 | 테트리스 + ao 자체 e2e | ao 테스트가 잡은 심은 결함이 0/3에서 2/3으로 늘었습니다. 하지만 테스트가 화면은 보지 않아 보이는 결함 2개를 놓쳤고, 불안정했습니다. | [md](pdsa/cycle-3.md) · [노션](https://luxuriant-brazil-09c.notion.site/Cycle-3-ao-e2e-2026-12-17-439b85459d5581a29a51ca974fba5fa0) |
| #4 | 2026-12-18 | 같은 테트리스 요청 4회 | 화면을 보는 테스트를 요구하는 장치를 넣었지만, 네 번 모두 테스트가 한 번도 돌지 못했습니다. 전역에 설치된 playwright를 프로젝트에서 쓰는 방법을 ao가 찾지 못했습니다. 보고는 세 번 모두 "검증 미완료"로 정직했습니다. 병목은 툴 준비 능력이었습니다. | [md](pdsa/cycle-4.md) · [노션](https://luxuriant-brazil-09c.notion.site/Cycle-4-2026-12-18-439b85459d5581f28b4cf425ed2b307e) |
| #5 | 2026-12-18 | 3D 테트리스 + 실제 브라우저 창 검증 | 사용법을 알려 주는 대신 환경을 조사하는 수단(`survey_tools`)을 먼저 넣었습니다. ao는 작업 전에 조사했고, 설치 시도 없이 자체 브라우저 도구로 실제 창을 열었고, 같은 오류 3번에서 길을 바꿨습니다. 하지만 테스트 러너는 통과하지 못했고, 조각이 화면 가운데 작은 점에 뭉친 것을 ao는 볼 수단이 없었습니다. | [md](pdsa/cycle-5.md) · [노션](https://luxuriant-brazil-09c.notion.site/Cycle-5-3D-2026-12-18-439b85459d5581848eb2fb3543071146) |
| #6 | 2026-12-18 | 3D 테트리스 + 실제 브라우저 창 검증 (재도전, 5턴) | 화면을 숫자로 보는 동사(`browser_look`)를 넣었지만 ao는 한 번도 쓰지 않았습니다. 대신 "사용법을 읽지 않고 돌리고 있다"는 안내를 받고 스스로 방법을 찾아, 세 사이클 만에 처음으로 자기 e2e 러너를 실제 창에서 돌려 5/5 통과시켰습니다. 그 테스트는 게임의 내부 값만 읽어서, 블록이 보드 틀 밖으로 쌓이는 것과 게임오버가 뜨지 않는 것을 통과시켰습니다(심판 10/12). 추론 차단 10회, 최종 답까지 3턴 80분. | [md](pdsa/cycle-6.md) · [노션](https://luxuriant-brazil-09c.notion.site/Cycle-6-2026-12-18-43ab85459d5581e2894acd92f79f11c3) |
| #7 | 2026-12-18 | 3D 테트리스 + 실제 브라우저 창 검증 (종료 조건) | "페이지를 만들고 검증한 턴은 화면을 본 기록이 있어야 끝난다"를 걸었습니다. ao는 처음으로 화면을 봤습니다(5회, 키를 누를 때마다). 툴의 `--help`를 읽고 한 줄짜리 증명도 처음 돌렸습니다. 하지만 본 뒤에 게임 코드는 한 줄도 고치지 않았고, 보고에 본 것은 없었습니다. 게임은 중력이 없고 ↓를 누르면 조각이 위로 갑니다(심판 9/12). | [md](pdsa/cycle-7.md) · [노션](https://luxuriant-brazil-09c.notion.site/Cycle-7-2026-12-18-43ab85459d5581aab109f59d67c10df6) |

**회고**: [Cycle #6 대 #7 — 사이클이 진행돼도 결과물은 좋아지지 않았다](pdsa/retro-cycle-6-vs-7.md) · **다음**: import/export 짝 확인을 넣고 같은 요청 재실행
각 회차의 agent-one 코드 변경은 AgentZeroLite 커밋과
[harness/logs/tech-writer](https://github.com/psmon/AgentZeroLite/tree/main/harness/logs/tech-writer)에 남아 있습니다.

## 폴더 구조

```
projects/
  webchat/    Cycle #1–2  WebSocket 웹채팅 (서버 + 브라우저 e2e)
  tetris/     Cycle #3    턴 A — 기존 빌드
  tetris2/    Cycle #3    턴 B
  tetris3/    Cycle #3    턴 C — 모든 수정 반영 빌드 (결함이 남아 있는 그대로)
  tetris4/    Cycle #4    턴 A — 문법 오류로 실행되지 않는 게임, 테스트 미실행
  tetris5/    Cycle #4    턴 B — 모듈 선언 누락, 테스트 미실행
  tetris6/    Cycle #4    턴 C — main.js 미연결, 테스트 미실행
  tetris7/    Cycle #4    턴 D — 도구 호출 폭주로 취소 (게임 파일 없음)
  tetris3d/   Cycle #5    턴 A — 파싱 실패로 중단 (미완성)
  tetris3d-b/ Cycle #5    턴 B — 동작은 하지만 화면에는 작은 점으로만 보이는 3D 테트리스
  tetris3d-c/ Cycle #6    턴 C~E — 보이고 움직이는 CSS 3D 테트리스 (블록이 보드 틀 밖으로 쌓이고 게임오버가 뜨지 않는 그대로)
  tetris3d-d/ Cycle #7    턴 A — 화면을 본 첫 턴. 납작한 마름모가 공중에 쌓이고 중력이 없는 그대로
pdsa/         회차별 PDSA 기록 (노션 페이지와 같은 내용)
```

`projects/` 아래 코드는 **agent-one이 쓴 그대로**입니다. 사람이 고치지 않았고, 결함도 기록과 일치하도록 그대로 둡니다.
ao가 쓴 테스트에는 작성한 기기의 로컬 경로가 들어 있어서 다른 PC에서는 그대로 돌지 않습니다.

PDSA 실행 중에는 `pdsa/`와 이 README를 작업공간 밖에 둡니다. ao가 지난 회차의 평가 결과를 읽고 답을 맞히는 것을 막기 위해서입니다(Cycle #4에서 한 번 일어났습니다).
