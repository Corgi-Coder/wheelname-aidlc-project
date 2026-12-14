# Technology Stack

| Layer | Technology | Version / level | Evidence |
|---|---|---|---|
| Markup | HTML5 | `<!DOCTYPE html>` | `index.html:1` |
| Graphics | Inline SVG built with `createElementNS` | SVG 1.1 features (path arcs, `text`, `polygon`) | `index.html:169-216` |
| Styling | CSS3 in one `<style>` block | custom properties, `transform-box: view-box`, `paint-order`, `filter: drop-shadow`, CSS transitions | `index.html:21-88` |
| Animation | CSS `transition` on `transform` with `cubic-bezier(0.17, 0.67, 0.12, 0.99)` | | `index.html:175,256-257` |
| Logic | JavaScript, ES5 style, strict mode | no `let`/`const`/arrow functions/modules | `index.html:96-291` |
| Randomness | `Math.random` (injectable) | | `index.html:224` |
| Tests | Hand-written in-browser runner | 16 tests | `tests/wheel.test.js` |
| Test execution | Headless Microsoft Edge `--dump-dom` (documented in the prior record), or opening `index.html?test` by hand | | `index.html:10-14` |

## Runtime

- Desktop browser opening `index.html` from disk (`file://`). No server, no network requests, no build step (`index.html:7-8`).
- Prior intent target: current desktop Chrome, Edge and Firefox. The new intent narrows this to current desktop Chrome and Edge (both Chromium), so Firefox-specific behaviour no longer needs to be kept.

## Tooling

- Package manager: none. Bundler/compiler: none. Linter/formatter config: none. CI: none.
- Source control: git; project `.gitignore` entries `.edge-test-profile/`, `.chrome-test-profile/` (`.gitignore:32-34`).

## Libraries and Frameworks

None. The project rule forbids adding a library or framework without the project owner's explicit yes, and requires the app to stay runnable by double-clicking `index.html` with no network, server, build or install.
