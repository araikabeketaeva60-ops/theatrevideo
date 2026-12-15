# theatrevideo

A [Remotion](https://www.remotion.dev) project for a vertical Instagram Reels theatre trailer.

| Setting        | Value            |
| -------------- | ---------------- |
| Composition ID | `TheatreTrailer` |
| Size           | 1080 × 1920      |
| Frame rate     | 30 fps           |
| Length         | 40 s (1200 frames) |
| Output         | H.264 MP4, yuv420p |

## Change the video from an iPhone

1. Open this repo on github.com in Safari (or in the GitHub app → *View code*).
2. Open **`src/config.ts`**, tap the ✏️ pencil, and change the text (title, quotes, dates, colours).
3. Tap **Commit changes**. The video renders again automatically.

## Download the rendered MP4

1. Open the **Actions** tab → **Render video** → the newest run (takes about 3–5 min).
2. At the bottom of the run page, under **Artifacts**, tap **TheatreTrailer-N**.
3. It downloads as a `.zip`. Open it in the **Files** app; tapping the zip extracts
   `TheatreTrailer.mp4`. Long-press the MP4 → **Share** → **Save Video** to put it in Photos.

To render without changing anything: **Actions → Render video → Run workflow**.

> Artifact downloads need you to be signed in to GitHub. Artifacts are kept for 30 days.

## Project layout

```
src/config.ts         ← text, colours, length (edit this)
src/TheatreTrailer.tsx  scene timeline
src/components.tsx      curtains, spotlight, animations
src/fonts.ts            loads fonts from public/fonts (no internet needed)
src/Root.tsx            registers the composition
public/                 images, music and fonts (use staticFile("name"))
.github/workflows/render-video.yml  cloud render
```

## Commands (on a computer or in a cloud session)

```bash
npm ci              # install
npm run studio      # live preview at http://localhost:3000
npm run typecheck   # TypeScript check
npm run render      # → out/TheatreTrailer.mp4
npm run still       # → out/preview.png (frame 60)
```

Fonts: Playfair Display and Montserrat, SIL Open Font License (`public/fonts/OFL-*.txt`).
