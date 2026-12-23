# CLAUDE.md

Project instructions for Claude Code. Follow everything here unless Rajan says otherwise in the session. When a command or convention changes, update this file in the same commit. Personal overrides go in `CLAUDE.local.md` (gitignored).

*Adapted from Rajan's standard repo template.*

## Project

- **Name:** codev.ing
- **What it is:** a scroll-driven 3D showcase of developers building whole products themselves
- **Repo:** `cdrrazan/codev.ing` · **Visibility:** public
- **Stack:** HTML · CSS · JavaScript modules · Three.js 0.180.0 (vendored) · no build step
- **Live:** https://codev.ing, on Cloudflare Pages, which serves the repository root as it is
- **Tickets:** GitHub issues
- **Author:** Rajan Bhattarai (@cdrrazan) · github@rajan.dev

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before changing `js/scene.js` or `js/shapes.js`.

## Commands

```bash
python3 -m http.server 8000   # serve locally; Rajan starts and stops servers
node tools/stamp.mjs          # update ?v= fingerprints; run after every CSS or JS edit, comments included
node tools/check.mjs          # fingerprints, script syntax and local links
npx --yes eslint@10.17.0 .    # lint (Node 22.13+)
```

The ESLint version is written in `eslint.config.mjs`, `ci.yml`, the PR template, README, CONTRIBUTING and here. Change them together.

## How to work in this repo

1. **There are no automated tests.** Look at visible changes in a desktop window and a 360 px wide one, scrolling both ways, with reduced motion on and off.
2. **Before finishing any task:** both checks pass, and README, `docs/` and the CHANGELOG `Unreleased` section are current.
3. **Commit only when Rajan asks**, in small atomic commits with Conventional Commits (`feat:` `fix:` `refactor:` `docs:` `style:` `chore:` `build:` `ci:` `perf:`). If Rajan says "don't commit", "I'll commit" or "review only", leave changes unstaged and suggest commit messages.
4. **Branches:** base is `develop` if it exists on origin, else `main`. Never commit directly to either unless Rajan explicitly says "commit to main". Name branches `type/TICKET-desc`, or `type/desc` without a ticket.
5. **Push and PRs need Rajan's OK.** Never force-push, never merge a PR.
6. **Ask before** adding a dependency or making an architectural change.
7. **Lead with one recommendation** and its reason. If context is missing, ask. Never invent URLs, history or features in docs.

## Code standards

- `camelCase` functions and variables, `UPPER_SNAKE_CASE` fixed lists and settings. Short maths names (`p`, `s`, `T`) are fine inside `scene.js`, where they are explained.
- JSDoc on every export. Inline comments explain why, not what. No commented-out code.
- Materials live at the top of `js/shapes.js`, and page colours at the top of `css/site.css`.
- Page text is plain words in sentence case.
- The page loads nothing from other sites. Libraries and fonts are stored here with their licenses.
- Keep the fallbacks working: no WebGL, reduced motion, slow computers, touch.

## Never

- Commit secrets or anything private. Every file in this repository is also served at codev.ing.
- Add a `package.json`. Cloudflare Pages would install packages on every deploy.
- Edit `vendor/` by hand.
- Mix unrelated changes in one commit.
