---
name: mantar-code-explain
description: Explain a code concept, codebase, file, paper or model output in the format fastest to absorb. Climbs an output ladder - plain controlled-English text first (ASD-STE100, strict or "80%"), then a technical-sheet diagram, then an interactive single-file HTML page, then a narrated 3Blue1Brown-style explainer video rendered with Manim and voiced by ElevenLabs or free local TTS (Kokoro, Piper). Each rung only when the lower one is not enough. Use for /explain, "explain this", an explainer or breakdown, "in STE", "ASD-STE100", "simplified technical English", a diagram or schematic of how something works, "explain it in HTML", an interactive page, or an explainer video ("3b1b style", "manim", "narrated video"). Also for Russian requests such as "объясни через схему" or "сделай видео-объяснение". Not for a quick one-line answer, editing the user's own prose, or diagrams that live in the codebase.
---

# Mantar code explain

Readers now spend more of their time reading what a model writes than
writing it themselves, and plain prose is the slowest thing to take in. This
skill moves an explanation up a ladder of formats. Each step up is quicker to
absorb than the one below it, and costs more to make, so climb only as far as
the topic needs.

| Rung | Mode | What you make | Use it for |
| --- | --- | --- | --- |
| 1 | `ste` | Text in strict ASD-STE100 | Procedures, specs, anything that has to be exact |
| 1 | `ste80` | Text that goes about 80% of the way to ASD-STE100 (the default) | Everyday explanations in chat |
| 2 | `diagram` | A technical-sheet diagram: one HTML file with inline SVG | Structure, flows, comparisons, how the parts fit |
| 3 | `html` | An interactive page in one self-contained file | Anything with parameters, steps or state the reader can play with |
| 4 | `video` | A 3Blue1Brown-style MP4 with a narrated voice track | Building intuition, math, a story told one step at a time |

## When to use it, and when not

Use it when someone runs `/explain`, asks for an explainer or a breakdown,
asks for text "in STE", "ASD-STE100" or "simplified technical English", wants
a diagram or schematic of how something works, wants an interactive page or
"explain it in HTML", or asks for an explainer video ("3b1b style", "manim",
"narrated video"). Russian requests count too: "объясни через схему",
"сделай объяснялку", "объясни на STE", "сделай видео-объяснение".

Skip it in three cases:

- The answer fits in one line. Just answer.
- The user wants their own prose edited. That is an editing job, not an
  explainer.
- The diagram belongs inside the codebase (a Mermaid block in a README, an
  architecture doc). Use `mantar-code-diagram` for that.

## 1. Choose the rung

Arguments: `/explain <topic> [ste|ste80|diagram|html|video] [--lang <code>] [--voice <name>] [--engine elevenlabs|kokoro|piper]`

- If the user named a mode, or used a word for one ("схема", "страница",
  "видео", "STE"), make that mode.
- With no mode named, go to the highest rung the topic earns, and say in one
  line which rung you chose:
  - A short question of fact: `ste80`, in chat.
  - A system made of parts and connections: `diagram`.
  - A process with knobs, inputs or stages the reader should try: `html`.
  - An idea whose intuition has to grow over time (math, algorithms,
    physics, ML), and the user asked for depth: `video`.
- Torn between two rungs? Take the lower one, and end your answer with a one-line offer of the next rung up.

## 2. Rules for every rung

1. **No fact gets lost.** Controlled language changes how a thing is said,
   never what is said. Simplified writing has one well-known way to fail: it
   drops detail without anyone noticing. So, every time, before you finish,
   check your output against the source and restore any fact, number, caveat or condition that went missing.
2. **Read the source before you explain it.** When the topic is a paper, a URL, a file or code in this repo, read it first. Never explain from memory
   when the source is there to read.
3. **All words follow STE.** Every piece of prose on every rung (diagram
   labels, page copy, video narration) is `ste80` unless the user asked for
   strict `ste`. Read [references/ste100.md](references/ste100.md) once per
   session before you write any of it.
4. **Other languages.** ASD-STE100 is a standard for English. When the user
   writes in another language, reply in that language and keep the same habits: short sentences, one idea in each, active voice, one term for
   each concept.
5. **Where files go.** Save to `explainers/<slug>/` in the current working
   directory, where the slug is a short kebab-case name for the topic, unless
   the user picked another place. Answers that stay as text in chat need no file.
