# Engineering Guidelines

## Principles

- Write simple, direct, logical, and readable code.
- Prefer the smallest implementation that satisfies the requirements.
- Use intuitive, descriptive naming.
- Avoid premature abstraction and unnecessary complexity.
- Write self-documenting code. Comment only non-obvious decisions or constraints.
- Remove unused code, imports, files, and dependencies.
- Never leave dead code or placeholder implementations.

## Architecture

- Follow Next.js App Router conventions.
- Organize code by responsibility and feature.
- Colocate related components, types, constants, and helpers.
- Keep route-specific code close to its route.
- Keep static text within its owning component.
- Extract shared code only when reuse or complexity justifies it.
- Avoid unnecessary configuration modules, wrappers, hooks, barrel exports, and directory nesting.
- Do not create files or folders for hypothetical features.
- Prefer native framework functionality over additional dependencies.

## TypeScript and React

- Use strict TypeScript and appropriate type inference.
- Avoid `any`, unsafe assertions, and unnecessary type definitions.
- Prefer server components unless client interactivity is required.
- Keep client boundaries small without needless fragmentation.
- Keep state local and derive values instead of duplicating state.
- Avoid unnecessary effects and memoization.
- Validate external data at system boundaries.
- Handle errors explicitly.

## HTML and Accessibility

- Prefer native semantic HTML over generic elements.
- Use links for navigation and buttons for actions.
- Maintain logical landmarks and heading hierarchy.
- Avoid redundant wrappers and ARIA attributes.
- Support keyboard navigation, visible focus, and touch interaction.
- Provide appropriate labels and alternative text.
- Maintain WCAG 2.2 AA contrast and accessibility standards.
- Respect reduced-motion preferences.
- Provide accessible alternatives for meaningful visualizations.
- Never make essential content dependent on hover or animation.

## Content and Data

- Use YAML for structured editorial content.
- Use JSON for generated data.
- Keep content separate from presentation when appropriate.
- Keep ordinary static text within components.
- Validate content before rendering or publishing.
- Make ingestion scripts idempotent.
- Preserve the last valid dataset when ingestion fails.
- Do not introduce a database or CMS without a demonstrated need.
- Keep secrets and privileged operations server-side.

## Design

- Follow the existing design system.
- Use semantic design tokens.
- Maintain consistent typography, spacing, colors, and alignment.
- Reuse existing components and assets where appropriate.
- Prioritize accessibility, responsiveness, and performance.
- Prefer CSS for simple interactions.
- Use animation libraries only when justified.
- Avoid generic SaaS styling, unnecessary badges, decorative arrows, and excessive animations.

## Performance

- Minimize unnecessary JavaScript and client-side rendering.
- Optimize images, fonts, and large assets.
- Avoid unnecessary continuous rendering.
- Clean up listeners, timers, animations, and rendering resources.
- Ensure content remains accessible when optional functionality fails.

## Workflow

- Inspect existing code before making changes.
- Outline a concise plan for nontrivial tasks.
- Keep changes focused on the requested scope.
- Do not rewrite working implementations without justification.
- Run relevant formatting, linting, type checking, tests, and builds.
- Fix underlying issues rather than suppressing errors.
- Verify accessibility and responsive behavior for UI changes.
- Review the final diff and remove unnecessary complexity.

## Automation

- Keep CI and maintenance workflows simple.
- Use automated dependency updates and content validation.
- Use trusted dependencies and least-privilege workflow permissions.
- Require validation before publishing generated content.
- Do not automatically merge dependency updates.
- Do not modify remote settings or deploy without permission.

## Git

- Use Conventional Commits.
- Keep commits atomic and logically scoped.
- Write concise messages describing the actual change.
- Review diffs before committing.
- Never commit secrets or temporary files.
- Do not push or rewrite history without explicit permission.

## Documentation

- Keep README.md limited to project setup and execution.
- Keep CLAUDE.md limited to engineering conventions.
- Document non-obvious constraints only when necessary.
- Do not document what is apparent from the code.

When in doubt, choose fewer moving parts, clearer ownership,
and lower maintenance costs.