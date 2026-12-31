# For You, 2027

A responsive React + TypeScript New Year experience with a Three.js lantern scene, local-only wishes, an IST countdown, and optional personal moments.

## Run locally

```powershell
npm.cmd install
npm.cmd run dev
```

Preview both clock paths during development:

- `http://localhost:5173/For-the-special-one/?preview=before` shows a ten-minute simulated countdown.
- `http://localhost:5173/For-the-special-one/?preview=after` shows the post-New-Year scene.

The preview parameter is disabled in production. The real target is January 1, 2027 at midnight in Asia/Kolkata.

## Personalize

Edit `src/config/personalization.ts` to change the displayed name, intro, letter, compliments, target timezone, and target instant (`2026-12-31T18:30:00.000Z` is midnight IST). Gallery photos are stored in `public/memories/` and listed in `galleryImages`; the five supplied images are already included. The supplied surprise video is in `public/video/new-year-surprise.mp4`, and its caption is configurable as `videoCaption`. It opens and starts muted when the lantern's ascent finishes; the viewer can turn sound on. Wishes stay in this browser's local storage and are not sent to a service.

No audio asset is included. The sound button starts a quiet synthesized ambient tone only after interaction; it can be muted or adjusted. To use your own royalty-free track, add it under `public/audio/` and set `audioSrc` to a relative path such as `audio/ambient.mp3`.

## Verify and build

```powershell
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run build
npm.cmd run preview
```

The Vite base path is configured for the current GitHub Pages repository. For a different repository name, update `base` in `vite.config.ts`. For GitHub Pages, set repository Settings → Pages → Build and deployment → Source to **GitHub Actions**; `.github/workflows/pages.yml` then builds, tests, and deploys `dist` on pushes to `main`.
