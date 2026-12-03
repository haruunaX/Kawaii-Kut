# Kawaii Kut ✂️

**Cut the cute.** Kawaii Kut is a web app for making cute, die-cut stickers from your own photos and drawings.

## Planned features

- Upload a photo or drawing
- Cut out the subject (background removal)
- Add a white die-cut border and outline
- Add text, emoji and kawaii decorations
- Download stickers as transparent PNGs

## Tech stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4 (theme colors and font in `src/styles/global.css`)
- oxlint

## Getting started

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

## Scripts

- `npm run dev`: start the dev server
- `npm run build`: type-check and build for production into `dist/`
- `npm run preview`: preview the production build
- `npm run lint`: lint the code

## Project structure

```
src/
  components/      reusable UI pieces (e.g. StickerPreview)
  features/editor/ the sticker editor (coming soon)
  styles/          Tailwind entry + Kawaii Kut theme (colors, font)
  App.tsx          main screen
  main.tsx         app entry point
```
