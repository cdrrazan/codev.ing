# Contributing

Thanks for helping with codev.ing. Small, focused changes are the easiest to review.

## Before you start

For anything bigger than a fix, [open an issue](https://github.com/cdrrazan/codev.ing/issues/new/choose) first so we can agree on the idea.

## Make a change

1. Fork the repository and create a branch from `main` (or from `develop`, if that branch exists). Name it `type/short-description`, for example `fix/phone-keyboard`.
2. Serve the folder with `python3 -m http.server 8000` and open <http://localhost:8000>.
3. Make the change. There is no build step, so reload to see it.
4. If you edited a CSS or JS file, run `node tools/stamp.mjs`. It updates the `?v=` marks in `index.html`.
5. Run `node tools/check.mjs` and `npx --yes eslint@10.17.0 .`. GitHub runs both on your pull request. They need Node 22.13 or later, and `nvm use` picks a suitable version.
6. Add a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md) if visitors will notice the change.
7. Open a pull request that says what changed and why.

## What to test

- A desktop window and a phone-size window, about 360 pixels wide
- Scrolling through every scene in both directions
- Reduced motion turned on in your system settings

## Commits

Keep one logical change in each commit, and use [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `refactor:`, `docs:`, `style:`, `chore:`, `build:`, `ci:` or `perf:`. For example, `feat(scene): add a tablet to the products`.

## Style

- Use `camelCase` for functions and variables, and `UPPER_SNAKE_CASE` for fixed lists and settings.
- Put a JSDoc comment on everything a file exports. Other comments say why, not what.
- Write page text in plain words and sentence case.
- Keep colours and materials in the lists at the top of `js/shapes.js` and `css/site.css`.
- Don't add a `package.json`. The site is served as it is, and the tools run without installing anything.
- Keep libraries and fonts in the repository, with their licenses. The page loads nothing from other sites.

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the scene works and how to add a product.

By taking part, you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).
