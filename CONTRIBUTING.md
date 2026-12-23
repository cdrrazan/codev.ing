# Contributing

Thanks for helping with codev.ing. Small, focused changes are the easiest to review.

## Before you start

For anything bigger than a fix, [open an issue](https://github.com/cdrrazan/codev.ing/issues/new/choose) first so we can agree on the idea.

## Make a change

1. Fork the repository and create a branch from `main`.
2. Serve the folder with `python3 -m http.server 8000` and open <http://localhost:8000>.
3. Make the change. There is no build step, so reload to see it.
4. If you edited a CSS or JS file, run `node tools/stamp.mjs`. It updates the `?v=` marks in `index.html`.
5. Run `node tools/check.mjs`. GitHub runs the same check on your pull request. It needs Node 20 or later.
6. Open a pull request that says what changed and why.

## What to test

- A desktop window and a phone-size window, about 360 pixels wide
- Scrolling through every scene in both directions
- Reduced motion turned on in your system settings

## Style

- Keep one logical change in each commit.
- Write page text in plain words and sentence case.
- Keep colours and materials in the lists at the top of `js/shapes.js` and `css/site.css`.
- Keep libraries and fonts in the repository, with their licenses. The page loads nothing from other sites.

By taking part, you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).
