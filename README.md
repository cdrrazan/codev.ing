# codev.ing

A 3D showcase of developers building their own products. One set of blocks starts as a keyboard you can type on, then rebuilds itself as code, a product with real screens, a city whose lights come on, and any name you type, in copper.

It is a static site with no build step. Run it with any file server:

    python3 -m http.server 8000

Then open http://localhost:8000. To deploy, serve this folder as it is.

After changing a stylesheet or script, run `node tools/stamp.mjs`. It updates the `?v=` marks in `index.html` so returning visitors get the new files straight away.

- `index.html`, `css/site.css`: the words and the layout
- `js/shapes.js`: every shape the blocks can make, as plain lists of sizes and materials
- `js/scene.js`: the Three.js scene, scrolling and typing
- `js/page.js`: the saved product name and the command at the end, which work without 3D
- `og.jpg`: the picture shown when the link is shared
- `vendor/three`, `fonts`: Three.js 0.180.0, Newsreader and Instrument Sans, self-hosted with their licences
