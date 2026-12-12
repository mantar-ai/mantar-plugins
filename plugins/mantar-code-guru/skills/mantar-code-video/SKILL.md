---
name: mantar-code-video
description: Make a short video about code or any topic. Picks one of three tiers from the request - a silent, code-grounded walkthrough of a finished Archify diagram; a narrated 1-minute explainer (60 to 75 s, 2-minute cap) in a Motion, Illustrated or 3D look, using web media, an optional voice track, synced captions and a review page in the browser pinned to exact frames; or a 3Blue1Brown-style technical explainer, which lives in mantar-code-explain. Use when someone asks for a video walkthrough of code, an animated explainer of a topic, article, codebase or URL, or "make a video of how X works". Every claim about code in the video is checked with cite first.
---

# Mantar code video

Turn a verified understanding of code, or any topic, into a short video. Pick
the tier first, then follow only that tier's steps.

## Pick the tier

| Request sounds like | Tier | Where |
| --- | --- | --- |
| "Animate this diagram", "silent walkthrough of the flow", an overview for a PR or doc | 1. Silent code overview | This file, [Tier 1](#tier-1-silent-code-overview-from-a-finished-diagram) |
| "Explainer video", "1-minute video about X", from a topic, article, codebase or URL, with voice, music or captions | 2. Narrated explainer | This file, [Tier 2](#tier-2-narrated-1-minute-explainer), then [references/explainer-pipeline.md](references/explainer-pipeline.md) |
| "3Blue1Brown style", a long technical derivation, math-driven animation | 3. Technical explainer | Use the `mantar-code-explain` skill; it owns that pipeline, so don't rebuild it here |

For a showcase film that needs a human brand bar (a launch video, anything
shown publicly), the `mantar-taste` skill's media mode is an optional extra
review if it is installed. It is not required for any tier.

## The rule for every tier: check code claims before they reach the screen

Any sentence about code, spoken or on screen, must be checked before you
render. Write each code claim with its `path:line` into a scratch file
(`claims.md`) outside the repo and run:

```bash
~/.mantar-code/bin/cite --root <repo> --rev HEAD claims.md
```

Fix every failure and re-run until it exits 0. Edit the narration after that
and you run it again. Narration for a general audience leaves the paths out
of speech; the claims file still carries them. If `cite` is not installed,
open every cited line and confirm it by reading, and say in your report that
the claims were checked by hand.

## Tier 1: silent code overview from a finished diagram

What you deliver: a brief animated tour of a diagram you already verified,
where every on-screen claim traces back to code. The camera travels across a finalized
Archify diagram and stops on one point per element.

1. Finish the diagram first with `mantar-code-diagram`. Never animate a
   diagram that has not been verified.
2. List the anchors: `~/.mantar-code/bin/archify story scan d.html --json`.
3. Draft the outline: `~/.mantar-code/bin/archify story draft d.html brief.json --json`
   writes it with every text field empty. Fill in `title`, `intro`, `outro`
   and each point's `text`. Each element gets a single plain sentence about
   what its code does, drawn from lines you actually read. Arrange the points into
   scenes that follow the flow. Run `cite` on these sentences (rule above).
4. Render:
   `~/.mantar-code/bin/archify story video d.html brief.json out.mp4 --fps 30 --repo-root <repo> --json`.
   Story checks the cited sources again and refuses to render a wrong path or
   line. Two other outputs exist: `story svg` (an animated SVG plus a still
   frame) and `story stage` (an interactive HTML player).
5. Check the file. Use `ffprobe` to confirm the duration and a 1920×1080
   frame size. Pull three frames, at the start, the middle and the end, with
   `ffmpeg -ss <t> -i out.mp4 -frames:v 1 f.png`, and look at each one. All
   text must be readable and nothing may be clipped.
6. Report the file path, the duration and what each scene covers.

Speed reference: on 12 Dec 2026, a sequence diagram with 4 participants took
24 s to render on a Mac and produced a 37.5 s 1080p H.264 file.

Tier 1 stays silent. If the user wants narration, music, a launch film or a
public showcase, build and verify the diagram and the brief here, then move
to Tier 2 (or hand off to `mantar-taste` media mode if it is installed). If
neither fits, hand over the silent overview and tell the user that narration
is beyond this tier.

## Tier 2: narrated 1-minute explainer

Use this when someone wants an animated explainer built from a topic, an
article, a codebase or a URL. The engine is Peter Yang's video-explainer,
installed and pinned by Mantar setup (commit
be2f729161585be2482f6a5699e8cfb47da3daeb). Every script command runs from
that copy:

```bash
E=~/.mantar-code/engines/video-explainer/skills/video-explainer
S=$E/scripts          # run every engine script as $S/py $S/<script>.py
P=<project folder>
```

What you get: one `renders/<slug>-vN.mp4` at 1920x1080 (`16:9`) and 30 fps,
and next to it the `script.md`, `media/` and `graphics/` files that made it.
Use `9:16` or `1:1` only when the user asks for one. Add `--share` to
`render.py` only when the user wants an extra small 720p copy in
`renders/share/`.

Division of work: you write the script, the narration and the scene code. The
engine scripts fetch media, synthesize the voice, align words to audio,
compile HyperFrames, render the MP4, run QA (10 checks) and host the review
page. Every command, the full `script.md` syntax, the engine APIs and the
`style.json` keys are in
[references/explainer-pipeline.md](references/explainer-pipeline.md).

**First use.** Run `$S/setup.sh`, or `$S/setup.sh --voice` when the video has
spoken narration. When a tool is absent, name each missing one and get a yes before
installing anything. An optional `GEMINI_API_KEY=...` goes in
`~/.config/video-explainer/.env`; never ask the user to paste it into chat.

### Step 1. Choose a visual mode

The mode is the `Mode:` line in `script.md`; `motion` is the default.

1. **Motion** (`Mode: motion`, default): 2D type and shapes in motion that
   fill the frame, SVG routes and charts drawn live, cards or devices in CSS
   3D, and newspaper-style clippings, all built on `ExplainerStage`. The
   quickest mode and the least costly.
2. **Illustrated** (`Mode: illustrated`): animation that looks painted for a
   children's book: gouache and pastel textures on grainy paper, outlines that
   boil at 10 fps, and characters whose mouths follow the words. Built on
   `StoryBrush` and `IllustratedStage`. Expect roughly 6x the token spend of
   Motion.
3. **3D** (`Mode: 3d`): a Three.js camera flies through one unbroken shot,
   lit like a studio product shoot, with bloom, labels turned toward the lens
   and Blender meshes if you want them. Built on `Studio3D`. Expect roughly
   7x the token spend of Motion.

When the request already names a mode, or says to use defaults, begin at
once with `Mode: motion` and captions on. Otherwise present the three modes
as a numbered list with their token costs, ask if captions should be burned
in (the default is yes), and hold off building until you hear back.

### Step 2. Research, gather media, write `script.md`

Create a single project folder whose name is a brief slug, with `graphics/`,
`media/` and `captures/`. Put it where the user says; if they don't say, use
`projects_dir` from `style.json`; failing that, the current folder.

Confirm each claim, figure, quote and step in the user's own files or in a
primary source (for code, the `cite` rule above). When real material makes
the story concrete, fetch photos, product shots, clips or page captures with
`media.py image`, `media.py clip` or `capture.py`. Open each downloaded image
and drop any that is broken or off-topic before it reaches the render. Then
write `script.md`:

- **Length: 60 to 75 seconds, never past 2 minutes.** A voiced script runs
  `135 to 185` spoken words over `5 to 8` scenes; a `Voice: none` script uses
  `8 to 12` beats. For `Audience: eli5`, aim for `45 to 60s` and `100 to 150`
  words. Hard limit: `120s`, about `260` words. For a different requested
  length, plan on roughly 2.5 spoken words for each second and put
  `Max duration: <seconds>` in the headers. Cut side topics instead of speeding up the voice.
- **Audience defaults to `general`: a smart person who is not an engineer.**
  Speak plainly, give concrete mental models, and explain with cause and
  effect from daily life. Neither the voice nor the screen shows raw file
  paths, internal names of variables or functions, error codes, CLI flags, or
  acronyms left unexplained. Move to
  `eli5` (physical metaphors, no jargon at all) or `technical` (architecture
  names, protocols, tradeoffs) only when the user asks.
- **Hook within 3 seconds, then follow one example all the way.** Open on a
  concrete question, tension or number that still lands on mute. Pick one
  specific request, dollar, star or user and carry it through each step,
  then close on the answer to the opening question.
- **Spoken copy is clean.** No warm-up openers, no "not X but Y" contrasts, no
  colon reveals, no hype adjectives. Short sentences, active verbs.
- **Headers to set:** `Mode: motion | illustrated | 3d`, `Audience: general`,
  `Voice: kokoro:af_heart` (or `gemini:Kore`, an audio file, or `none`),
  `Music: synth:cosmic` (or `synth:warm`, `synth:minimal`, a file path, or
  `none`), `Sound effects: on` with word-anchored cues under `## Sound` (for
  example `- @s05:iron: rumble 0.8`), `Captions: auto` (or `off` if the user
  turned captions off), and `Style: default | paper | blueprint`.

Go straight from `script.md` to narration, graphics, QA and the review page.
Pause for the user only if they want to sign off on the script before you
continue, or if a paid Gemini API call is wanted and no key is configured.

### Step 3. Narrate and align

Run `$S/py $S/narrate.py "$P"`. It synthesizes audio per scene and caches it, trims dead
air, aligns every word with Parakeet, writes the `start` and `end` times back
into `script.md`, and writes `work/transcript.md`. Read `work/transcript.md`
before you write any graphics code, so each animation and sound cue lands on
an exact spoken word through `stage.cue("s03", "keyword", 1.2)`.

### Step 4. Build the graphics

Point consecutive rows of `## Scenes` at the same `graphics/world.html`, so
`build.py` mounts one continuous composition. It injects `stage.css`,
`stage.js` and `explainer-data.js` for you, plus `illustrated.js` in
Illustrated mode, or `three.min.js` and `studio3d.js` in 3D mode.

Build all the graphics in one agent; the engines are made for that. APIs and
a starter composition for each mode are in
[references/explainer-pipeline.md](references/explainer-pipeline.md).

- **Use the engines.** Build on `ExplainerStage`, `StoryBrush` /
  `IllustratedStage`, `Studio3D` and `blender_export.py`. Don't write your own
  noise, shaders or mesh packers.
- **A moving film, never slides.** A single hero visual takes up 60 to 85% of
  the frame, and something about it changes in plain sight every 2 to 3
  seconds: the camera plunges in, sweeps across or traces a path as it
  draws, and shapes transform rather than being swapped out. Red flag: a
  plain backdrop carrying only cards or words, with nothing big in motion,
  comes across as a slide deck. Keep the built-in single-beat visuals (`card:`, `flow:`, `number:`
  and the others) for one-off moments.
- **Readable labels.** Callouts run 1 to 4 words, labels are `28px+`, hero
  numbers `88px to 160px`, all at WCAG AA contrast, and everything sits above
  the caption band (`y < 860` on `16:9`, `y < 1400` on `9:16`).
- **Spend tokens where viewers see them (Illustrated and 3D).** Stay in a
  single setting and let the camera travel across it; don't build a fresh
  world per scene. In Illustrated, each prop and character is baked a single
  time and then reused wherever it appears. In 3D, generate meshes in code,
  and reach for Blender only if sculpted or shattered shapes are plainly
  worth it.
- **Every frame must be the same on every seek.** Drive updates from
  `stage.onTick` / `stage.onDraw` and close with `.finalize()`. Load 3D assets
  synchronously. Never use `Math.random()`, and never put CSS `transform`
  rules on elements GSAP animates. Add `data-layout-allow-overflow` to any
  full-bleed `<canvas>` or art placed off screen.

### Step 5. Preview, draft, QA, review, final

1. **Cheap pre-flight.** `$S/py $S/render.py "$P" --preview` takes about 3s. Start with
   the single tiled `work/preview/contact.jpg`; it shows framing problems,
   weak contrast and blown-out white frames at a glance. Open single `work/preview/frame-*.png` files only to
   diagnose one particular beat.
2. **Draft and QA.** Run `$S/py $S/render.py "$P" --draft`, then `$S/py $S/qa.py "$P"`. All 10
   checks must pass (`10/10`); fix any that fail. Look at
   `work/qa/contact.jpg` and `work/qa/opening.jpg`, and open
   `work/qa/cuts/*.jpg` only around a transition you suspect.
3. **Fresh eyes before the user sees anything.** `qa.py` measures motion; it
   can't tell whether the video feels like slides. Hand `work/qa/contact.jpg`
   and `work/qa/opening.jpg` to a fresh subagent, telling it nothing but the
   mode and the hook line. In a tool with no subagents, judge them yourself.
   It answers three questions. Is there a frame that looks like a slide,
   that is, words or cards on a plain backdrop with nothing big moving? Is
   the opening 15 seconds built on a bold visual that shifts every 2 to 3
   seconds? Does any artwork look like stock clip art? Each yes gets fixed;
   then render the draft again and ask again.
4. **Browser review loop.** Start `$S/py $S/review.py "$P"` in a background shell and
   give the user its URL, then run `$S/py $S/review.py --poll "$P/work"` in the
   foreground. Apply each round of notes. Re-run `$S/py $S/narrate.py "$P"` only if spoken
   words changed. Render `--draft`, refresh the page with
   `$S/py $S/review.py "$P" --no-open`, acknowledge with
   `$S/py $S/review.py --ack "$P/work" BATCH_ID`, and poll again. Repeat until the
   user approves.
5. **Final.** Run `$S/py $S/render.py "$P"` and `$S/py $S/qa.py "$P"`, then answer every check
   in [references/eval.md](references/eval.md). Have the user listen for the
   pace of the voice and how loud the music sits under it. Report the final `.mp4` path, its duration
   and its loudness. Offer to save any custom theme or caption tweaks to
   `~/.config/video-explainer/style.json`.

## Tier 3: technical explainer in the 3Blue1Brown style

Use the `mantar-code-explain` skill; it owns that pipeline. The `cite` rule above still applies to any claim
about code.

## Save tokens

Send wide reads (every file in a flow, all callers of a function) to the
`mantar-code-reader` worker and ask for `path:line` facts back, not file
dumps. Write the narration and claims from those facts in the main session.
Ask `mantar-code-advisor` at most twice: once on the script and tier plan,
once on the final cut before delivery. In Tier 2, look at contact sheets
before single frames; that is the cheap view by design.

## Working in other tools

This skill runs in any tool that reads Agent Skills (Claude Code, Codex,
Cursor, Copilot, Gemini CLI). Every step is a shell command or a file you
write. Where a step says "subagent" or "worker" and your tool has none, do
that step yourself in a fresh pass and say so. Where a step says to run
something in a background shell and your tool can't, run `$S/py $S/review.py "$P"`
in a separate terminal and keep polling from this one.

---

Inspired by the work of Peter Yang (video-explainer) and tt-a1i (Archify), MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
