---
name: code-comments
description: Commenting conventions for React and TypeScript code.
---

# React / TypeScript Comment Rules

- Prefer self-explanatory code over comments.
- Do not explain what the code literally does.
- Comment only non-obvious intent, constraints, edge cases, or architectural decisions.
- Avoid numbered comments such as `// Step 1`, `// Step 2`.
- Avoid verbose multi-line comments for simple logic.
- Do not add comments to obvious React hooks, JSX, conditionals, mappings, or assignments.
- Use JSDoc only for exported APIs when the contract is not obvious from the type signature.
- Do not repeat TypeScript types in JSDoc.
- Explain `why`, not `what`.
- Keep comments concise, usually one sentence.
- Preserve useful existing comments when refactoring.
- Remove stale or misleading comments.
- Do not generate comments merely to increase documentation coverage.
