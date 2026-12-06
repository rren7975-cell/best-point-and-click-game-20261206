// The Lighthouse Keeper's Last Light — the scene's DOM: hotspot buttons, inventory slots,
// and the render that turns a state into what the player sees (which hotspots glow, what the
// lamp looks like, what the satchel holds). The painting itself lives in index.html as SVG;
// this file only moves its pieces.

import { HOTSPOTS, ITEMS, INVENTORY_SIZE } from './config.js';

/** Tiny inline-SVG icons for the inventory strip (no image files, no network). */
const ICONS = {
  biscuit: `<svg viewBox="0 0 34 34"><circle cx="13" cy="18" r="10" fill="#d9a45b"/><circle cx="21" cy="16" r="10" fill="#d9a45b"/><g fill="#8a5a22"><circle cx="10" cy="15" r="1.4"/><circle cx="15" cy="20" r="1.4"/><circle cx="19" cy="13" r="1.4"/><circle cx="23" cy="19" r="1.4"/></g></svg>`,
  key: `<svg viewBox="0 0 34 34"><g transform="rotate(-30 17 17)"><circle cx="11" cy="17" r="6" fill="none" stroke="#c9a227" stroke-width="4"/><rect x="16" y="15" width="13" height="4" fill="#c9a227"/><rect x="25" y="15" width="3" height="7" fill="#c9a227"/><rect x="20" y="15" width="3" height="7" fill="#c9a227"/></g></svg>`,
  lens: `<svg viewBox="0 0 34 34"><circle cx="17" cy="17" r="13" fill="#9fc4a8"/><circle cx="17" cy="17" r="9" fill="none" stroke="#e8dcc0" stroke-width="1.6"/><circle cx="17" cy="17" r="5" fill="none" stroke="#e8dcc0" stroke-width="1.6"/><circle cx="17" cy="17" r="2" fill="#e8dcc0"/></svg>`,
  oilcan: `<svg viewBox="0 0 34 34"><rect x="7" y="12" width="16" height="14" rx="3" fill="#7a7f85"/><rect x="7" y="12" width="16" height="4" rx="2" fill="#9aa0a6"/><path d="M23 15 L29 10 L29 14 L23 18 Z" fill="#7a7f85"/><path d="M7 16 Q2 16 2 20 L2 24 L7 24 Z" fill="#5a5f65"/></svg>`,
};

export function createScene(doc) {
  const $ = (id) => doc.getElementById(id);
  const els = {
    objective: $('objective'),
    hotspots: $('hotspots'),
    dialogue: $('dialogue'),
    speaker: $('speaker'),
    dlgText: $('dlgText'),
    dlgHint: $('dlgHint'),
    slots: $('slots'),
    selLabel: $('selLabel'),
    titleOverlay: $('titleOverlay'),
    winOverlay: $('winOverlay'),
    winStats: $('winStats'),
    status: $('status'),
    lightning: $('lightning'),
    lampGlass: $('lampGlass'),
    lampGlow: $('lampGlow'),
    lampBeams: $('lampBeams'),
    catGroup: $('catGroup'),
    keyGroup: $('keyGroup'),
    drawerFront: $('drawerFront'),
    drawerInterior: $('drawerInterior'),
    lensInDrawer: $('lensInDrawer'),
    biscuitFood: $('biscuitFood'),
    oilcanGroup: $('oilcanGroup'),
  };

  /** The eight hotspot buttons, built from config.js and layered in config order. */
  const buttons = new Map();
  for (const spot of HOTSPOTS) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.dataset.id = spot.id;
    btn.style.left = `${spot.x}%`;
    btn.style.top = `${spot.y}%`;
    btn.style.width = `${spot.w}%`;
    btn.style.height = `${spot.h}%`;
    btn.setAttribute('aria-label', spot.label);
    const dot = doc.createElement('span');
    dot.className = 'dot';
    dot.setAttribute('aria-hidden', 'true');
    const tip = doc.createElement('span');
    tip.className = 'tip';
    tip.textContent = spot.label;
    btn.append(dot, tip);
    els.hotspots.appendChild(btn);
    buttons.set(spot.id, btn);
  }

  /** The four inventory slots, built once; their contents change with the state. */
  const slotEls = [];
  for (let i = 0; i < INVENTORY_SIZE; i++) {
    const slot = doc.createElement('button');
    slot.type = 'button';
    slot.className = 'slot';
    slot.dataset.slot = String(i);
    slot.setAttribute('aria-label', `Inventory slot ${i + 1}`);
    const key = doc.createElement('span');
    key.className = 'key';
    key.textContent = String(i + 1);
    slot.appendChild(key);
    els.slots.appendChild(slot);
    slotEls.push(slot);
  }

  /** The ids of the hotspots on screen right now, in config order (for Tab/arrow cycling). */
  function visibleHotspots(state) {
    return HOTSPOTS.filter((spot) => spot.when(state)).map((spot) => spot.id);
  }

  return {
    els,
    buttons,
    slotEls,
    visibleHotspots,

    /** Paint a state: hotspots, lamp, cat, drawer, inventory, objective, overlays. */
    render(state) {
      for (const spot of HOTSPOTS) {
        const btn = buttons.get(spot.id);
        btn.hidden = !spot.when(state);
      }
      els.objective.textContent = state.objective;

      const f = state.flags;
      els.lampGlass.classList.toggle('lit', f.lampLit);
      els.lampGlow.classList.toggle('lit', f.lampLit);
      els.lampBeams.classList.toggle('lit', f.lampLit);
      els.catGroup.classList.toggle('moved', f.catFed);
      els.keyGroup.style.display = f.catFed && !f.keyTaken ? '' : 'none';
      els.drawerFront.classList.toggle('open', f.drawerOpen);
      els.drawerInterior.style.display = f.drawerOpen ? '' : 'none';
      els.lensInDrawer.style.display = f.drawerOpen && !f.lensTaken ? '' : 'none';
      els.biscuitFood.style.display = f.biscuitTaken ? 'none' : '';
      els.oilcanGroup.style.display = f.oilTaken ? 'none' : '';

      for (let i = 0; i < INVENTORY_SIZE; i++) {
        const slot = slotEls[i];
        const item = state.inventory[i];
        slot.classList.toggle('filled', Boolean(item));
        slot.classList.toggle('selected', state.selected !== null && state.selected === item);
        const icon = slot.querySelector('svg');
        if (icon) icon.remove();
        if (item) {
          slot.insertAdjacentHTML('afterbegin', ICONS[item]);
          slot.setAttribute('aria-label', `${ITEMS[item].name}: ${ITEMS[item].blurb}`);
        } else {
          slot.setAttribute('aria-label', `Inventory slot ${i + 1}: empty`);
        }
      }
      els.selLabel.textContent = state.selected !== null ? `Holding: ${ITEMS[state.selected].name} — click where it belongs.` : '';

      els.titleOverlay.hidden = state.screen !== 'title';
      els.winOverlay.hidden = state.screen !== 'won';
    },

    /** A lightning flash over the storm window (called by the storm timer). */
    flash() {
      els.lightning.classList.remove('flash');
      void els.lightning.getBoundingClientRect();
      els.lightning.classList.add('flash');
    },

    /** Fill the win panel's stats line. */
    showWinStats(seconds, clicks) {
      els.winStats.textContent = `Lit in ${Math.floor(seconds / 60)}m ${String(Math.floor(seconds % 60)).padStart(2, '0')}s · ${clicks} clicks · one very good cat.`;
    },

    /** Announce a screen change to screen readers. */
    announce(message) {
      els.status.textContent = message;
    },
  };
}
