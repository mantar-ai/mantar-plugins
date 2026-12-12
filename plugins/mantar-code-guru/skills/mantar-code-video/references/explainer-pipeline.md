# Tier 2 pipeline reference

Everything here belongs to Tier 2 of `mantar-code-video`. The engine is the
copy Mantar setup installed and pinned at commit
be2f729161585be2482f6a5699e8cfb47da3daeb. Read its scripts if you need to,
but always run them from this path.

## Setup and paths

Point `S` at the engine's `scripts` folder and `P` at the project folder
before you run anything. Python scripts always go through `$S/py`, which
keeps its own isolated venv at `~/.cache/video-explainer/venv`. HyperFrames
runs through `npx`, pinned to version `0.9.79`.

```bash
E=~/.mantar-code/engines/video-explainer/skills/video-explainer
S=$E/scripts
P=~/Videos/explainers/how-a-login-works
mkdir -p "$P/graphics" "$P/media" "$P/captures"
```

## Commands, in pipeline order

```bash
# First run: checks tools, installs headless Chrome (~390 MB), caches Three.js for 3D mode
$S/setup.sh

# Spoken narration also needs local Kokoro TTS and Parakeet word alignment (~980 MB more)
$S/setup.sh --voice

# 1. Optional media and page captures (logged in work/media-sources.json)
$S/py $S/media.py image "wikimedia:Ada Lovelace" "$P/media/lovelace.jpg"
$S/py $S/media.py image "https://example.com/chart.png" "$P/media/chart.png" --credit "Example Lab"
$S/py $S/media.py clip "https://example.com/walkthrough.mp4" "$P/media/walkthrough.mp4" --start 2 --duration 6 --credit "Walkthrough"
$S/py $S/capture.py "https://example.com/docs" "$P/captures/docs.png"

# 2. Optional Lyria music bed (needs GEMINI_API_KEY in the environment or ~/.config/video-explainer/.env)
$S/py $S/generate.py music "$P/music.mp3" --prompt "soft synth pulse, light marimba, 104 bpm" --seconds 75

# 3. Narrate and align: writes work/narration.wav, work/words.json, work/transcript.md and syncs script.md
$S/py $S/narrate.py "$P"

# 4. Pre-flight contact sheet (~3s), draft, QA, browser review
$S/py $S/render.py "$P" --preview        # work/preview/contact.jpg and frame-*.png
$S/py $S/render.py "$P" --draft
$S/py $S/qa.py "$P"                      # writes work/qa/report.md
$S/py $S/review.py "$P"                  # leave running in the background; later drafts use --no-open
$S/py $S/review.py --poll "$P/work"      # foreground, while the user reviews
$S/py $S/review.py --ack "$P/work" BATCH_ID

# 5. Final 1080p render and QA (add --share only if a 720p copy in renders/share/ is wanted)
$S/py $S/render.py "$P"
$S/py $S/qa.py "$P"
```

### What the media and build steps do

- `media.py image` takes a direct URL, a `wikimedia:<query>` Commons file
  (it records the artist and license as credit) or a local image, and writes
  a `.jpg`, or a `.png` with alpha, no larger than 1920px.
- `media.py clip` takes a local file, a URL, a `wikimedia:<query>` clip or a
  `yt-dlp` source, trims it, and writes a seek-safe 30 fps H.264 MP4
  (`-crf 19 -g 15 yuv420p`). Output is silent (`-an`) unless you pass
  `--keep-audio`.
- `build.py` copies `$P/media/` and `$P/captures/` into `hf/assets/media/`,
  so both `assets/media/<file>` and `../assets/media/<file>` resolve.

### The 10 QA checks

`qa.py` must pass `10/10`. It writes the results to `work/qa/report.md`.

1. Dimensions: the frame size matches the `Aspect` setting.
2. Frame rate: exactly 30 fps.
3. Audio: an audio stream is present.
4. A/V sync: sound and picture line up.
5. `duration_cap`: length is at most `Max duration + 2.0s`.
6. Loudness: between `-15 and -13 LUFS`.
7. Peak: at most `-1.0 dBFS`.
8. Black frames: no black gaps anywhere.
9. `motion_liveliness` on the upper canvas: the longest frozen stretch is
   under `4.0s`, and on clips of `8s` or longer at least `65%` of intervals
   are active.
