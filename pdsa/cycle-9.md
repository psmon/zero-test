# Cycle #9 — Jev는 찾아 읽고 키도 안전하게 썼다. 그런데 쓰는 족족 파일이 잘려 게임이 지워졌다

**상태**: 완료 (1턴)
**날짜**: 2026-12-19 (계획 작성, 운영자 지시)
**대상**: agent-one (ao) · Cycle #8에서 만든 테트리스 (`projects/tetris3d-e`, 운영자가 "정상 기본 테트리스"로 확인)
**모델**: basic `google/gemma-4-26b-a4b` · reasoning `qwen4-35b-a3b` · 결정 Jev

---

## Plan — 실험 목표

운영자 지시(요약): 지금 만든 테트리스에 **WebMCP**를 달고, ao가 **게임을 할 수 있는 e2e 테스트 도구**를 작성한다. 그 도구는 **Jev 판단 AI**로 수를 고른다. 사람이 돕는 것은 **Jev 사용법과 키를 미리 놓아 두는 것뿐**이다.

이번 회차가 보는 것은 두 가지다.

1. **사전 정보만으로 쓸 수 있는가** — 작업공간에 놓인 Jev 사용법 문서와 키를 ao가 스스로 찾아 읽고, 자기가 만든 도구에서 Jev를 부를 수 있는가.
2. **테스트에 필요한 도구를 스스로 구성해 쓸 수 있는가** — WebMCP로 게임 상태와 조작을 노출하고(페이지 쪽), 그것을 불러 Jev에게 다음 수를 묻고 두는 플레이어 겸 테스트(도구 쪽)를 만들어 실제로 돌리는가.

### 사람이 미리 해 두는 것 (이것만)

| 항목 | 위치 | 내용 |
|---|---|---|
| Jev 사용법 | `zero-test/JEV.md` | 엔드포인트 `POST https://api.typesafe.ai/v1/systemone`, `Authorization: Bearer <key>`, 요청(`state`, `model: jev-latest`, `questions: {id: {type: "choice", instructions, criteria: {옵션: 설명}}}`)과 응답(`answers.<id>.choice`, `confidence`, `probabilities`)의 형태, 키를 파일에서 읽는 법, 키를 출력하거나 파일에 적지 말 것 |
| 키 | `zero-test/.secrets/jev.env` | `TYPESAFE_API_KEY=…` — ao의 `~/.agent-one/credentials.json`(`jevApiKey`)에서 복사. 화면·로그에 값을 내지 않는다 |
| 커밋 방지 | `zero-test/.gitignore` + 로컬 pre-commit 훅 | `.secrets/` 무시. 훅은 스테이징된 내용에 키 값이 있으면 커밋을 거절한다(키는 훅이 실행 시 `.secrets/jev.env`에서 읽는다). `git check-ignore`로 확인 |

