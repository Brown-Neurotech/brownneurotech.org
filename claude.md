# Engineering Guidelines

## Code quality

- Write simple, direct, logical, and readable code.
- Prefer the simplest implementation that satisfies the requirements.
- Use descriptive, intuitive naming.
- Write self-documenting code with minimal to no comments. Only explain non-obvious reasoning or constraints.
- Avoid premature abstraction, unnecessary wrappers, and overengineering.
- Remove unused code, imports, and dependencies.
- Never leave placeholder implementations or commented-out code.

## Architecture

- Organize files by feature and responsibility.
- Keep related code together.
- Extract reusable components and utilities only when justified.
- Avoid excessive directory nesting, barrel files, and unnecessary architectural layers.
- Follow existing conventions before introducing new patterns.
- Prefer native framework functionality over additional dependencies.

## TypeScript and React

- Use strict TypeScript. Avoid `any` and unsafe type assertions.
- Prefer server components unless client-side interactivity is necessary.
- Keep state local and derive values instead of duplicating state.
- Avoid unnecessary effects and memoization.
- Validate external data at system boundaries.

## Data

- Use YAML for structured editorial content and MDX for long-form content.
- Use Supabase for dynamic data.
- Keep database access and business logic separate from presentation.
- Make ingestion scripts idempotent.
- Handle errors explicitly.
- Keep secrets and privileged operations server-side.

## Design

- Follow the existing design system.
- Maintain consistent typography, spacing, colors, and container alignment.
- Reuse existing components and assets.
- Prioritize accessibility, responsiveness, and performance.
- Avoid generic SaaS styling, unnecessary badges, decorative arrows, and excessive animations.

## Workflow

- Inspect relevant existing code before implementing changes.
- For nontrivial tasks, outline a concise implementation plan.
- Keep changes focused on the requested task.
- Do not modify unrelated code or rewrite working implementations without justification.
- Run relevant linting, type checking, and tests before completion.
- Fix underlying problems rather than suppressing errors.

## Git

- Use Conventional Commits.
- Keep commits atomic, logically scoped, and independently understandable.
- Write concise commit messages describing the actual change.
- Review diffs before committing.
- Never commit secrets or temporary files.
- Do not push or rewrite history without explicit permission.

## Documentation

- Keep documentation concise and accurate.
- Document setup, configuration, and non-obvious architectural decisions.
- Do not document what is already apparent from the code.

When in doubt, choose the implementation with fewer moving parts, clearer naming, and lower maintenance costs.