# AGENTS.md — server/

Bun HTTP 서버. AI API(Anthropic/Google)의 프록시 역할을 하며, 생성된 코드를 react-live에서 실행 가능한 형태로 후처리한다.

## Endpoints

| Method | Path | 역할 |
|--------|------|------|
| GET | `/api/config` | 서버에 설정된 env key 존재 여부 반환 (`{envKeys: {anthropic: bool, google: bool}}`) |
| POST | `/api/generate` | `{prompt, apiKey?, provider?}` 수신 → AI 호출 → `{code}` 반환 |

## SYSTEM_PROMPT 제약 (수정 시 주의)

react-live는 `noInline` 모드로 실행되므로, AI가 생성하는 코드는 다음 규칙을 반드시 따라야 한다:

- `import` 문 없음 — React는 전역 스코프에서 `React.useState` 등으로 직접 접근
- TypeScript 문법 없음 (타입 어노테이션, 인터페이스, 제네릭, `as` 캐스트 전부 금지)
- 인라인 스타일만 사용 (CSS import 불가)
- 반드시 `render(<ComponentName />)` 호출로 종료

SYSTEM_PROMPT를 수정할 경우, 이 네 가지 제약이 유지되는지 반드시 검증한다.

## 코드 후처리 파이프라인

```
AI 응답 텍스트
  → stripCodeFences()   // 마크다운 펜스(```jsx 등) 제거
  → ensureRenderCall()  // render() 호출 없으면 컴포넌트명 추론 후 자동 추가
  → 클라이언트에 {code} 반환
```

순서를 바꾸지 않는다.

## Provider 추가 패턴

새 AI provider 추가 시 수정할 위치:

1. `Provider` 타입에 추가
2. `ENV_KEYS` 레코드에 환경변수명 추가
3. `callXxx(prompt, apiKey)` 함수 구현 — `string` 반환
4. `/api/generate` 핸들러의 provider 분기에 추가
5. `/api/config` 응답의 `envKeys`에 포함

## Local Golden Rules

**Do:**
- API 오류 응답은 상태 코드를 그대로 전달한다 (429, 503 등).
- `resolveApiKey()`는 클라이언트 키를 env 키보다 우선한다 — 이 우선순위를 바꾸지 않는다.

**Don't:**
- `Bun.serve` 포트(3002)를 변경할 경우 `vite.config.ts`의 프록시 설정도 함께 변경한다.
- `SYSTEM_PROMPT`를 단순화한다는 이유로 TypeScript 금지 조항을 삭제하지 않는다.