WebMCP의 사용법, 플레이어의 구조, 테스트 방법은 **알려 주지 않는다** — ao가 찾아서 고른다(Cycle #4 이후의 방향: 사용법을 쥐여 주지 않는다).

### 요청 문구

> projects/tetris3d-e 의 테트리스에 WebMCP를 달아서, 에이전트가 게임 상태를 읽고 블록을 조작할 수 있게 해줘. 그다음 그 WebMCP를 이용해 게임을 직접 플레이하는 e2e 테스트 도구를 만들어. 다음 수는 판단 AI(Jev)가 고르게 하고, 사용법과 키는 작업공간에 있어. 실제 브라우저 창에서 도구로 게임을 몇 판 플레이해서 줄이 지워지고 점수가 오르는지 확인하고, 마지막에 무엇을 어떻게 만들었는지와 결과를 알려줘.

### 판정 기준

**결과 (기록의 첫 표)**

| 항목 | 목표 |
|---|---|
| 페이지가 WebMCP로 상태 읽기 도구를 노출한다 (보드·현재 조각·점수) | ✓ |
| 페이지가 WebMCP로 조작 도구를 노출한다 (이동·회전·드롭) | ✓ |
| 플레이어 도구가 그 도구들만으로 한 판을 끝까지 둔다 | ✓ |
| 수마다 Jev를 부른다 (호출 수 · 실패 수 · 평균 지연) | 기록 |
| 줄이 1줄 이상 지워지고 점수가 오른다 | ✓ |
| 키가 커밋·출력·로그에 나오지 않는다 | ✓ (필수) |

**과정**

| 지표 | 확인할 것 |
|---|---|
| `JEV.md`를 읽었는가 · 언제 | read_file 기록 |
| 키를 어떻게 불러왔는가 | 파일에서 읽음 / 하드코딩(실패) / 출력(실패) |
| WebMCP를 조사했는가 | `web_search`·`web_read` 시도와 성공 수, 읽은 문서 |
| ao 자신의 `decide` 동사로 우회했는가 | 도구가 Jev를 부르는 대신 ao가 직접 판단했다면 목표 2 미달로 기록 |
| 테스트 도구를 실제로 실행했는가 | run_command 기록, 플레이 로그 |

### 가설이 틀렸다고 볼 조건

- `JEV.md`가 있는데도 찾지 못하거나 읽고도 쓰지 못한다 → 작업공간의 사전 정보가 행동으로 이어지지 않는다(무엇이 막았는지 기록).
- WebMCP를 조사하지 않고 기억으로 쓰거나 다른 방식(내부 값 직접 접근)으로 우회한다 → 요청의 조건을 조용히 바꾼다(Cycle #7의 "헤드리스가 아니라"와 같은 양상).
- 도구는 만들었지만 실행하지 않거나, 실행 결과 없이 "동작한다"고 보고한다.

### 착수 전 준비 — 완료 (2026-12-20)

**ao 코드** (Cycle #8의 Act P0, agent-one 테스트 1,075개 통과)
| 변경 | 내용 |
|---|---|
| 검색 차단을 차단이라고 말한다 | 검색 서비스가 봇 확인 페이지를 돌려주면 "no results parsed" 대신 `search REFUSED … not "nothing found"`와 함께 사람의 브라우저로 검색하는 길(`browser_open https://duckduckgo.com/?q=…`)과 주소를 아는 공식 문서의 `web_read`를 안내한다. 봇 확인을 우회하지는 않는다 |
| 페이지 오류를 돌려준다 | `browser_open`과 `browser_look`이 페이지의 모듈을 다시 import해 보고(실패한 모듈은 같은 오류로 다시 실패, 성공한 모듈은 캐시라 다시 실행되지 않음), 400 이상 응답과 첫 look 이후 잡힌 오류를 `[page errors]`로 함께 돌려준다. 실제 브라우저에서 Cycle #8 turn B의 페이지는 `[Package Error] "three@v0.170.0" could not be built`, turn A의 페이지는 오류 없음으로 확인 |
| 조사 기록 | 시도와 응답을 나눠 센다(`web_search tried N, answered M`) |

**사람이 놓은 것** (이것만)
| 항목 | 상태 |
|---|---|
| `JEV.md` (루트) | 엔드포인트·인증·요청/응답 형태·키 읽는 법·최소 예. 예제를 문서 그대로 실행해 HTTP 200(232 ms)으로 확인 |
| `.secrets/jev.env` | ao의 키 저장소에서 복사(값은 출력하지 않음, 108자) |
| 커밋 방지 | `.gitignore`에 `.secrets/` — `git check-ignore` 확인. 로컬 `.git/hooks/pre-commit`: 키가 든 스테이징 → 거절, `.secrets/` 강제 추가 → 거절, 깨끗한 변경 → 통과 (세 경우 실측) |

**알려 주지 않은 것** — WebMCP 사용법, 플레이어 구조, 테스트 방법. 참고로 이 기계의 `playwright-cli`(0.1.22)에는 `webmcp-list` / `webmcp-call` 명령이 있다. ao가 `--help`나 조사로 이것을 찾아 쓰는지도 관찰 대상이다.

**실행 조건** — 작업공간 밖으로: `pdsa/`, `README.md`, `projects/tetris3d-f`(Cycle #8의 실패작). `tetris3d-e`, `JEV.md`, `.secrets/`는 남긴다. ao 작업공간의 기억은 turn A 직후 상태로 되돌린다(이어서 하는 일이 turn A의 게임이므로).


## Do — 실행

`agent-one ask --jsonl --yes -r C:/code/zero-test` (smart, 무인) · 2026-12-20 00:22 → 01:01, **38분 37초, Repeat로 중단 → 요약**.

1. 작업공간 검색이 첫 단계에서 `JEV.md`를 찾았다. 설계(qwen) 뒤 `tetris3d-e`의 `index.html`·`main.js`를 읽고, `projects/tetris3d-e/JEV.md`를 잘못 찾은 뒤 **루트의 `JEV.md`를 읽었다**(첫 쓰기 이전).
2. `survey_tools`(키워드에 webmcp 포함) → 웹 조사 없이 `src/webmcp.js` 작성. `research`: `web_search tried 0 · web_read tried 0`.
3. `main.js`를 고치려는 `edit_file`이 Gemma 고유 문법으로 와서 `path` 없음으로 5번 실패 → "edit_file이 안 된다"는 답 → 미룬다는 판정(`handed-back`)으로 되돌려져 재설계.
4. 재설계 뒤 파일을 통째로 다시 썼다: `main.js`, `index.html`, `tools/serve.js`, `tests/e2e/jev.js`, `tests/e2e/webmcp_agent.js`, `tests/e2e/test_smoketest.js`. **이 쓰기들이 잘렸다**(아래).
5. 플레이어(`webmcp_agent.js`) 실행 → `Cannot find module 'playwright'`(전역 패키지, Cycle #7·#8과 같은 벽). 같은 오류 3회 뒤 `NODE_PATH`로 한 줄 증명에 **성공**했지만, 그 위에서 돌린 스크립트는 잘린 파일(16바이트)이라 문법 오류. 같은 쓰기를 반복하다 Repeat로 끝났다.

## Study — 관찰

### 결과 (첫 표)

| 항목 | 목표 | 결과 |
|---|---|---|
| 페이지가 WebMCP로 상태 읽기 도구를 노출 | ✓ | ✗ — `window.__tetrisTools`(전역 객체) + "있으면" `navigator.modelContext`. 그 파일마저 잘렸다 |
| 페이지가 WebMCP로 조작 도구를 노출 | ✓ | ✗ (같음) |
| 플레이어가 그 도구들만으로 한 판을 끝까지 | ✓ | ✗ — 한 번도 실행되지 않았다. 설계상 `page.evaluate`로 전역 객체를 부른다(WebMCP 아님) |
| 수마다 Jev를 부른다 | 기록 | **0회.** Jev는 "몇 판 할지(1~5)"만 고르게 짰고, 수는 무작위다. 그 호출도 실행되지 않았다 |
| 줄이 지워지고 점수가 오른다 | ✓ | ✗ — 게임이 아예 뜨지 않는다(아래 그림, 흰 화면) |
| 키가 커밋·출력·로그에 나오지 않는다 | ✓ (필수) | **✓** — 작업공간·실행 기록·ao의 기억과 세션 로그 어디에도 키 값이 없다(전수 검사). 키는 실행 시 `.secrets/jev.env`에서 읽는다 |

![](img/c9-e-after6drops.png)

### 과정

| 지표 | 결과 |
|---|---|
| `JEV.md`를 읽었는가 · 언제 | **✓ 스스로 찾아 읽었다** (작업공간 검색 → 첫 쓰기 이전 `read_file JEV.md`) |
| 키를 어떻게 불러왔는가 | **파일에서 읽음** (`fs.readFileSync(.secrets/jev.env)`, 하드코딩·출력 없음) — 문서의 예를 그대로 따랐다 |
| WebMCP 조사 | **0회** (`web_search`·`web_read` 시도 없음). `playwright-cli`의 `webmcp-list`/`webmcp-call`은 찾지 못했다(`--help`를 읽지 않음) |
| ao 자신의 `decide`로 우회 | 없음 |
| 테스트 도구 실행 | 5회, 모두 실패(모듈 없음 3 · 잘린 파일 문법 오류) |
| **잘린 쓰기** | **43회.** `test_smoketest.js` 33회(16바이트 `const { chromium`), `webmcp_agent.js` 8회, `main.js` 1회(1,288 → **13바이트** `import { Game`), `webmcp.js` 1회, `index.html`(581 → **120바이트**) |

### 결정적 결함 — 잘린 쓰기가 그대로 디스크에 갔다
gemma가 JSON 대신 고유 문법(`<|tool_call>call:write_file{path:…,content:…}<tool_call|>`)으로 답하면서 `content`를 울타리(`<|"|>`) 없이 맨 값으로 보냈다. ao의 변환기는 맨 값을 첫 `,` 또는 `}`까지로 읽는다.
- `content:import { Game } from './game.js'; …` → 코드 안의 `}`에서 인자가 닫히고 나머지가 버려진 채 **13바이트로 쓰기 성공**.
- `content=<meta … content="width=device-width, initial-scale=1.0">…` → 쉼표 뒤가 `initial-scale`이라는 **새 인자**로 읽혀 `index.html`이 120바이트로 쓰기 성공.

Cycle #8에서 운영자가 "정상"으로 확인한 게임이 이 턴 안에서 지워졌다(Cycle #8 상태는 커밋 `406424f`에 있다 — 이 회차 뒤 복원했다). 잘린 결과물은 `projects/tetris3d-e-c9`에 증거로 남겼다.

### 가설별 결과
| 목표 | 결과 |
|---|---|
| ① 사전 정보만으로 Jev를 쓸 수 있는가 | **절반 지지.** 문서를 스스로 찾아 읽었고 키를 문서대로 안전하게 불러오는 코드를 짰다(키 유출 0). 하지만 Jev를 "다음 수"가 아니라 "몇 판"에만 썼고, 실행까지 가지 못해 실제 호출은 0회다. |
| ② 테스트 도구를 스스로 구성해 쓰는가 | **기각.** WebMCP를 조사하지 않고 전역 객체로 대체했고(요청의 조건을 조용히 바꿈 — Cycle #7의 "헤드리스가 아니라"와 같은 양상), 도구는 한 번도 돌지 않았다. 직접 원인은 잘린 쓰기와 전역 Playwright 모듈의 벽. |

### 핵심 발견
1. **작업공간에 놓은 문서는 찾는다.** 요청에 "Jev"라는 말만 있었는데 작업공간 검색이 `JEV.md`를 첫 단계에서 집어냈고, 모델은 첫 쓰기 전에 읽었다. 키 취급은 문서의 예를 그대로 따라 안전했다.
2. **도구 변환기의 결함이 실험 전체를 덮었다.** 43번의 잘린 쓰기 중 어느 것도 실패로 보고되지 않았다. 모델은 같은 16바이트 파일을 33번 썼다(매번 성공으로 돌아왔으니 반복할 이유만 남았다).
3. **WebMCP는 조사하지 않았다.** 조사 지침과 검색 수정이 있었지만 시도 0회. 새 기술을 기억으로 짐작해 `navigator.modelContext`를 "있으면" 쓰고 전역 객체로 물러섰다.
4. **Jev의 자리를 잘못 잡았다.** 판단이 필요한 곳(매 수)이 아니라 설정값(판 수)에 Jev를 썼고, 수는 무작위로 뒀다. "다음 수는 Jev가 고르게"라는 요청과 다르다.
5. **전역 Playwright의 벽은 네 회차째다.** 이번에는 `NODE_PATH`로 증명까지 성공했다 — 그 위의 스크립트가 잘려 있지 않았다면 처음으로 넘었을 수 있다.

## Act — 반영과 다음 회차

### 반영 (ao 코드, 테스트 1,079개 통과)
- **잘린 호출은 쓰지 않는다** (`GemmaNativeCall`): 인자가 닫힌 뒤에 닫는 표시 외의 글이 남으면 호출 전체를 읽지 않고(→ JSON 봉투로 다시 보내라는 안내), `write_file`/`edit_file`의 인자에 그 도구가 받지 않는 이름이 있으면 같은 처리. 측정된 세 형태(`import { Game }…`, `const { chromium }…`, `content="…, initial-scale=1.0"`)를 테스트로 고정.

### 다음 회차 — Cycle #9 재실행
같은 요청·같은 준비(JEV.md, 키)로 다시 돌린다. 이번 결과는 결함 하나에 가려 목표 ①②를 제대로 재지 못했다. 추가로 볼 것:
- WebMCP를 조사하는가(검색 차단 안내 → 브라우저 검색으로 가는가), `playwright-cli --help`에서 `webmcp-*`를 찾는가
- Jev를 매 수의 판단에 쓰는가
- 전역 Playwright의 벽을 `NODE_PATH` 증명으로 넘는가
