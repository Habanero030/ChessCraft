# OpenBoard

A static chess site inspired by lichess.org, focused on **studies**, **analysis**, and **anonymous play**.

## Features

- **Studies**: browse chapters, step through moves, add notes, fork variations, and export PGN.
- **Analysis board**: build nested variations, comment moves, load FEN, import/export PGN.
- **Anonymous play**: play a friend locally, play the computer, or pair with another open browser tab.

## Development

```bash
cd app
npm install
npm run build
```

The static build is generated in `app/dist`.

## Notes

This is a clean-room, evidence-based recreation built for the Craft Anything workspace. The captured verification page from the target site is preserved separately in the project workspace; the chess UI is an original implementation inspired by common chess-site patterns.
