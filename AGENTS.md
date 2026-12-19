<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Zango Project Rules

## Product Goal

- Keep Zango simple and focused on its main purpose: shared rides.
- Build only essential features required for a working buildathon prototype.
- Always prioritize a working, polished MVP over unnecessary complexity.

## Engineering Principles

- Avoid unnecessary dependencies, abstractions, folders, and complex architecture.
- Use reusable components only where genuinely useful.
- Work in small phases and explain changes before moving to the next phase.
- Do not add features without discussing them first.

## Visual and Interaction Guidelines

- Follow the approved cream, yellow, orange, and black visual identity.
- Keep the interface responsive and accessible.
- Use smooth, purposeful animations without hurting performance.

## Demo and Prototype Behavior

- Never implement fake functionality without clearly identifying it as demo functionality.
