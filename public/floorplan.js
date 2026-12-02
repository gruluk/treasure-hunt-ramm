// The apartment, in PIXEL coordinates of docs/floorplan.png (1175×824). x → right, y → down.
// apartment.js turns this into the 3D model. You normally don't need to touch this file.

// rect: [x0, y0, x1, y1]. open: edges with no wall (n/s/e/w). wall: wall height in metres (default 1.1).
export const ROOMS = [
  { id: 'stue', name: 'Stue', color: '#F8EFE1', rect: [190, 95, 470, 420], open: ['e'] },
  { id: 'stue', name: 'Spisestue', color: '#F8EFE1', rect: [470, 255, 655, 420], open: ['n', 'w'], label: false },
  { id: 'kjokken', name: 'Kjøkken', color: '#FFD23F', rect: [470, 95, 655, 255], open: ['s'] },
  { id: 'bad', name: 'Bad', color: '#84D8EE', rect: [660, 95, 765, 255] },
  { id: 'entre', name: 'Entré', color: '#FFB38A', rect: [660, 260, 770, 785] },
  { id: 'bad2', name: 'Bad 2', color: '#84D8EE', rect: [460, 430, 655, 605] },
  { id: 'soverom1', name: 'Soverom', color: '#FF9ED8', rect: [775, 95, 990, 340] },
  { id: 'garderobe', name: 'Garderobe', color: '#FFC6E9', rect: [775, 345, 990, 425], label: false },
  { id: 'soverom2', name: 'Soverom 2', color: '#FF9ED8', rect: [775, 430, 990, 580] },
  { id: 'soverom3', name: 'Soverom 3', color: '#FF9ED8', rect: [775, 585, 990, 775] },
  { id: 'balkong1', name: 'Balkong', color: '#C9E8B0', rect: [25, 120, 180, 350], wall: 0.35 },
  { id: 'balkong2', name: 'Balkong 2', color: '#C9E8B0', rect: [995, 75, 1150, 420], wall: 0.35 },
];

// Door centre points [x, y] — a gap is cut in any wall that runs within 15px of one.
export const DOORS = [
  [715, 785], [657, 300], [715, 257], [772, 305], [657, 545], [772, 465], [772, 720],
  [900, 342], [185, 145], [992, 295],
];

// Cartoon furniture: [x0, y0, x1, y1, height, color]
export const FURNITURE = [
  [200, 170, 255, 330, 0.45, '#FF6B1A'], // sofa
  [290, 215, 360, 290, 0.3, '#FFD23F'], // coffee table
  [420, 320, 570, 390, 0.5, '#84D8EE'], // dining table
  [475, 100, 515, 245, 0.55, '#ffffff'], // kitchen counter
  [610, 100, 650, 245, 0.55, '#ffffff'], // kitchen counter
  [665, 100, 760, 150, 0.35, '#ffffff'], // bathtub
  [665, 165, 700, 200, 0.3, '#ffffff'], // toilet
  [545, 440, 600, 475, 0.5, '#ffffff'], // sink
  [470, 490, 510, 525, 0.3, '#ffffff'], // toilet
  [480, 545, 535, 600, 0.05, '#ffffff'], // shower
  [830, 150, 965, 300, 0.35, '#ffffff'], // bed
  [780, 100, 840, 130, 1.0, '#FF6B1A'], // wardrobe
  [830, 455, 980, 570, 0.35, '#ffffff'], // bed
  [830, 620, 980, 760, 0.35, '#ffffff'], // bed
  [60, 200, 120, 260, 0.35, '#FFD23F'], // balcony table
  [1040, 200, 1100, 260, 0.35, '#FFD23F'], // balcony table
];
