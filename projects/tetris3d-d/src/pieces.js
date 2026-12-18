export const PIECES = [
  {
    name: 'I',
    color: '#00f0f0',
    blocks: [
      {x: 0, y: 0, z: 0}, {x: 1, y: 0, z: 0}, {x: 2, y: 0, z: 0}, {x: 3, y: 0, z: 0}
    ]
  },
  {
    name: 'O',
    color: '#f0f000',
    blocks: [
      {x: 0, y: 0, z: 0}, {x: 1, y: 0, z: 0}, {x: 0, y: 1, z: 0}, {x: 1, y: 1, z: 0}
    ]
  },
  {
    name: 'T',
    color: '#a000f0',
    blocks: [
      {x: 1, y: 0, z: 0}, {x: 0, y: 1, z: 0}, {x: 1, y: 1, z: 0}, {x: 2, y: 1, z: 0}
    ]
  },
  {
    name: 'S',
    color: '#00f000',
    blocks: [
      {x: 1, y: 0, z: 0}, {x: 2, y: 0, z: 0}, {x: 0, y: 1, z: 0}, {x: 1, y: 1, z: 0}
    ]
  },
  {
    name: 'Z',
    color: '#f00000',
    blocks: [
      {x: 0, y: 0, z: 0}, {x: 1, y: 0, z: 0}, {x: 1, y: 1, z: 0}, {x: 2, y: 1, z: 0}
    ]
  },
  {
    name: 'J',
    color: '#0000f0',
    blocks: [
      {x: 0, y: 0, z: 0}, {x: 0, y: 1, z: 0}, {x: 1, y: 1, z: 0}, {x: 2, y: 1, z: 0}
    ]
  },
  {
    name: 'L',
    color: '#f0a000',
    blocks: [
      {x: 2, y: 0, z: 0}, {x: 0, y: 1, z: 0}, {x: 1, y: 1, z: 0}, {x: 2, y: 1, z: 0}
    ]
  }
];

export function getRandomPiece() {
  const index = Math.floor(Math.random() * PIECES.length);
  return JSON.parse(JSON.stringify(PIECES[index]));
}
