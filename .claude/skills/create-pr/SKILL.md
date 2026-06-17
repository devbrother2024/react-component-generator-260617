---
name: create-pr
description: |
  현재 브랜치의 변경사항을 분석하여 한국어 또는 영어 PR 제목과 본문을 작성하고, GitHub CLI로 Pull Request를 생성하는 스킬.
  다음 상황에서 반드시 이 스킬을 사용해야 한다:
  - "PR 만들어줘", "풀리퀘 만들어줘", "PR 생성해줘" 요청
  - "pull request", "풀리퀘스트", "풀리퀘" 언급
  - "PR 올려줘", "PR 열어줘", "PR 날려줘" 요청
  - "영어로 PR", "한국어로 PR", "English PR" 등 언어 지정 포함 요청
  - 브랜치 작업이 끝나고 PR로 올리려는 모든 상황
context: fork
---

## 목적

현재 브랜치와 base 브랜치 간 변경사항을 분석하고, 언어에 맞는 템플릿을 로드하여 PR 제목·본문을 자동 생성한다. 사용자 승인 후 `gh pr create`로 GitHub Pull Request를 생성한다.

## 템플릿 파일

PR 본문 형식은 `references/` 디렉토리에서 관리한다. 3단계 시작 전에 해당 파일을 읽어 형식을 파악한다.

| 언어 | 파일 |
|------|------|
| 한국어 (기본값) | `references/template-ko.md` |
| 영어 | `references/template-en.md` |

---

## 절차

### 0단계: 언어 감지 및 사전 조건 확인

**언어 감지:** 사용자 요청에서 언어를 결정한다.
- "영어로", "영문으로", "in English", "English PR" → `template-en.md`
- 그 외 모든 경우 → `template-ko.md` (기본값)

다음 명령을 병렬로 실행한다:

```bash
git status
git branch --show-current
git remote -v
gh auth status
```

- **미커밋 변경사항이 있으면** 중단한다: "커밋되지 않은 변경사항이 있습니다. 먼저 커밋한 뒤 PR을 생성하세요."
- **git remote가 없으면** "원격 저장소가 설정되지 않았습니다."라고 알리고 종료한다.
- **gh auth status가 실패하면** "GitHub CLI 인증이 필요합니다. `gh auth login`을 실행하세요."라고 알리고 종료한다.

### 1단계: 브랜치 및 원격 상태 파악

```bash
git log --oneline -20
git rev-parse --abbrev-ref --symbolic-full-name @{u} 2>/dev/null || echo "NO_UPSTREAM"
gh pr list --head $(git branch --show-current) --state open 2>/dev/null
```

- **현재 브랜치가 main 또는 master이면** 경고한다: "현재 main/master 브랜치에 있습니다. feature 브랜치에서 PR을 생성하는 것을 권장합니다. 계속 진행할까요?"
- **이미 열린 PR이 있으면** PR URL을 보여주고 종료한다: "이미 열린 PR이 있습니다: [URL]"
- **업스트림이 없으면** (NO_UPSTREAM) → 5단계에서 push 먼저 처리

### 2단계: 변경사항 분석

base 브랜치를 순서대로 탐지한다: `origin/main` → `origin/master` → `gh repo view` 기본 브랜치
탐지 실패 시 사용자에게 직접 묻는다: "base 브랜치를 알려주세요 (예: main, develop)."

```bash
git log --oneline origin/main...HEAD
git diff origin/main...HEAD --stat
git diff origin/main...HEAD
```

### 3단계: 템플릿 로드 및 PR 초안 작성

0단계에서 결정한 언어의 템플릿 파일(`references/template-ko.md` 또는 `references/template-en.md`)을 읽는다.

템플릿의 `{{...}}` 플레이스홀더를 분석한 변경사항으로 채워 PR 초안을 작성한다:
- `{{변경 내용 bullet}}` → 커밋 로그·diff에서 추출한 변경 내용 (여러 개면 bullet 추가)
- `{{확인해야 할 동작}}` → 변경된 기능·컴포넌트·엔드포인트 기준으로 테스트 항목 작성
- "변경 이유" 섹션: diff·커밋 메시지에서 이유를 유추할 수 없으면 삭제, 유추 가능하면 1~2문장으로 작성

#### PR 제목 형식

```
type: 요약 (70자 이내)
```

- 커밋이 1개이면 해당 커밋 메시지를 제목으로 재사용한다.
- 커밋이 여러 개이면 전체를 대표하는 문장으로 요약한다.
- type: `feat` / `fix` / `refactor` / `chore` / `docs` / `style` / `test`
- 한국어 템플릿이면 요약을 한국어로, 영어 템플릿이면 영어로 작성한다.

### 4단계: 사용자 승인 요청

다음 형식으로 제시한다:

```
다음과 같이 PR을 생성하겠습니다:

**대상:** feature/my-branch → main
**언어:** 한국어
**Draft PR:** 아니요

**제목:**
feat: 반응형 뷰포트 전환 기능 추가

**본문:**
(작성한 본문 전체 출력)

진행할까요? (draft PR로 만들려면 "draft"라고 답하세요)
```

- 사용자가 "draft"라고 답하면 `--draft` 플래그를 추가한다.
- 수정 요청이 있으면 해당 부분만 수정 후 다시 제시한다.

### 5단계: push 및 PR 생성

#### 5-1: 업스트림이 없으면 먼저 push

```bash
git push -u origin HEAD
```

#### 5-2: PR 생성 (HEREDOC으로 본문 전달)

```bash
gh pr create \
  --title "feat: 반응형 뷰포트 전환 기능 추가" \
  --body "$(cat <<'EOF'
(본문 내용)
EOF
)"
```

draft 옵션 선택 시 `--draft` 추가. 생성 성공 시 PR URL을 출력한다.

---

## 주의사항

- `git push --force`는 절대 사용하지 않는다.
- main/master 브랜치에서 직접 PR 생성 시 반드시 경고하고 사용자 확인을 받는다.
- 커밋되지 않은 변경사항이 있으면 PR 생성 전에 중단하고 먼저 커밋할 것을 안내한다.
- 이미 열린 PR이 있으면 새 PR을 생성하지 않고 기존 PR URL을 안내한다.
- `gh` CLI가 없거나 인증되지 않았으면 명확한 안내 메시지를 출력하고 종료한다.
- 사용자가 명시적으로 요청하지 않는 한 PR 생성 후 merge는 하지 않는다.
