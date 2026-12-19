# Jev — 판단 AI 사용법

Jev(TypeSafe System One)는 **상태와 질문, 고를 옵션들**을 주면 그중 하나를 고르고, 확신도와 옵션별 확률을 돌려주는 판단 AI다.
글을 쓰는 모델이 아니라 **고르는** 모델이다. 한 번 부르는 데 보통 1초 안팎이 걸린다.

## 키

- 키는 `.secrets/jev.env`에 있다: `TYPESAFE_API_KEY=…` 한 줄.
- **코드는 실행할 때 이 파일에서 키를 읽는다.** 키 값을 코드·문서·로그·화면에 적거나 출력하지 않는다.
- `.secrets/`는 git이 무시하고, 키가 들어간 변경은 커밋 훅이 거절한다.

## 호출

```
POST https://api.typesafe.ai/v1/systemone
Authorization: Bearer <TYPESAFE_API_KEY>
Content-Type: application/json
```

요청 본문:

```json
{
  "model": "jev-latest",
  "state": "판단에 필요한 상황 설명 (텍스트, 길어도 된다)",
  "questions": {
    "move": {
      "type": "choice",
      "instructions": "무엇을 고르는지, 질문 형태로",
      "criteria": {
        "option_a": "옵션 a가 무엇인지 한 줄 설명",
        "option_b": "옵션 b가 무엇인지 한 줄 설명"
      }
    }
  }
}
```

- `questions`의 키(`move`)는 내가 정하는 질문 이름이다. 한 요청에 여러 질문을 넣을 수 있다.
- `criteria`의 키가 옵션 이름이다. 옵션은 2개 이상, 16개 이하로 둔다.

응답 본문(필요한 부분):

```json
{
  "answers": {
    "move": {
      "type": "choice",
      "choice": "option_b",
      "confidence": 0.87,
      "probabilities": { "option_a": 0.13, "option_b": 0.87 }
    }
  }
}
```

- 실패하면 HTTP 4xx/5xx 또는 본문의 `error`(`message`)가 온다.

## 최소 예 (Node 18+, CommonJS `.js`, 키는 파일에서 읽는다)

```js
const fs = require('fs');
(async () => {
const key = fs.readFileSync('.secrets/jev.env', 'utf8').match(/^TYPESAFE_API_KEY=(.+)$/m)[1].trim();

const res = await fetch('https://api.typesafe.ai/v1/systemone', {
  method: 'POST',
  headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'jev-latest',
    state: 'It is raining hard outside and I am about to leave for work.',
    questions: { take: { type: 'choice', instructions: 'Should I take an umbrella?',
                         criteria: { yes: 'take an umbrella', no: 'leave it at home' } } }
  })
});
const body = await res.json();
console.log(body.answers.take.choice, body.answers.take.confidence);   // 키는 출력하지 않는다
})();
```

경로 `.secrets/jev.env`는 작업공간 루트 기준이다. 다른 폴더에서 실행하는 코드는 루트까지의 경로를 맞춰 읽는다.
