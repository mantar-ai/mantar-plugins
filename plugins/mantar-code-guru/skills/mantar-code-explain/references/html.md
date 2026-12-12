# Rung 3, `html`: the interactive page

Andrej Karpathy's tip: ask for the output "in HTML" and you get an
attractive, interactive web page. Models are now strong at frontend work and
can build polished experiences and animations.

What you make is one self-contained file, `explainers/<slug>/index.html`.
It needs no build step, no server and no compiled framework. A double-click
opens it.

## Why it is worth more than a diagram

A page has earned rung 3 only when the reader can **do** something that
alters what they see. Use at least one of these:

| Interaction | Good for | Example |
| --- | --- | --- |
| Slider driving a live model | One quantity that depends on another | A temperature slider reshapes the bars of a softmax chart |
| Step-through | A process that happens in stages | "Next" moves a packet through each step of a TCP handshake |
| Play with input | A transformation readers can try themselves | Type some text and watch it split into tokens and ids |
| Hover or tap to reveal | A crowded figure with many parts | Hover over a layer to show its shape and its job |
| Toggle to compare | Two designs, or before and after | Switch a timeline between O(n²) and O(n log n) |
| Scroll story | A story in which every section alters one figure | A sticky figure updates as text steps scroll by |

Whenever you can, run the actual algorithm in JavaScript: for example softmax,
a tokenizer over a toy vocabulary, or a sort, each one real. An animation that only
looks right teaches the reader something false.

## How the page is laid out

1. **Hook**, one screen: a one-sentence version of the question the page
   answers, beside the figure that settles it.
2. **The interactive core**: the main toy, shown large, with 1-3 controls
   and a live readout.
3. **Step by step**: 3-6 short sections, each changing one thing in a
   figure.
4. **Try this**: 2-3 concrete experiments with the controls, each saying
   what to watch for.
5. **Summary**: 3-5 bullets in STE-80, followed by the source (file, paper
   or link). For code, cite it in the `symbol` (path:line) form.

## Build rules

- **One file.** CSS and JS are inline. The only outside loads allowed are
  Google Fonts and a CDN copy of a library when it saves real work, for
  example `https://cdn.jsdelivr.net/npm/d3@7.9.0/+esm` or
  `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js`. Always pin
  the exact version.
- **Tokens on `:root`.** Every color is a CSS variable. Handle dark mode with
  `@media (prefers-color-scheme: dark)`, and set an explicit background on
  `body`.
- **Type.** One sans-serif for text and one monospace for code and numbers.
  Body text at 16-18 px, lines 60-75 characters long.
- **Phones.** At 375 px wide the page still works, with 16 px of padding on each side,
  no sideways scrolling, and touch targets of at least 40 px.
- **Motion.** Animate changes of state, never decoration, over 200-400 ms
  with an ease curve. Honor `prefers-reduced-motion`.
- **Copy in STE-80.** Short sentences, active voice, one term for each
  concept. Every axis and every unit has a label.
- **Accessible.** Use real `<button>` elements and `<input type="range">`
  with a `<label>`. Keep focus visible. Give each figure an `aria-label`.
- **No dead ends.** Every control shows a visible effect within one frame.

## Skeleton

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Softmax Temperature</title>
<style>
  :root {
    --paper:#faf9f6; --text:#1c1c1c; --quiet:#6a6a6a; --accent:#2159a3; --accent-soft:#dce7f5; --rule:#d8d5ce;
    --sans: system-ui, sans-serif; --mono: ui-monospace, monospace;
  }
  @media (prefers-color-scheme: dark) {
    :root { --paper:#15171a; --text:#e7e5e0; --quiet:#9a978f; --accent:#80afea; --accent-soft:#1e2c3f; --rule:#34373c; }
  }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--paper); color:var(--text); font:17px/1.55 var(--sans); }
  main { max-width: 960px; margin: 0 auto; padding: 32px 16px 80px; }
  /* Turn off every transition and animation for readers who ask for less motion. */
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
</style>
</head>
<body>
<main>
  <h1>What temperature does to a model's next-word choice</h1>
  <!-- The toy: its controls, the live figure and the readout. -->
</main>
<script>
  // One state object. Each control updates state, then calls draw(state).
</script>
</body>
</html>
```

## Check it

Open the page. If your agent has a browser tool, open the file in it,
try every control, and capture two screenshots, at desktop width and at
375 px. Check the console for errors, and fix everything before you report. Without a
browser tool, say that these checks did not run.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