10. `hyperframes check`, covering lint, runtime, layout, caption-zone and
    WCAG contrast.

## `script.md` format

The file opens with a `# script.md: <slug>` title line, then one setting per
line, then the sections.

```markdown
# script.md: how-a-login-works

Mode: motion
Aspect: 16:9
Audience: general
Style: blueprint
Voice: kokoro:af_heart
Voice speed: 1.0
Captions: auto
Music: synth:warm
Music level: -19
Sound effects: on

## Narration
- s01: Type your password at the airport and it crosses a dozen machines before it lands.
- s02: A login page locks it in three moves before it ever leaves your phone.

## Scenes
| id | start | end | visual | note |
|---|---|---|---|---|
| s01 | auto | auto | graphic: graphics/world.html | password hops router to router |
| s02 | auto | auto | graphic: graphics/world.html | whip-pan to the three moves |

## Sound
- @s01+0.20: zoom 0.7
- @s02:locks: whoosh 0.8 pan=0.3

## Caption fixes
- log in -> log-in

## Emphasis
- three moves
```

- `## Narration`: one line per scene, `- sNN: spoken text`.
- `## Scenes`: a table with the columns `id`, `start`, `end`, `visual` and
  `note`. `start` and `end` can be `auto`.
- `## Sound`: cues such as `- @s01+0.20: zoom 0.7`.
- `## Caption fixes`: a wrong spelling, an arrow, the fix (`Wi Fi -> Wi-Fi`).
- `## Emphasis`: phrases the captions should highlight.

### Settings

- `Mode`: `motion` (default; also `2d`, `kinetic`), `illustrated` (also
  `storybook`, `hand-drawn`) or `3d` (also `3d motion`, `3d studio`).
- `Aspect`: `16:9` (`1920x1080`, default), `9:16` (`1080x1920`) or `1:1`
  (`1080x1080`).
- `Audience`: `general` (default; also `smart adult`), `eli5`, or
  `technical` (also `engineer`).
- `Max duration`: in seconds, default `120`.
- `Style`: `default`, `paper`, `blueprint`, or a path to a `.json` file.
- `Voice`: `kokoro[:voice_id]` (`af_heart`, `af_nova`, `am_adam`,
  `bf_emma`, `bm_george` and others); `gemini[:VoiceName]` (`Kore`, `Puck`,
  `Charon`), with optional `Voice style:` and `Voice model:` lines; a path
  to an audio file; or `none`.
- `Captions`: `auto` (on when voiced, off when `Voice: none`), `on` or `off`.
- `Music`: `synth[:cosmic|warm|minimal]`, an audio path, or `none`.
  `Music level` defaults to `-19` when voiced and `-14` LUFS when unvoiced.
  `Music lift` takes `start-end` ranges (`+9 dB`).
- `Sound effects`: `on`, `subtle`, `studio` or `off`. A line under
  `## Sound` reads `- <anchor>: <kind> [intensity] [duration_s] [pan=-1..1]`.
  The anchor is a time (`12.40`), a scene offset (`@s02+0.40`) or a word in a
  scene with an optional offset (`@s05:iron[-0.50]`). The kind is one of
  `whoosh`, `zoom`, `impact`, `boom`, `sub_drop`, `riser`, `rumble`, `chime`,
  `shimmer`, `pop`, `tick`, `pulse`, `tap` or `air`.
- `Transition`: `motion` (default; consecutive rows on the same `graphic:`
  file join into one span) or `cut`.

## Built-in single-beat visuals

Fields are separated by `;`. Inside a table cell, write ` / ` where you
would otherwise need `|`.

- `title: Headline ; Subtitle [; Kicker]`
- `card: Title ; row 1 ; row 2`. Repeat the same title with the earlier rows
  and only the new rows animate in.
