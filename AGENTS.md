# AGENTS.md

## Operational Commands

```bash
bun install          # 의존성 설치 (npm/yarn/pnpm 사용 금지 — bun 고정)
bun run dev          # Vite(5173) + Bun API server(3002) 동시 실행
bun run build        # tsc -b && vite build
bun run lint         # ESLint
```

환경변수: `.env.local` (gitignore 처리됨, 커밋 금지)
```
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=AIza...
```

## Golden Rules

**Immutable:**
- API 키를 코드에 하드코딩하지 않는다. 반드시 환경변수 또는 클라이언트 입력으로만 처리한다.
- AI가 생성하는 컴포넌트 코드는 TypeScript 문법을 포함하지 않는다 (순수 JS). `server/AGENTS.md` 참조.

**Do:**
- 패키지 매니저는 반드시 `bun`만 사용한다.
- 새 AI provider 추가 시 `server/index.ts`의 `Provider` 타입, `ENV_KEYS`, `callXxx()` 함수, `/api/config` 응답을 함께 수정한다.
- 생성된 컴포넌트 코드 후처리는 반드시 `stripCodeFences()` → `ensureRenderCall()` 순서를 따른다.

**Don't:**
- `src/` 컴포넌트에 외부 라이브러리를 추가할 때 react-live의 샌드박스 제약을 무시하지 않는다 (생성 코드 내 import 불가).
- `bun run dev` 없이 `/api/*` 엔드포인트를 테스트하지 않는다 (Vite 프록시를 통해서만 동작).

## Tech Stack

- Frontend: React 19, TypeScript, Vite 8, react-live (컴포넌트 런타임 렌더링)
- Backend: Bun (`server/index.ts`), 외부 의존성 없음
- AI: Anthropic Claude (`claude-haiku-4-5-20251001`), Google Gemini (`gemini-2.5-flash`)

## Standards

**커밋 메시지:** `type: 한국어 요약` (50자 이내)
- type: `feat` / `fix` / `refactor` / `chore` / `docs` / `style` / `test`
- Co-Authored-By 푸터 포함

**코딩 컨벤션:**
- 컴포넌트: Named export, PascalCase
- 훅: `use` 접두사, `src/hooks/`에 위치
- 공유 타입: `src/types/index.ts` 단일 파일 관리

**Maintenance Policy:** 이 파일의 규칙과 코드 현실이 어긋나면 즉시 업데이트를 제안한다.

## Context Map

- **[Bun API 서버 수정 (server/)](./server/AGENTS.md)** — AI 프록시 로직, 엔드포인트, provider 추가 작업 시.
