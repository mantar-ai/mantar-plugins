# Rung 2, `diagram`: the technical sheet

Andrej Karpathy's advice here: rather than have the model write prose, have
it draw a diagram. A diagram is easier to process, parse and understand.

What you make is a single HTML file styled as an engineering drawing sheet.
It has a zone border (columns 1-8, rows A-D), lettered panels, annotations in
blue, red for anything that is "not this", and a title block. Printed, it fits A3
landscape. It reads well in light and dark mode and collapses to one column
on a phone.

The template ships with the engine:
`~/.mantar-code/engines/explain-skill/skills/explain/assets/sheet-template.html`.

## Steps

1. **Work out the structure before you draw.** Make private notes (they are
   for you, not the user):
   - The parts. These are the nouns.
   - How the parts connect. These are the verbs, and they become arrows.
   - The one thing the reader has to see. It goes in panel A: top left, and
     the largest panel.
2. **Plan 4-6 panels, each answering one question.** A common set:
   - **A** Structure or flow. The main figure, drawn as inline SVG.
   - **B** Anatomy. One real example, marked up with callouts.
   - **C** A comparison or reference table (`table.spec`, with `.ok` and
     `.no` marks).
   - **D** Numbers. Limits, sizes and costs drawn as gauges (`.gauge`).
   - **E** Sequence. Numbered steps, or a timeline.
   - **F** The title block: title, subject, source, date and sheet number.
     Never drop it.
3. **Copy the template** to `explainers/<slug>/diagram.html`. Leave the
   `<style>` block, the frame and the components as they are, and swap in
   your own panels for the samples. Set `<title>` to a name of 2-4 words.
4. **Draw panel A as inline SVG**, placing each coordinate by hand. Use the
   template's classes: `.box` for a part, `.key` for the part that matters
   most (blue fill), `.thin` for lines, `.lead` for a blue leader or arrow,
   `.ann` for blue annotation text, and `.mono` for small grey labels. Draw
   arrows with `marker-end="url(#arrow)"`.
5. **Open the file and inspect it by eye.** Fix every overlap, every clipped label
   and every arrow that runs through a box.

## Panel widths

The panel grid has 12 columns. Size panels with the classes `s4`, `s5`,
`s6`, `s7`, `s8` and `s12`, and make each row add up to 12. Under 980 px of
width, every panel spans the full width.

## Drawing rules

- **One idea to a panel.** A panel that needs a paragraph of explanation is
  really two panels; split it.
- **Labels are STE-80 words**: short, specific and active. Write "Opens
  socket", not "Socket is opened".
- **Use a real example.** Take an actual command, number or file name from
  the source. Never "foo/bar". When the source is code, the label can carry
  the `symbol` (path:line) it came from.
- **Point, do not caption.** Aim a leader line or an underline callout
  (`<span class="m" data-n="label">`) at the exact part you mean. When two
  labels collide, add `.lo` to move one of them down a row.
- **Every color means something.** Black is structure. Blue is an
  annotation or the key part. Red is wrong, or "not this". Add no other
  colors.
- **SVG text:** give every `<text>` its own `font-size`, between 9 and 15.
  Keep 8 px of clear space around each label. To check a label fits its box,
  estimate its width as 0.6 × font-size × number of characters.
- **No decoration**: no gradients, shadows, icons or emoji.

## SVG patterns

A box with a label (a group moved into place, a `.box` rect, a 14 px title
and a 10 px `.mono` subtitle):

```svg
<g transform="translate(60,40)">
  <rect class="box" width="150" height="48"/>
  <text x="12" y="20" font-size="14" font-weight="600">Cache</text>
  <text class="mono" x="12" y="37" font-size="10">key → value</text>
</g>
```

An arrow from one box to the next, labelled above the line:

```svg
<line class="lead" x1="210" y1="64" x2="270" y2="64" marker-end="url(#arrow)"/>
<text class="ann" x="240" y="56" font-size="11" text-anchor="middle">miss</text>
```

A tree connector, with the parent on top and two children below:

```svg
<path class="thin" d="M220,50 V70 M100,70 H340 M100,70 V86 M340,70 V86"/>
```

## The quick option: Mermaid

When a fast answer in chat is enough, a Mermaid block will do:

```mermaid
flowchart LR
  A[Prompt] --> B[Tokenizer] --> C[Transformer] --> D[Sampler] --> E[Text]
```

Then offer the full drawing sheet in one line.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