- `flow: Step 1 -> *Active Step 2* -> Step 3 [; Heading]`
- `compare: Left :: item 1, item 2 ; Right :: item 1, item 2 [; Heading]`
- `number: 99.98% ; Label [; Subtext]`
- `code: login.ts ; const hash = digest(pw); ; *return verify(hash, saved);*`
  (put spaces around each ` ; `)
- `image: media/photo.jpg [; Caption ; Source credit]`
- `clip: media/demo.mp4 [; Caption ; Source credit]`
- `quote: Quote text ; Author [; Role or Source ; media/avatar.jpg]`
- `page: captures/docs.png [TOP>TOP]`
- `receipt: captures/post.png [mark X,Y,W,H]...` (the mark can repeat)
- `graphic: graphics/world.html`

## Mode 1: Motion (`ExplainerStage` and `stage.css`)

Injected into every `graphics/*.html` for you: `stage.css`, `gsap@3.14.2`,
`explainer-data.js` (`window.__EXPLAINER_DATA__`) and `stage.js`
(`window.ExplainerStage`).

**CSS kit in `stage.css`:**

- `.st-stage` with the `paper` or `blueprint` variant.
- Camera and backdrop layers: `.st-backdrop`, `.st-parallax`,
  `.st-cam-shake`, `.st-cam-pivot`, `.st-cam`.
- `.st-badge` colors: `gold`, `cyan`, `crimson`, `violet`, `green`, `paper`,
  `ink`.
- `.st-kinetic` sizes: `sm`, `lg`, `xl`.
- Press and media pieces: `.st-clipping` (with `.st-clipping-mast`,
  `.st-clipping-head`, `.st-clipping-sub`), `.st-highlight`, `.st-stamp`,
  `.st-media-card`, `.st-quote-card`, `.st-3d-rig`, `.st-3d-layer`,
  `.st-phone-shell`.

**Stage API in `stage.js`:**

- Setup: `ExplainerStage.create(compId, { duration, drift })` and
  `stage.setDrift(cfg)`. `stage.mountBackdrop("#backdrop", { preset: "cosmos" | "paper" | "blueprint", onDraw: (ctx, t, camPose) => ... })`;
  `onDraw` paints extra layers on top of the preset.
- World coordinates: `(0, 0)` inside `#cam` is the horizontal center of the
  frame, 46% of the way down. Place art with negative and positive
  `left`/`top` values around that origin, as the starter below does.
- Camera: `camInit({ x, y, scale, rot })`, `camTo(t, { x, y, scale, rot, dur, ease })`,
  `whipTo(t, cfg)`, `zoomThrough(t, { x, y, peakScale, dur, toX, toY, toScale })`,
  `shake(t, dur, amp)`.
- Choreography: `drawStroke(sel, t, dur, ease)`, `highlightSweep(sel, t, dur)`,
  `stampSlam(sel, t, cfg)`, `kineticPunch(sel, t, cfg)`,
  `kenBurns(sel, t0, t1, cfg)`, `popIn(sel, t, cfg)`, `fadeOut(sel, t, dur)`,
  `implode(sel, t, cfg)`, `counter(sel, from, to, t, dur, fmt)`.
- Timing and SVG: `scene("s02")`, `cue("s02", "phrase", 0.4)`,
  `scallopPath(...)`, `coronaFlares(...)`, `onTick((t, camPose) => ...)`,
  `finalize()`.

Motion starter. The lessons: art sits around the world origin with negative
and positive offsets; every animation time comes from a `cue` or `scene`
value, never a guessed number; the stamp lands on a cue at 2.1 with `rot: -7`;
the camera whips to the start of scene `s02` at `x: 860, scale: 1.12`; the
script ends with `finalize()`.

