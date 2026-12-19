# Cycle #9 — (계획) 게임을 하는 테스트 도구를 스스로 만들고, 판단 AI(Jev)로 플레이하게 한다

**상태**: Plan 단계 — 아직 실행하지 않았다 (Cycle #8이 끝난 뒤 착수)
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

### 요청 문구 (초안 — 착수 전 운영자 확인)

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

(미실행)

## Study — 관찰

(미실행)

## Act — 반영과 다음 회차

(미실행)
