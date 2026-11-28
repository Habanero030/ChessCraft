# ChessCraft

A ChessBase-inspired chess database, notation and analysis workspace that runs entirely in the browser. The visual design is based on screenshots extracted from the Fritz 16 DVD manual in `reference/chessbase-manual/`: light blue-grey window chrome, blue selection, tabbed notation panes, compact toolbars, a wooden board, and indented coloured variation trees. It is an original implementation and does not include ChessBase code or assets.

## Features

- **PGN first**: open single- or multi-game `.pgn` files, create new games, edit headers, save one game or export the whole window as `.pgn`. Files can be chosen from the File menu or dropped onto the window.
- **Nested variation notation** with ChessBase-style indentation, branch colours, collapse controls, comments and NAGs.
- **Keyboard navigation**: `←`/`→` walk the line, `↑`/`↓` switch variations, `1`–`9` choose a variation at a fork, `Home`/`End` jump to the ends, `Delete` removes a move.
- **ChessBase CBH support**: open classic multi-file `.cbh` databases with their `.cbg`, `.cba`, `.cbp`, `.cbt` companions. See `app/src/lib/cbh.js` for supported encodings and current limits.
- **Database window** with a game list, document tabs, recent files, and drag-and-drop file opening.
- **Openings Book tab** with move statistics calculated from the games loaded in the current window.
- **Analysis board** with SAN move entry, FEN loading, promotion/delete of moves, and a compact toolstrip.
- **Direct start**: the site root opens the Database window; there is no welcome page.
- **Adjustable chrome**: the titlebar buttons `Tabs` and `Menu` hide or show the window tabs and menu bar; the choice is remembered locally.
- **Focused scope**: the Play and Home pages, local opponents, clocks, and tab-to-tab multiplayer have been removed. The app is centred on files, databases, notation and analysis. Studies remains for saved study lines.

## Development

```bash
cd app
npm install
npm test
npm run build
```

`npm test` covers PGN/variation round-trips and the CBH reader. `npm run typecheck` is available separately; `npm run build` also runs it.

The static build is generated in `app/dist`. A committed Pages snapshot is kept in `app/docs`.

## Design references

`reference/chessbase-manual/` contains the extracted Fritz 16 manual screenshots used to sample the palette and layout. They are reference material only.