6. **Open what you made.** Use `start` on Windows, `open` on macOS or
   `xdg-open` on Linux, and tell the user the path.
7. **Look before you hand it over.** Check the actual output: load the page
   in a browser tool if your agent has one, or look at the video stills. Fix
   overlaps, clipped text and wrong facts before you report. If your tool has
   no browser or image viewer, say which checks you could not run.

### Explaining code

When the topic is code, every claim about it points at the code. Cite with
the `symbol` (path:line) form, for example `parseConfig` (src/config.ts:42).
Before you send the answer, put the draft in a scratch file and run
`~/.mantar-code/bin/cite` on it; fix or drop any citation it rejects. The
full citation rule lives in `mantar-code-ask`. If the `cite` tool is not
installed, open each cited line yourself and confirm it says what you claim.

## 3. Rung 1: `ste` and `ste80`

First read [references/ste100.md](references/ste100.md), and write only after that.

- `ste80` is what you use in chat unless told otherwise: short sentences,
  one idea in each sentence, the active voice, plain everyday words.
- `ste` is the strict form. Save the text to a file, run the linter on it,
  and fix every error it reports:

  ```bash
  python3 ~/.mantar-code/engines/explain-skill/skills/explain/scripts/ste_lint.py draft.md --mode strict
  ```

  The scripts live in the engine folder that Mantar's setup installs. Any
  Python 3.8 or newer runs the linter, and it needs nothing outside the
  standard library.

## 4. Rung 2: `diagram`

Read [references/diagram.md](references/diagram.md). Copy the engine's
template, `~/.mantar-code/engines/explain-skill/skills/explain/assets/sheet-template.html`,
to `explainers/<slug>/diagram.html` and swap its sample panels for your own.
The look is an engineering drawing sheet: a zone border, lettered panels,
callouts with annotations, and a title block.

For a quick answer inside chat, a Mermaid block is enough. Follow it with
one line saying the full drawing sheet is a single command away.

## 5. Rung 3: `html`

Read [references/html.md](references/html.md). Write a single self-contained
file, `explainers/<slug>/index.html`, with real interaction: sliders that
drive a live model, a step-through, definitions that appear on hover. It
needs no build step.

## 6. Rung 4: `video`

Read [references/video.md](references/video.md) before you write anything
for a video. In short:

1. Check the toolchain:
   `python3 ~/.mantar-code/engines/explain-skill/skills/explain/scripts/doctor.py`.
   On the first video after install it will usually report that video setup
   is missing. Warn the user that setup downloads about 400 MB (Manim and the
   Kokoro voice model), then run
   `python3 ~/.mantar-code/engines/explain-skill/skills/explain/scripts/setup.py`,
   which installs uv first if it is not there. If the machine has no system Python, use
   `uv run --no-project --python 3.12 ~/.mantar-code/engines/explain-skill/skills/explain/scripts/setup.py` in its place.
2. Write the script as segments in `explainers/<slug>/narration.json`.
3. Record the voice track:
   `"$PY" ~/.mantar-code/engines/explain-skill/skills/explain/scripts/tts.py explainers/<slug>/narration.json`.
   It uses ElevenLabs when `ELEVENLABS_API_KEY` is set (optional and paid);
   without the key it uses free local Kokoro or Piper.
4. Write `explainers/<slug>/scene.py` in Manim, kept in step with the audio
   through `narrate.py`.
5. Draft render:
   `"$PY" ~/.mantar-code/engines/explain-skill/skills/explain/scripts/render.py explainers/<slug>/scene.py --quality l`.
   Look at the stills, fix what is wrong, then make the final render with
   `--quality h`.

`$PY` means the Python inside the video environment. `doctor.py` prints its
path.

## Saving tokens

Reading the source is where an explanation spends most of its tokens. Send
wide reads (a whole module, every caller of a function, a long paper) to the
`mantar-code-reader` worker and ask for `path:line` facts back, not file
dumps. Keep the choice of rung and the writing in the main session. Ask
`mantar-code-advisor` at most twice: once on the plan (rung, structure, the
one picture) and once on the final answer before you hand it over.

## Related skills

- `mantar-code-diagram`: diagrams that live in the repo and are built from
  real code.
- `mantar-code-video`: a short animated overview of a code flow.
- `mantar-code-ask`: the citation rule this skill follows for code.

---

Inspired by the work of undefined-ui (explain-skill, after Andrej Karpathy's output ladder), MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
