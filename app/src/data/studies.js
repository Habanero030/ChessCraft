const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const seedStudies = [
  {
    id: 'opening-lab',
    title: 'Opening lab',
    description: 'Short lines with one idea to remember.',
    chapters: [
      {
        id: 'italian',
        title: 'The Italian setup',
        fen: START,
        moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6'],
        annotations: {
          0: 'Start with the pawn in the centre.',
          2: 'Develop a knight and attack e5.',
          4: 'The bishop eyes f7, the weakest square.',
          5: 'Black develops naturally and challenges e4.',
        },
      },
      {
        id: 'sicilian',
        title: 'Sicilian: first four moves',
        fen: START,
        moves: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6'],
        annotations: {
          1: 'The Sicilian answers 1.e4 asymmetrically.',
          4: 'Now the centre opens.',
          6: 'The knight lands on the strong outpost d4.',
        },
      },
    ],
  },
  {
    id: 'endgame-room',
    title: 'Endgame room',
    description: 'Small positions, big lessons.',
    chapters: [
      {
        id: 'opposition',
        title: 'King opposition',
        fen: '8/8/8/4k3/8/4K3/8/8 w - - 0 1',
        moves: ['e3d3', 'e5d5', 'd3e3', 'd5e5'],
        annotations: {
          0: 'Take the direct opposition with the king.',
          1: 'Black answers with the same idea.',
          2: 'Keep the files aligned.',
        },
      },
      {
        id: 'rook-endgame',
        title: 'Activate the rook',
        fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1',
        moves: ['a1a7', 'e8f8', 'a7b7'],
        annotations: {
          0: 'A rook belongs behind passed pawns or on the seventh rank.',
          2: 'Cut the enemy king off on the back two ranks.',
        },
      },
    ],
  },
];

export function flattenChapters(studies) {
  return studies.flatMap((study) =>
    study.chapters.map((chapter) => ({ ...chapter, studyId: study.id, studyTitle: study.title })),
  );
}
