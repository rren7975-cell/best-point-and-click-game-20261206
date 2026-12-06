// The Lighthouse Keeper's Last Light — every tuning number, line of dialogue and hotspot
// in one place. The stage is a fixed 1280x800 logical area (header 44, scene 596, dialogue 96,
// inventory 64); the scene scales to the window, so no rule below depends on the screen size.

export const STAGE = { width: 1280, height: 800 };
export const SCENE = { width: 1280, height: 596 };

export const INVENTORY_SIZE = 4;

/** The four things the keeper can carry, in the order they join the story. */
export const ITEMS = {
  biscuit: { id: 'biscuit', name: 'Butter biscuit', blurb: 'Still warm from the tin.' },
  key: { id: 'key', name: 'Brass key', blurb: 'Warm from the cat. Anchor-shaped bow.' },
  lens: { id: 'lens', name: 'Fresnel lens', blurb: 'Heavy, perfect, sea-glass green.' },
  oilcan: { id: 'oilcan', name: 'Oil can', blurb: 'Sloshing half full of lamp oil.' },
};

/**
 * The eight hotspots. x/y/w/h are percentages of the scene box, so they track the painting at
 * any window size. `when` decides whether the hotspot is on screen at all.
 */
export const HOTSPOTS = [
  { id: 'biscuit', label: 'Butter biscuit', x: 9.4, y: 60.5, w: 7.0, h: 7.0, when: (s) => !s.flags.biscuitTaken },
  { id: 'brine', label: 'Brine the cat', x: 76.5, y: 84.0, w: 11.0, h: 10.0, when: () => true },
  { id: 'key', label: 'Brass key', x: 80.5, y: 88.0, w: 4.7, h: 5.0, when: (s) => s.flags.catFed && !s.flags.keyTaken },
  { id: 'drawer', label: 'Desk drawer', x: 14.8, y: 70.5, w: 14.0, h: 17.0, when: () => true },
  { id: 'lens', label: 'Fresnel lens', x: 16.4, y: 72.0, w: 11.0, h: 12.0, when: (s) => s.flags.drawerOpen && !s.flags.lensTaken },
  { id: 'oilcan', label: 'Oil can', x: 89.0, y: 11.7, w: 6.2, h: 9.0, when: (s) => !s.flags.oilTaken },
  { id: 'lamp', label: 'The great lamp', x: 64.0, y: 13.4, w: 18.75, h: 67.0, when: () => true },
  { id: 'logbook', label: "Keeper's logbook", x: 23.4, y: 59.5, w: 8.0, h: 6.5, when: () => true },
];

/** What the objective line says at each step of the chain. */
export const OBJECTIVES = {
  start: 'Light the great lamp before the storm hits.',
  biscuit: 'Something in this room could tempt Brine.',
  catFed: 'The cat was hiding something — take it.',
  key: 'Unlock the desk drawer.',
  drawerOpen: 'Take the Fresnel lens from the drawer.',
  lens: 'The lamp needs its lens — and oil from the shelf.',
  lensFitted: 'The lens is fitted. The lamp still needs oil.',
  oilPoured: 'Lens fitted, oil poured — light the lamp!',
  won: 'The light is lit. The storm can come.',
};

/** Every line anyone says, keyed by the moment that says it. */
export const LINES = {
  intro: [
    ['Wren', 'First night as keeper, and the lamp is dark. The storm is an hour out, maybe less.'],
    ['Wren', 'Light the great lamp before it hits. That is the whole job. That is the whole job, and I have never done it.'],
  ],
  takeBiscuit: [['Wren', 'A butter biscuit, still warm from the tin. Brine has been eyeing it all evening.']],
  biscuitGone: [['Wren', 'The plate is empty now. Crumbs only.']],
  catHungry: [['Wren', 'Brine the tabby, curled tight against the storm. She stares at me, then at the biscuit plate.']],
  catFed: [
    ['Wren', 'There — all yours.'],
    ['Brine', 'Mrrrp. Crunch crunch crunch.'],
    ['Wren', 'She shifts off the cushion… and something glints underneath. A brass key!'],
  ],
  catHappy: [['Brine', 'Purrrrrr. The storm can wait. The cat cannot.']],
  takeKey: [['Wren', 'A brass key, warm from the cat. The drawer keyhole is shaped like a tiny anchor — this must be it.']],
  drawerLocked: [['Wren', 'Locked. The keyhole is shaped like a tiny anchor. The key is somewhere in this room — I can feel it.']],
  drawerUnlocked: [
    ['Wren', 'The key turns with a clunk.'],
    ['Wren', 'Inside, wrapped in oilcloth: a Fresnel lens, sea-glass green and perfect.'],
  ],
  drawerOpen: [['Wren', 'The drawer stands open. The lens is right there.']],
  drawerClosed: [['Wren', 'Drawer shut. Nothing else in it but dust and old wicks.']],
  takeLens: [['Wren', 'The Fresnel lens — heavy as a promise. It belongs in the great lamp.']],
  takeOil: [['Wren', 'A can of lamp oil, sloshing half full. Enough for one long night.']],
  lampNoLens: [['Wren', 'The lamp housing gapes open. The lens is missing — no lens, no light.']],
  lampFitLens: [['Wren', 'The lens slides home with a satisfying click. The prisms catch my lantern and throw it back in pieces.']],
  lampNoOil: [['Wren', 'The lens is in, but the reservoir is dry as a bone. Oil first.']],
  lampPourOil: [['Wren', 'Oil glugs into the reservoir. It smells of kerosene and old storms.']],
  lampWrongItem: [['Wren', 'That does not belong in the lamp.']],
  lampLit: [['Wren', 'Strike — and…']],
  logbookStart: [['Logbook', '"Rule one: the light comes first. Rule two: see rule one. — Keeper Aldous, 1911."']],
  logbookCat: [['Logbook', '"Brine will do anything for a biscuit. Anything. Do not test her patience. — A."']],
  logbookKey: [['Logbook', '"Drawer key: where the cat sleeps. She stole it years ago and I let her keep it. — A."']],
  logbookLens: [['Logbook', '"The lens lives in the drawer, wrapped in oilcloth. Treat it like a baby bird. — A."']],
  logbookLamp: [['Logbook', '"Lens in, oil in, then light. In that order, or you will flood the wick. — A."']],
  win: [
    ['Wren', 'The light catches — and the whole room turns to gold.'],
    ['Wren', 'Out there, past the rain, the beam sweeps the sea. Ships will see it. They will come home.'],
    ['Wren', 'First night as keeper. I did the job.'],
  ],
};

/** Which logbook page shows at each step of the chain. */
export function logbookLine(state) {
  if (state.flags.lampLit) return LINES.logbookLamp;
  if (state.flags.lensTaken || state.flags.drawerOpen) return LINES.logbookLens;
  if (state.flags.keyTaken) return LINES.logbookKey;
  if (state.flags.biscuitTaken) return LINES.logbookCat;
  return LINES.logbookStart;
}

export const PALETTE = {
  wall: '#3a2c1e',
  wallDark: '#241a12',
  wood: '#6b4a2f',
  woodDark: '#4a321f',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  storm: '#1d2b3a',
  sea: '#16303f',
  lampGlow: '#ffd97a',
  fireGlow: '#ff9a3c',
  text: '#f4ead8',
  muted: '#c9b896',
};

export const FONT = 'Georgia, "Times New Roman", serif';
