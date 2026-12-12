# Rung 4, `video`: the 3Blue1Brown-style explainer

Of all output formats, Andrej Karpathy is most bullish on fully custom
explainer videos made for any topic: ask for a 3b1b-style video on X, voiced
with an ElevenLabs key, or with a decent free voice that runs on your own
machine. This rung builds exactly that: a narrated explainer voiced by
ElevenLabs or by free local TTS (Kokoro, Piper), animated with Manim.

The pipeline runs in this order:

1. `narration.json` (the script)
2. `tts.py` (the voice, with exact clip lengths)
3. `scene.py` (the Manim animation, kept in sync through `narrate.py`)
4. `render.py` (MP4, SRT captions and stills)
5. You look at the stills, fix what is wrong, and make the final render.

The scripts live in the engine folder that Mantar's setup installs and pins:
`~/.mantar-code/engines/explain-skill/skills/explain/` (commit
8bbc1afa96c3f687ff8dbf57369175405621ebdc). Every command below uses full
paths, so you can run it from any folder.

`$PY` is the Python in the video venv. `doctor.py` prints where it is:

- Windows: `%USERPROFILE%\.cache\explain-skill\venv\Scripts\python.exe`
- macOS and Linux: `~/.cache/explain-skill/venv/bin/python`

## 0. Toolchain

```bash
python3 ~/.mantar-code/engines/explain-skill/skills/explain/scripts/doctor.py   # exit code 2: the video venv is missing or broken
```

If the venv is missing, first warn the user that setup downloads about 400 MB, then run:

```bash
python3 ~/.mantar-code/engines/explain-skill/skills/explain/scripts/setup.py   # installs uv first when it is missing
```

On a machine with no system Python, use
`uv run --no-project --python 3.12 ~/.mantar-code/engines/explain-skill/skills/explain/scripts/setup.py`.

`tts.py --engine auto` picks the voice engine like this:

| Engine | When it is picked | Cost and quality |
| --- | --- | --- |
| `elevenlabs` | `ELEVENLABS_API_KEY` is set | Paid; the best voice; any language |
| `kokoro` | No key, and the language is en, es, fr, it, pt, hi, ja or zh | Free, runs on the local CPU, very good English |
| `piper` | No key, and the language is ru, uk, de or pl (or any `--voice`) | Free, runs on the local CPU, clear but flatter |

The ElevenLabs key is optional. Read it from the environment and nowhere
else: never print it, log it or write it to a file.

## 1. Plan the story first, code later

Slides with a voice over them are not a 3b1b video. The real thing is one visual idea that changes shape on screen while the voice explains why. Write
yourself a short plan:

1. **The question.** A single sentence the viewer wants answered. Open the video on it.
2. **The one picture.** Pick the visual that contains the answer: bars that
   reshape, a vector that turns, a grid that bends, a tree that grows. Most
   of the video is this picture changing.
3. **Concrete first, abstract second.** Begin with one specific example and
   real numbers. Generalize only after that.
4. **Beats.** 4-10 segments. Each is 1-3 sentences long and makes one
   visual change. A usual arc: hook, concrete example, the mechanism one
   step at a time, the surprising result, recap.
5. **Length.** Aim for 45-120 seconds unless the user asks for a longer video. Speech runs at
   about 150 words per minute.

## 2. Write `narration.json`

```json
{
  "title": "Binary search",
  "lang": "en",
  "voice": {"kokoro": "am_michael", "elevenlabs": "JBFqnCBsd6RMkjVDRZzb"},
  "segments": [
    {"id": "hook", "text": "You can find one name in a million in twenty steps.", "pause": 0.5},
    {"id": "split", "text": "Open the list in the middle. Throw away the half that cannot hold the name."}
  ]
}
```

The file holds a `title`, a `lang`, a `voice` (one name, or a map from
engine to voice), and `segments`, each with an `id`, its `text` and an
optional `pause`.

- **Narration is STE-80**: short active sentences, each with one idea, and one term for each concept. That style also sounds best through a
  TTS engine.
- **Spell numbers and symbols the way people say them**: "two point five",
  "T equals zero point three", "x squared". TTS engines stumble on "2.5x"
  and "e^x".
- **`pause`** is the silence after a clip, in seconds (default 0.3). Before a new idea, give it 0.5-1.0.
- **`voice`** is a single name or a map per engine. Good choices: Kokoro
  `af_heart` (the default), `am_michael`, `bm_george`; Piper
  `ru_RU-dmitri-medium` (the default for Russian) and `ru_RU-irina-medium`.
- **`lang`** is the language of the narration. For Russian, set
  `"lang": "ru"` (Piper, or ElevenLabs when a key is set).

Next, build the audio:

```bash
"$PY" ~/.mantar-code/engines/explain-skill/skills/explain/scripts/tts.py explainers/<slug>/narration.json
```

It prints each clip's length and words per minute. Change a line and run it
again: only the changed clips are made again, the rest come from the cache.

## 3. Write `scene.py`

Start from the engine's example,
`~/.mantar-code/engines/explain-skill/skills/explain/assets/video/example/scene.py`.

