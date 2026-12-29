# 3D Objects

[Browse the collection](https://sejas.github.io/3d-objects/) in English or Spanish. The gallery uses static renders. Each object opens in its own interactive viewer.

## 001 · Messerschmitt Bf 109 A «Anton»

[![Messerschmitt Bf 109 A](bf109-anton/hero.webp)](https://sejas.github.io/3d-objects/bf109-anton/)

[Explore in 3D](https://sejas.github.io/3d-objects/bf109-anton/) · [Model notes and references](bf109-anton/README.md) · [Download the offline viewer](https://sejas.github.io/3d-objects/bf109-anton/Bf109-A.html)

The aircraft is a visual reconstruction of 6-15 in Spain in 1937. The fastener layout and metal finish are estimates. The viewer requires WebGL 2.

## 002 · Name sign

[![Andrea name sign](custom-name/hero.webp)](https://sejas.github.io/3d-objects/custom-name/)

[Design yours](https://sejas.github.io/3d-objects/custom-name/) · [Product notes](custom-name/README.md)

A two-piece door sign: a large serif initial behind the full name in script. Type a name, pick the fonts and sizes, and export each piece as an STL to print in its own colour. Fonts load from the Google Fonts repository on GitHub.

The source is a Vite + React app in [custom-name/source](custom-name/source). Run `npm install && npm run build` there; the build replaces `custom-name/index.html` and `custom-name/assets/`.

## Adding an object

1. Give the object a folder at the repository root with its own `index.html`, model source, previews and notes.
2. Copy the existing `article` in the gallery [index.html](index.html). Update its heading ID, accessible labels, links, images and captions. Use `data-es` for Spanish translations.
3. Preview the site locally with `npx http-server .` and check the gallery and object page. GitHub Pages publishes the root of `main`.

The aircraft bundles Three.js under its MIT license. Both the web and offline builds include the license text.
