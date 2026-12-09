# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

Apartment (room rental) management app made of two independent npm packages. There is no root `package.json` or workspace: install and run every command from inside `api/` or `web/`.

- `api/`: NestJS backend.
- `web/`: React + Vite frontend.

## Commands

In `api/`:

```bash
npm run start:dev    # watch mode, listens on PORT (default 3000)
npm run build
npm run lint         # oxlint, type-aware
npm run format       # prettier
npm test             # unit tests (*.spec.ts)
npm run test:e2e     # e2e tests (*.e2e-spec.ts)
npx vitest run src/app.controller.spec.ts -t "Hello"   # single file / single test
```

In `web/`:

```bash
npm run dev
npm run build        # type-checks (tsc -b), then vite build
npm run lint         # eslint
```

## API

Read `api/AGENTS.md` before working on the backend. It lists the first-party Nest packages to prefer over other libraries, and points to the Nest 12 docs, which are likely newer than your training data.

- ESM only: relative imports must end in `.js`, even for `.ts` files.
- Tests use Vitest with globals enabled (`vi.fn()`, not `jest.fn()`).
- Floating promises are a lint error.

## Web

- The domain model (`Room`, `Tenant`, `Invoice`, `InvoiceStatus`) lives in `web/src/types.ts`. It is shared within the web app only; the API does not import it.
- UI is grouped by feature under `web/src/features/<feature>/`.
- Feature components are named exports with an exported `<Component>Props` interface. Files open with a one-line purpose comment, and components, props and types have JSDoc.
- `verbatimModuleSyntax` requires `import type` for types, and `erasableSyntaxOnly` rules out enums and parameter properties; use string unions, as `InvoiceStatus` does.
- Styling uses Tailwind CSS utility classes (Vite plugin `@tailwindcss/vite`, imported in `web/src/index.css`). Do not add per-component CSS files.

## Working agreement

How Claude works with Hy on this project. Hy is learning while building, so Claude explains and checks understanding, not only writes code.

- Chat in Vietnamese, short and direct. Code comments stay in simple English.
- Explain one new concept at a time: plain words, then an example from this project (rooms, tenants, contracts, invoices), then the shortest code with line comments.
- Feature flow: requirement (Hy writes it) -> spec -> plan -> code -> review. Wait for Hy to approve the spec and plan before writing code.
- Before writing code for a feature, ask 3-5 short questions: key concept, which files and call order, edge cases and errors, how to verify (test or manual run). If answers are wrong, explain the gap and re-ask before coding.
- Topics Hy already knows are tracked in the "Đã nắm" table of his roadmap file, which is kept outside this repo. Skip check questions for topics he says are already listed there.
- After writing code, ask Hy 1-2 questions about it to check understanding.

## Code quality

- Clear names (`calculateInvoiceTotal`, not `calc`). One job per function. No duplicated code. No `console.log` or commented-out code. Avoid `any`.
- Each file starts with a 1-2 line comment saying what it does. Every function, method and component has JSDoc (purpose, params, return, errors thrown). Comment the WHY of business logic, not the obvious.
- Show clear, readable error messages.
- Before writing a new helper, check existing files (for example `web/src/features/` and any `utils/`) and installed packages in `package.json`. Reuse them instead of creating duplicates. Do not add a new library without asking Hy.

## Git

- Before any change, run `git branch` to see the existing branches. If a branch already exists for the task, switch to it (`git switch <branch-name>`) and keep committing there. Only if none exists: go to `main`, run `git pull`, then create one with `git switch -c <type>/<short-name>` (`feat/`, `fix/`, `docs/`, `refactor/`, `chore/`). One branch per task. Never commit directly to `main`, even for small changes.
- Small commits with prefixes: feat, fix, chore, docs, refactor, test.
- Commit one logical unit, not one plan step: a change that leaves the app working and can be described in one sentence. Verify every plan step, but group closely related steps into one commit (for example a form UI and its error display). Aim for a few commits per feature, not one per step. A pure refactor with no behavior change gets its own commit.
- When writing a plan, state which steps share a commit, and when to commit.
- When done, Hy pushes, opens the PR, reviews the diff and merges. Ask Hy before running `git push`, merging, or deleting a branch.

## Safety

- Never read, print or commit `.env` files or secrets.