```html
<template id="login-tpl">
  <div data-composition-id="login-comp" data-width="1920" data-height="1080" data-duration="24.00">
    <div class="st-stage paper">
      <canvas id="bg" class="st-backdrop" data-layout-allow-overflow></canvas>
      <div id="cam-shake" class="st-cam-shake"><div id="cam-pivot" class="st-cam-pivot"><div id="cam" class="st-cam">
        <!-- path from the phone (left) to the server (right), drawn live -->
        <svg width="2400" height="1400" viewBox="-1200 -700 2400 1400" style="overflow:visible" data-layout-allow-overflow>
          <path id="hop-path" d="M -680 120 Q -120 -360 520 -80" fill="none" stroke="#0f766e" stroke-width="6" />
        </svg>
        <div id="news1" class="st-clipping" style="left:-640px;top:-280px;width:580px">
          <div class="st-clipping-mast">Security Desk</div>
          <h3 class="st-clipping-head">Passwords Seen on <span id="hl-wifi" class="st-highlight">Open Wi-Fi</span></h3>
          <img id="news-img" src="../assets/media/cafe.jpg" alt="" style="height:240px;margin-top:12px">
        </div>
        <div id="seal" class="st-stamp" style="left:-140px;top:-330px">LOCKED</div>
        <div id="big-num" class="st-kinetic crimson" style="left:820px;top:-140px">12 hops</div>
      </div></div></div>
    </div>
    <script>
      const stage = ExplainerStage.create("login-comp");
      stage.camInit({ x: 0, y: 0, scale: 1 }).mountBackdrop("#bg", { preset: "paper" });
      stage.drawStroke("#hop-path", 0.15, 1.1).popIn("#news1", 0.35, { fromScale: 0.92, y: 24 });
      stage.kenBurns("#news-img", 0.35, 10.0).highlightSweep("#hl-wifi", stage.cue("s01", "airport", 1.2), 0.5);
      stage.stampSlam("#seal", stage.cue("s01", "lands", 2.1), { rot: -7 });
      stage.whipTo(stage.scene("s02").start, { x: 860, scale: 1.12 });
      stage.kineticPunch("#big-num", stage.cue("s02", "three", 0.4));
      stage.finalize();
    </script>
  </div>
</template>
```

## Mode 2: Illustrated (`StoryBrush` and `IllustratedStage` in `illustrated.js`)

Injected when `Mode: illustrated` is set, or when `IllustratedStage` or
`StoryBrush` appears in a `graphics/*.html` file. Bake textured sprites once
at startup (`bake` / `bakeBoil`) and composite them inside `onDraw`; that
keeps 30 fps renders fast and cheap in tokens.

**`StoryBrush`:**

- `bake(key, w, h, (ctx, w, h, seed) => ..., seed)`, and
  `bakeBoil(key, 3, w, h, (ctx, w, h, frameIdx, seed) => ..., seed)` paired
  with `pickBoil(framesArr, t, 10, phaseSeed)` for the line boil.
- `paperGrain(ctx, w, h, baseHex, toothAlpha, seed)`: `#FCFBF7` is warm
  cotton rag, `#0D162B` is night indigo.
- `gouacheFill(ctx, pts, color, { wobble, tooth, poolColor, seed })`.
- `fillPastel(ctx, pts, color, { angle, density, tooth, wobble, seed })` and
  `fillStriped(ctx, pts, [colA, colB], { stripeHeight, stripeAngle, tooth, seed })`.
- Strokes: `crayonStroke(ctx, pts, color, width, roughness, seed)`,
  `drawBlush(ctx, cx, cy, rx, ry, color, density, seed)`,
  `drawDryRibbon(ctx, p0, p1, p2, p3, wStart, wEnd, color, bristles, seed, { dryness })`,
  `drawHairLock(ctx, p0, p1, p2, p3, wStart, color, { highlightColor, flyaways, seed })`.
- Deterministic math: `mulberry32(seed)` (with `.gauss()` and
  `.range(lo, hi)`), `noise2`, `fbm2`, `noise01`.

**`IllustratedStage.mount(compId, "#canvas", opts)`:**

- `stage.onDraw(({ ctx, W, H, t, scene, speech, palette, brush, safeBottomY }) => ...)`
  then `stage.finalize()`.
- `speech` is computed from `words.json`: `{ speaking, word, viseme, openness, mouthWidth, progress }`.
  `stage.blinkAt(t, seed)` returns a periodic blink from `0..1`.
