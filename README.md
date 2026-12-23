<p align="center">
  <a href="https://codev.ing"><img src="docs/scroll.webp" width="900" alt="Scrolling through codev.ing: a 3D keyboard comes apart and becomes code, then a web app, then a city at night, then the name codev.ing in copper"></a>
</p>

<h1 align="center">codev.ing</h1>

<p align="center">
  A 3D showcase of developers building whole products themselves.<br>
  One set of blocks starts as a keyboard and rebuilds itself as you scroll.
</p>

<p align="center">
  <a href="https://codev.ing"><b>Open the live site</b></a>
</p>

<p align="center">
  <a href="https://github.com/cdrrazan/codev.ing/actions/workflows/ci.yml"><img src="https://github.com/cdrrazan/codev.ing/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/three.js-0.180.0-4b0f1f" alt="Three.js 0.180.0">
  <img src="https://img.shields.io/badge/build_step-none-e38c5e" alt="No build step">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-6d1429" alt="MIT License"></a>
</p>

**Contents:** [The story](#the-story-scene-by-scene) · [Try it](#try-it-in-a-minute) · [Run it](#run-it-yourself) · [How it works](#how-it-works) · [Tech stack](#tech-stack) · [Contributing](#contributing) · [License](#license-and-credits) · [Author](#author)

## The story, scene by scene

```mermaid
flowchart LR
  A[Keyboard<br>type on it] --> B[Code<br>make one thing work] --> C[Product<br>pick what you'd build] --> D[City<br>the lights come on] --> E[Your name<br>in copper]
```

<table>
  <tr>
    <td width="50%"><img src="docs/coding.jpg" alt="Lines of code made of coloured blocks on a dark slab"><br><b>Coding.</b> The keys become lines of code.</td>
    <td width="50%"><img src="docs/shipping.jpg" alt="A city at night with lit windows"><br><b>Shipping.</b> The product becomes a city, and its windows light up.</td>
  </tr>
  <tr>
    <td><img src="docs/name.jpg" alt="The name codev.ing spelled in copper blocks"><br><b>Naming.</b> Type a name and the blocks spell it. It also goes into the starter command at the end.</td>
    <td align="center"><img src="docs/phone.jpg" width="230" alt="The first screen on a phone, with the keyboard below the headline"><br><b>On a phone.</b> Tap the keys instead of typing.</td>
  </tr>
</table>

### Four products from the same blocks

<table>
  <tr>
    <td width="50%"><img src="docs/web.jpg" alt="A web app dashboard with revenue, orders and a sales chart"><br><b>Web app</b></td>
    <td width="50%"><img src="docs/mobile.jpg" alt="Two phones showing a daily checklist and a focus timer"><br><b>Mobile app</b></td>
  </tr>
  <tr>
    <td><img src="docs/store.jpg" alt="An online store with eight products"><br><b>Online store</b></td>
    <td><img src="docs/tool.jpg" alt="A task board with four columns"><br><b>Internal tool</b></td>
  </tr>
</table>

The screens show sample data.

## Try it in a minute

1. Open [codev.ing](https://codev.ing) and type something. The keys move.
2. Scroll slowly and watch the keyboard come apart.
3. Pick a mobile app, an online store or an internal tool.
4. Name your product, then copy the command at the end of the page.

Built something and committed it to main? [Count down to launch on shipti.me](https://shipti.me/).

## Run it yourself

There is nothing to install or build. Serve the folder with any file server:

```sh
git clone https://github.com/cdrrazan/codev.ing.git
cd codev.ing
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## How it works

Every scene is a plain list of blocks: position, size and material. A single instanced mesh holds all of them, and scrolling moves each block from its place in one list to its place in the next.

| File | What it does |
| --- | --- |
| [`index.html`](index.html), [`css/site.css`](css/site.css) | The words and the layout |
| [`js/shapes.js`](js/shapes.js) | Every shape the blocks can make |
| [`js/scene.js`](js/scene.js) | The Three.js scene, scrolling and typing |
| [`js/page.js`](js/page.js) | The saved product name and the starter command, which work without 3D |
| [`tools/stamp.mjs`](tools/stamp.mjs) | Marks CSS and JS with a fingerprint, so visitors never get old files with a new page |
| [`tools/check.mjs`](tools/check.mjs) | Checks the fingerprints, that scripts parse and that every linked file exists |
| [`eslint.config.mjs`](eslint.config.mjs) | The lint rules |
| [`vendor/three`](vendor/three), [`fonts`](fonts) | Three.js 0.180.0 and Outfit, stored here with their licenses |

It also covers the less visible cases:

- **Reduced motion:** scenes switch without flying blocks when the visitor's system asks for less movement.
- **No WebGL:** the page still reads properly, with coloured sections in place of the scene.
- **Slower computers:** it draws at a lower resolution if the frame rate drops.

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) follows a scroll from the page to the blocks, and shows how to add a product.

## Tech stack

| Part | What it uses |
| --- | --- |
| Page | HTML, CSS and JavaScript modules, with no framework or build step |
| 3D | [Three.js](https://threejs.org) 0.180.0 |
| Type | [Outfit](https://fonts.google.com/specimen/Outfit) |
| Tools | Node 22, only for the checks |
| Hosting | Cloudflare Pages |

## Contributing

Run these after a change. They need Node 22.13 or later:

```sh
node tools/stamp.mjs         # after editing CSS or JS
node tools/check.mjs         # fingerprints, scripts and links
npx --yes eslint@10.17.0 .   # lint
```

[CONTRIBUTING.md](CONTRIBUTING.md) has the details, and [CHANGELOG.md](CHANGELOG.md) lists what has changed. Please follow the [code of conduct](CODE_OF_CONDUCT.md), and report security problems [privately](SECURITY.md).

## License and credits

The code is under the [MIT License](LICENSE), so you can use it in your own projects.

[Three.js](https://threejs.org) is under the [MIT License](vendor/three/LICENSE). [Outfit](https://fonts.google.com/specimen/Outfit) is under the [SIL Open Font License](fonts/outfit-OFL.txt).

## Author

Made by Rajan Bhattarai, [@cdrrazan](https://github.com/cdrrazan). More at [cdrrazan.com](https://cdrrazan.com).
