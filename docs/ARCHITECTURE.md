# Architecture

codev.ing is one static page. There is no framework, build step or server code. The words are ordinary HTML, and the 3D scene is a canvas fixed behind them.

## The parts

```mermaid
flowchart TD
  html[index.html<br>words and import map] --> page[js/page.js<br>product name, starter command]
  html --> scene[js/scene.js<br>Three.js scene]
  shapes[js/shapes.js<br>lists of blocks] --> scene
  three[vendor/three] --> scene
  stamp[tools/stamp.mjs] -. writes ?v= marks .-> html
  check[tools/check.mjs] -. checks .-> html
```

`page.js` and `scene.js` don't import each other. They share only the page itself, so the name field and the copy button still work when WebGL doesn't.

## Shapes

A shape is a flat list of blocks, described at the top of [`js/shapes.js`](../js/shapes.js). Block 0 is always the base. The five stages are:

| Stage | Section | Shape |
| --- | --- | --- |
| 0 | `#keys` | `keyboard` |
| 1 | `#coding` | `code` |
| 2 | `#building` | one of `products`, chosen by the visitor |
| 3 | `#shipping` | `city` |
| 4 | `#name` | `spell(name)` |

## From scrolling to a picture

```mermaid
flowchart LR
  scroll[Scroll position] --> want[want<br>target stage] --> T[T<br>follows on a spring] --> blend[blend<br>each block between two shapes] --> mesh[One instanced mesh] --> draw[Draw]
```

1. `pack()` pads every shape to the same number of blocks. The spare ones hide inside visible blocks and split off when the shape comes apart.
2. `onScroll()` turns the scroll position into `want`, a number from 0 to 4.
3. `frame()` moves `T` towards `want`. At `T = 1.5`, every block is halfway between the code and the product.
4. `blend()` moves, resizes, recolours and turns each block. `POSE` does the same for the background, light and framing of each stage.
5. When nothing moves, `frame()` stops before drawing.

Picking another product or typing a new name runs a second blend, between the old and new versions of that one stage.

## Fallbacks

- **No WebGL:** the page gets a `no3d` class, and [`css/site.css`](../css/site.css) shows coloured sections in place of the scene.
- **Reduced motion:** `T` jumps between whole stages, so blocks never fly.
- **Slow computers:** `watch()` lowers the resolution when frames average more than 21 ms.

## Fingerprints

Browsers keep CSS and JS for hours. `tools/stamp.mjs` adds a hash of each file to its link in `index.html`, so a new page never runs with old files. Module imports get theirs through the import map. CI fails if a hash is out of date.

## Add a product

1. Add an entry to `products` in `js/shapes.js`. `browser()` gives you a window to put blocks and labels in.
2. Add a radio button to `#kinds` in `index.html` with the same name as its `value`.
3. Run `node tools/stamp.mjs`.

## Hosting

Cloudflare Pages serves the repository's root folder as it is. That includes the documentation and tools, so never commit anything that shouldn't be public.
