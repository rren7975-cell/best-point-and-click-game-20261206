// The Lighthouse Keeper's Last Light — the puzzle state and its rules. Nothing here touches
// the DOM: given a state and a click (a hotspot id, plus the selected inventory item or null),
// `interact` returns the lines to say, the sound to play, and the state after the click. The
// chain is one straight road: biscuit -> feed Brine -> brass key -> drawer -> Fresnel lens ->
// oil can -> fit lens -> pour oil -> light the lamp -> win.

import { LINES, OBJECTIVES, logbookLine } from './config.js';

/** A fresh game: nothing taken, nothing fitted, the lamp dark, the storm an hour out. */
export function createState() {
  return {
    screen: 'title', // title | play | won
    flags: {
      biscuitTaken: false,
      catFed: false,
      keyTaken: false,
      drawerUnlocked: false,
      drawerOpen: false,
      lensTaken: false,
      lensFitted: false,
      oilTaken: false,
      oilPoured: false,
      lampLit: false,
    },
    inventory: [], // item ids, in the order taken, at most INVENTORY_SIZE
    selected: null, // the item id the player is holding up to use, or null
    objective: OBJECTIVES.start,
    startedAt: 0, // performance.now() when play began, for the win screen's timer
    clicks: 0,
  };
}

/** The objective line for a state, from how far along the chain it is. */
export function objectiveFor(state) {
  const f = state.flags;
  if (f.lampLit) return OBJECTIVES.won;
  if (f.oilPoured) return OBJECTIVES.oilPoured;
  if (f.lensFitted) return OBJECTIVES.lensFitted;
  if (f.lensTaken) return OBJECTIVES.lens;
  if (f.drawerOpen) return OBJECTIVES.drawerOpen;
  if (f.keyTaken) return OBJECTIVES.key;
  if (f.catFed) return OBJECTIVES.catFed;
  if (f.biscuitTaken) return OBJECTIVES.biscuit;
  return OBJECTIVES.start;
}

/** Take an item into the inventory; false when the strip is full (it never fills: 4 slots, 4 items). */
export function takeItem(state, id) {
  if (state.inventory.length >= 4 || state.inventory.includes(id)) return false;
  state.inventory.push(id);
  return true;
}

/** Use up an item (feeding the cat, fitting the lens, pouring the oil). */
export function useItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
}

/**
 * The one click the game understands. `hotspot` is a hotspot id, `held` the selected item id
 * or null. Returns { lines, sound } and mutates `state`. Every branch says something: a wrong
 * click is a hint, never silence.
 */
export function interact(state, hotspot, held) {
  const f = state.flags;
  state.clicks += 1;
  let lines = [];
  let sound = 'click';

  const wrongItem = () => {
    lines = LINES.lampWrongItem;
    sound = 'error';
  };

  switch (hotspot) {
    case 'biscuit': {
      if (!f.biscuitTaken) {
        f.biscuitTaken = true;
        takeItem(state, 'biscuit');
        lines = LINES.takeBiscuit;
        sound = 'pickup';
      } else {
        lines = LINES.biscuitGone;
      }
      break;
    }
    case 'brine': {
      if (!f.catFed) {
        if (held === 'biscuit') {
          useItem(state, 'biscuit');
          f.catFed = true;
          lines = LINES.catFed;
          sound = 'purr';
        } else {
          lines = LINES.catHungry;
        }
      } else {
        lines = LINES.catHappy;
        sound = 'purr';
      }
      break;
    }
    case 'key': {
      if (f.catFed && !f.keyTaken) {
        f.keyTaken = true;
        takeItem(state, 'key');
        lines = LINES.takeKey;
        sound = 'pickup';
      }
      break;
    }
    case 'drawer': {
      if (!f.drawerUnlocked) {
        if (held === 'key') {
          f.drawerUnlocked = true;
          f.drawerOpen = true;
          lines = LINES.drawerUnlocked;
          sound = 'unlock';
        } else {
          lines = LINES.drawerLocked;
          sound = 'error';
        }
      } else if (f.drawerOpen) {
        f.drawerOpen = false;
        lines = LINES.drawerClosed;
      } else {
        f.drawerOpen = true;
        lines = LINES.drawerOpen;
      }
      break;
    }
    case 'lens': {
      if (f.drawerOpen && !f.lensTaken) {
        f.lensTaken = true;
        takeItem(state, 'lens');
        lines = LINES.takeLens;
        sound = 'pickup';
      }
      break;
    }
    case 'oilcan': {
      if (!f.oilTaken) {
        f.oilTaken = true;
        takeItem(state, 'oilcan');
        lines = LINES.takeOil;
        sound = 'pickup';
      }
      break;
    }
    case 'lamp': {
      if (held === 'lens' && !f.lensFitted) {
        useItem(state, 'lens');
        f.lensFitted = true;
        lines = LINES.lampFitLens;
        sound = 'fit';
      } else if (held === 'oilcan' && !f.oilPoured) {
        useItem(state, 'oilcan');
        f.oilPoured = true;
        lines = LINES.lampPourOil;
        sound = 'pour';
      } else if (held !== null) {
        wrongItem();
      } else if (!f.lensFitted) {
        lines = LINES.lampNoLens;
      } else if (!f.oilPoured) {
        lines = LINES.lampNoOil;
      } else {
        f.lampLit = true;
        lines = LINES.lampLit;
        sound = 'light';
      }
      break;
    }
    case 'logbook': {
      lines = logbookLine(state);
      break;
    }
    default: {
      lines = [];
    }
  }

  state.objective = objectiveFor(state);
  return { lines, sound };
}

/** The win: the lamp is lit, so the screen changes once the last line has been said. */
export function checkWin(state) {
  if (state.flags.lampLit && state.screen === 'play') {
    state.screen = 'won';
    return true;
  }
  return false;
}

/** Restart from scratch, keeping nothing but the fact that the player has played before. */
export function resetState(state) {
  const fresh = createState();
  fresh.screen = 'play';
  fresh.startedAt = performance.now();
  return fresh;
}