- `stage.withCamera(ctx, { x, y, scale, rot, drift, shake, t }, drawFn)`,
  `stage.pageWipe(ctx, progress, bgHex, seed)`, and
  `stage.drawLabel(ctx, text, x, y, { size, bg, fg, border, rot, alpha })`,
  which keeps labels above `SAFE_BOTTOM_Y`.

Illustrated starter. The lessons: the star is baked once with `bakeBoil` and
seed `42`, then reused every frame through `pickBoil`; the camera slowly
pushes in with scene progress; the label `20x MASSIVE STAR` sits near the top
of the frame, clear of the captions.

```html
<template id="star-tpl">
  <div data-composition-id="star-comp" data-width="1920" data-height="1080" data-duration="12.00">
    <canvas id="star-canvas" width="1920" height="1080" data-layout-allow-overflow style="position:absolute;inset:0;width:100%;height:100%"></canvas>
    <script>
      const Brush = StoryBrush;
      // bake the boiling disc once; 3 frames, reused for the whole film
      const starFrames = Brush.bakeBoil("star", 3, 520, 520, (g, w, h, f, seed) => {
        const ring = Array.from({ length: 24 }, (_, i) => {
          const angle = (i / 24) * Math.PI * 2;
          return [260 + Math.cos(angle) * 190, 260 + Math.sin(angle) * 190];
        });
        Brush.gouacheFill(g, ring, Brush.palette.sunGold, { wobble: 5, tooth: 0.4, seed });
        Brush.crayonStroke(g, ring.concat([ring[0]]), Brush.palette.charcoalInk, 5, 0.55, seed + 9);
      }, 42);
      const stage = IllustratedStage.mount("star-comp", "#star-canvas");
      stage.onDraw(({ ctx, W, H, t, scene }) => {
        Brush.paperGrain(ctx, W, H, scene.index === 0 ? Brush.palette.paperCream : Brush.palette.nightIndigo, 0.16, 7);
        stage.withCamera(ctx, { t, scale: 1 + 0.08 * scene.progress }, (g) => {
          g.drawImage(Brush.pickBoil(starFrames, t, 10), W * 0.5 - 260, H * 0.46 - 260);
        });
        stage.drawLabel(ctx, "20x MASSIVE STAR", W * 0.5, 130);
      }).finalize();
    </script>
  </div>
</template>
```

## Mode 3: 3D (`Studio3D` in `studio3d.js`, optional `blender_export.py`)

Injected when `Mode: 3d` is set, or when `Studio3D` or `THREE.` appears in a
`graphics/*.html` file: the cached `three.min.js` (`r149`) and `studio3d.js`.

**`Studio3D.create(compId, "#webgl", opts)`:**

- Sets up `WebGLRenderer({ preserveDrawingBuffer: true, antialias: true })`,
  PMREM softbox reflections from a studio environment, lights, and a
  HalfFloat bloom plus ACES Filmic composer. Defaults in
  `studio.bloom.params`: `threshold = 1.05`, `bloomStrength = 0.42`,
  `exposure = 1.0`.
- Materials in `studio.materials`: `titaniumBrushed()`, `titaniumDark()`,
  `chromeMirror()`, `mattePlaque()`, `sapphireGlass()`, `vaultGold()`,
  `emeraldCore()`, `emissiveGlow(hex, intensity)`.
- Camera and lifecycle: `studio.setCameraPath([{ t, pos: [x,y,z], target: [x,y,z], fov, roll }, ...])`,
  `studio.onTick((t, studio) => ...)`, `studio.finalize()`.
- Several acts: `Studio3D.registerAct("act1", [t0, t1], (studio) => ({ group, update(t), getCameraPose(t) }))`
  blends camera poses between acts over `handoffWindow` (default `1.1s`).
- Readable callouts: `studio.makePlaque("3 MS SAVE", { width, bg, fg, border })`
  with `studio.faceCamera(mesh)` and `studio.clampAboveCaptions(mesh)` holds
  HUD plaques nearly square to the camera and clear of the caption zone.
