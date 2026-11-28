import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFixture } from './fixture.mjs';
import { isCbhFileList, loadCbhGame, readCbhDatabase } from '../../src/lib/cbh.js';

const mainline = (root) => {
  const moves = [];
  let node = root;
  while (node.children.length) {
    node = node.children[0];
    moves.push(node);
  }
  return moves;
};

test('recognises a classic CBH companion set', () => {
  const files = buildFixture();
  assert.equal(isCbhFileList(files), true);
  assert.equal(isCbhFileList(files.slice(0, 1)), false);
  assert.equal(isCbhFileList([]), false);
});

test('reads headers, variations, comments and NAGs', async () => {
  const { name, games, warnings } = await readCbhDatabase(buildFixture());
  assert.equal(name, 'sample');
  assert.equal(games.length, 9);
  assert.ok(warnings.some((warning) => warning.includes('guiding-text')));
  assert.ok(warnings.some((warning) => warning.includes('marked deleted')));

  const first = games[0];
  assert.equal(first.headers.Event, 'Fixture Open');
  assert.equal(first.headers.Site, 'Test City');
  assert.equal(first.headers.White, 'Carlsen, Magnus');
  assert.equal(first.headers.Black, 'Kasparov, Garry');
  assert.equal(first.headers.Date, '2024.01.15');
  assert.equal(first.headers.Round, '1');
  assert.equal(first.headers.Result, '1-0');
  assert.equal(first.headers.ECO, 'A01');
  assert.equal(first.headers.WhiteElo, '2700');
  assert.equal(first.headers.Annotator, 'Fixture Annotator');
  assert.equal(first.headers.Source, 'Fixture Source');
  assert.equal(first.headers.PlyCount, '10');
  assert.equal(first.error, undefined);

  const e4 = first.root.children[0];
  const nc6 = mainline(first.root)[3];
  const branch = nc6.children[1];
  const variation = branch.children[0].children[0];
  assert.equal(e4.uci, 'e2e4');
  assert.equal(e4.san, 'e4');
  assert.deepEqual(e4.nags, [1]);
  assert.match(e4.comment, /Main line/);
  assert.equal(branch.uci, 'f1b5');
  assert.equal(branch.san, 'Bb5');
  assert.equal(variation.uci, 'b5a4');
  assert.equal(variation.san, 'Ba4');
  assert.match(variation.comment, /Before alternative/);
  assert.match(variation.comment, /Alternative/);
  assert.match(variation.comment, /\[%eval 50,8\]/);
  assert.match(variation.comment, /\[%emt 0:00:30\]/);
  assert.deepEqual(mainline(first.root).map((node) => node.uci), [
    'e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5',
  ]);
  for (const node of [e4, variation]) {
    assert.ok(node.parent);
    assert.ok(node.fen);
    assert.ok(node.id);
  }
});

test('handles castling, custom starts, modes 4/5 and unsupported modes', async () => {
  const { games } = await readCbhDatabase(buildFixture());

  assert.equal(mainline(games[1].root).at(-1).uci, 'e1g1');
  assert.equal(mainline(games[1].root).at(-1).san, 'O-O');

  assert.equal(games[2].headers.SetUp, '1');
  assert.match(games[2].headers.FEN, /^rnbqkbnr\/pppppppp\/8\/8\/8\/8\/PPPPPPPP\/RNBQKBNR w KQkq - 0 1$/);
  assert.equal(games[2].headers.Date, '2022.??.??');
  assert.equal(games[2].headers.ECO, 'A02');
  assert.deepEqual(mainline(games[2].root).map((node) => node.uci), ['e2e4', 'e7e5']);

  assert.deepEqual(mainline(games[3].root).map((node) => node.uci), ['d2d4', 'd7d5', 'c1f4', 'c8f5']);
  assert.deepEqual(mainline(games[4].root).map((node) => node.uci), ['e2e4', 'e7e5']);
  assert.equal(games[4].root.children[1].uci, 'd2d4');

  assert.match(games[5].error, /mode 11/);
  assert.equal(games[5].root.children.length, 0);
  assert.deepEqual(mainline(games[6].root).map((node) => node.uci), ['e2e4', 'e7e5']);
  assert.deepEqual(mainline(games[7].root).map((node) => node.uci), ['a7a8q']);
  assert.equal(mainline(games[7].root)[0].san, 'a8=Q+');
  assert.deepEqual(mainline(games[8].root).map((node) => node.uci), ['e5d6']);
  assert.equal(games[8].headers.FEN, '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
});

test('reads a single game without reading the rest', async () => {
  const files = buildFixture();
  const game = await loadCbhGame(files, 1);
  assert.equal(game.index, 1);
  assert.deepEqual(mainline(game.root).map((node) => node.uci), [
    'e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'e1g1',
  ]);
  await assert.rejects(() => loadCbhGame(files, 100), RangeError);
});

test('isolates a truncated move record', async () => {
  const files = buildFixture();
  const cbg = files.find((file) => file.name === 'sample.cbg');
  const bytes = new Uint8Array(await cbg.arrayBuffer());
  const truncated = Object.assign(new Blob([bytes.subarray(0, 50)]), { name: 'sample.cbg' });
  const { games } = await readCbhDatabase(files.map((file) => file === cbg ? truncated : file));
  assert.equal(games.length, 9);
  assert.equal(games[0].error, undefined);
  assert.match(games[1].error, /move record/);
  assert.match(games[6].error, /move record/);
});
