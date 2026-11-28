import assert from 'node:assert/strict';
import {
  importPgn, importPgnGames, exportPgn, splitPgnGames, makeRoot, playSan,
  nextSibling, prevSibling, siblingIndex, lastLineNode,
} from '../src/lib/tree.js';

const nested = `[Event "Test"]
[Site "Home"]
[Date "2026.11.28"]
[Round "1"]
[White "Alpha"]
[Black "Beta"]
[Result "*"]

1. e4 {main} e5 2. Nf3 (2. Bc4 Nc6 3. Qh5) 2... Nc6 3. Bb5 a6 *`;

const imported = importPgn(nested);
assert.equal(imported.headers.Event, 'Test');
assert.ok(imported.root.children.length >= 1);

const mainAfterE4 = imported.root.children[0];
const blackReply = mainAfterE4.children[0];
assert.equal(blackReply.children.length, 2);
assert.equal(blackReply.children[0].san, 'Nf3');
const variation = blackReply.children[1];
assert.equal(variation.san, 'Bc4');
assert.equal(prevSibling(variation).san, 'Nf3');

const roundTrip = exportPgn(imported.root, imported.headers);
assert.match(roundTrip, /2\. Nf3 \(2\. Bc4 Nc6 3\. Qh5\) 2\.\.\. Nc6/);
assert.match(roundTrip, /\{main\}/);

const multi = `${nested}\n\n[Event "Second"]\n[White "Gamma"]\n[Black "Delta"]\n\n1. d4 d5 2. c4 *`;
assert.equal(splitPgnGames(multi).length, 2);
const games = importPgnGames(multi).games;
assert.equal(games.length, 2);
assert.equal(games[1].headers.Event, 'Second');

const root = makeRoot();
const e4 = playSan(root, 'e4');
const e5 = playSan(e4, 'e5');
const c4 = playSan(root, 'c4');
assert.equal(nextSibling(e4), c4);
assert.equal(prevSibling(c4), e4);
assert.equal(siblingIndex(c4), 1);
assert.equal(lastLineNode(e5).san, 'e5');

const commented = makeRoot();
commented.comment = 'Annotator note';
playSan(commented, 'd4');
assert.match(exportPgn(commented, {}), /\{Annotator note\} 1\. d4/);

console.log('tree tests passed');