**Keeping sync.** Put each beat inside `with say("<id>") as seg:`. When the
block ends, the scene waits until that clip has finished. The animations in
a block must take less time than `seg.duration`; `seg.left()` gives you the
time that remains, to fill the end of the clip.

```python
from manim import *
from narrate import Narration

class Explainer(Scene):
    def construct(self):
        self.camera.background_color = "#0f1115"
        say = Narration(self)
        heading = Text("Binary search", font_size=40).to_edge(UP, buff=0.45)
        cells = VGroup(*[Square(0.6) for _ in range(16)]).arrange(RIGHT, buff=0.05)
        with say("hook") as seg:
            self.play(Write(heading), run_time=1.2)
            self.play(Create(cells), run_time=seg.left())  # use up the rest of the clip
```

**The 3b1b visual language.**

- **Colors.** A dark background (`#0f1115`), white text and one accent family. The main object is `BLUE`, "look here" is `YELLOW`, and `RED` or `GREEN`
  appear only to mean bad or good. A concept keeps its color for the whole
  video.
- **Transform, never cut.** Use `ReplacementTransform`,
  `TransformMatchingShapes`, `ValueTracker` with `always_redraw`, and
  `.animate`. The viewer should always see where a new thing came from.
- **Real math.** Work out positions with numpy from the actual formula.
  Never fake a curve.
- **Keep the screen nearly free of text.** Words belong to the voice. On
  screen go a title, some labels and at most one formula.
- **Lead the eye.** When the narration names a thing, mark it at that
  moment with `Indicate`, `Circumscribe`, `Flash` or a color change.
- **Room to breathe.** Show one idea at a time. `FadeOut` the old
  picture before a new topic starts.
- **Speed.** Each animation takes 0.6-2 s. Animate groups with
  `LaggedStart`. Skip spinning and bouncing effects.
- **Your own style.** Do not use another creator's characters or
  mascots (so no "pi creatures"). Borrow the style, do not copy the art.

**Layout.** The frame is 14.2 × 8 units with the origin at its center
(x from -7.1 to 7.1, y from -4 to 4).

- Keep content within x ±6.5 and y ±3.6. Place the title with
  `to_edge(UP, buff=0.45)`.
- Position things with `.next_to()`, `.arrange()`, `.to_edge()` and
  `VGroup`, not with numbers guessed by eye alone.
- Text `font_size` stays between 24 and 48. A 40-character line at size 40
  is roughly 10 units wide.

**No LaTeX unless you know it is there.** `MathTex`, `Tex`, `DecimalNumber`,
`Integer`, and the number labels on `NumberLine` and `Axes` all need a LaTeX
install. When `doctor.py` reports "LaTeX: no", use `Text` and `MarkupText`
(`e<sup>x</sup>`, `x<sub>i</sub>`), show live numbers with
`always_redraw(lambda: Text(f"{v:.2f}"))`, and position the axis labels by hand.

## 4. Render, look, fix

```bash
"$PY" ~/.mantar-code/engines/explain-skill/skills/explain/scripts/render.py explainers/<slug>/scene.py --quality l   # draft: 480p15, quick
```

The draft writes `<slug>-draft.mp4`, `<slug>-draft.srt` and 6 stills in
`stills/`. **Open every still** (read each PNG with your image tool; if your
agent cannot view images, say so) before you decide anything looks right.
Check:

- [ ] No text overlaps another object, and nothing runs off the frame.
- [ ] Every frame shows something; there are no empty black frames.
- [ ] The highlighted object is the one the narration names at that moment.
- [ ] The render output says `audio: yes` and shows no "used N of M
      segments" warning.

After the fixes, render another draft, and only then the final:

```bash
"$PY" ~/.mantar-code/engines/explain-skill/skills/explain/scripts/render.py explainers/<slug>/scene.py --quality h --open   # 1080p60
```

Tell the user four things: the MP4 path, how long it runs, which voice
engine spoke it, and the SRT path (ready to upload as captions).

## Errors you will hit

| What you see | What to do |
| --- | --- |
| `FileNotFoundError: latex` | You used `MathTex`, `Tex` or `DecimalNumber`. Change to `Text` or `MarkupText`. |
| `manifest.json not found` | Run `tts.py` first, or move the scene into the folder that holds `audio/`. |
| `No module named narrate` | Render through `render.py`, not `manim` directly; `render.py` sets `PYTHONPATH`. |
| The voice starts late, or there are gaps between clips | The animations in a block run longer than its clip. Cut their `run_time`. |
| Old shapes linger behind new ones ("ghosts") | `ReplacementTransform(a, group[0])` puts `group[0]` itself into the scene. Remove each part (`self.remove(group[0], group[1])`) rather than the group. |
| Labels touch the edge of the frame | Keep content within x ±6.5. Measure with `mob.get_left()[0]` and `mob.width`. |
| ElevenLabs HTTP 401, 402 or 429 | The key is wrong, the quota is used up, or you hit a rate limit. Run again with `--engine kokoro`. |
| On Linux, `pycairo` or `manimpango` fails to build | Install `libcairo2-dev libpango1.0-dev pkg-config python3-dev`. |

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