- Synchronous meshes: `studio.loadAsset("heroMesh")` or
  `Studio3D.buildGeo(spec)` decodes base64 `Float32Array` / `Uint16Array` /
  `Uint32Array` specs from `window.STUDIO_ASSETS`. Load them with
  `<script src="../assets/media/studio_assets.js"></script>`.

**Optional headless Blender export (`$S/blender_export.py`).** Reach for it only
if `blender` is on the machine and the story gains from beveled hardware or
Voronoi fracture shards. Write a short generator that imports from `blender_export`
(`clear_scene`, `new_mesh_obj`, `add_rounded_rect_prism`, `apply_bevel`,
`fracture_solid`, `pack_object`, `write_studio_assets`) and run
`blender -b -P gen_meshes.py`; it writes `$P/media/studio_assets.js`. When
`blender` is missing, use procedural `THREE` geometry instead.

3D starter. The lessons: one procedural `TorusKnotGeometry` in
`titaniumBrushed`, a plaque set at `y = 2.25` that faces the camera and stays
above the captions every tick, and a camera path from `pos [0, 0.9, 6.8]` at
0 s to `pos [2.4, 1.4, 5.4]` at 12 s.

```html
<template id="knot-tpl">
  <div data-composition-id="knot-comp" data-width="1920" data-height="1080" data-duration="12.00">
    <canvas id="webgl" width="1920" height="1080" data-layout-allow-overflow style="position:absolute;inset:0;width:100%;height:100%"></canvas>
    <script>
      const studio = Studio3D.create("knot-comp", "#webgl");
      const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.35, 0.38, 160, 28), studio.materials.titaniumBrushed());
      const tag = studio.makePlaque("ONE TAKE", { width: 3.1 });
      tag.position.set(0, 2.25, 0);
      studio.scene.add(knot, tag);
      studio.setCameraPath([
        { t: 0, pos: [0, 0.9, 6.8], target: [0, 0.3, 0], fov: 42 },
        { t: 12, pos: [2.4, 1.4, 5.4], target: [0, 0.2, 0], fov: 40 }
      ]);
      studio.onTick((t) => {
        knot.rotation.set(t * 0.35, t * 0.55, 0);
        studio.faceCamera(tag);          // keep the label square to the lens
        studio.clampAboveCaptions(tag);  // and out of the caption band
      }).finalize();
    </script>
  </div>
</template>
```

## `style.json` and themes

Three presets ship: `default`, `paper` and `blueprint`. The engine looks for a
style in this order: `--style`, then `<project>/style.json`, then `Style:` in
`script.md`, then `~/.config/video-explainer/style.json`, then
`styles/default.json`.

Top-level keys: `projects_dir`, `caption_y`, `caption`, `theme`,
`sound_effects`. Example values:

```json
{
  "projects_dir": "~/Videos/explainers",
  "caption_y": {"16:9": 965, "9:16": 1480, "1:1": 960},
  "caption": {"font": "../fonts/InterVariable.woff2", "weight": 600, "size": 42, "color": "#FFFFFF",
              "box": "#0B0B0DD9", "border": "#FFFFFF22", "radius": 12, "pad": [24, 12],
              "uppercase": false, "max_words": 6, "max_chars": 38, "emphasis": "#3B82F6"},
  "theme": {"background": "#0B0B0D", "surface": "#15161B", "surface_2": "#1E2028",
            "border": "#FFFFFF1F", "text": "#F8FAFC", "muted": "#94A3B8",
            "accent": "#3B82F6", "accent_2": "#60A5FA", "good": "#10B981", "warn": "#F59E0B", "danger": "#EF4444"},
  "sound_effects": "subtle"
}
```

- `caption_y`: `965` for `16:9`, `1480` for `9:16`, `960` for `1:1`.
- `caption` keys: `font`, `weight`, `size`, `color`, `box`, `border`,
  `radius`, `pad`, `uppercase`, `max_words` (`6` here), `max_chars` (`38`
  here), `emphasis`.
- `theme` keys: `background`, `surface`, `surface_2`, `border`, `text`,
  `muted`, `accent`, `accent_2`, `good`, `warn`, `danger`.
- `sound_effects`: `subtle` in this example.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
