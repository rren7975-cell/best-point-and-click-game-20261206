// The Lighthouse Keeper's Last Light — mouse and keyboard. Clicking a hotspot uses the
// selected inventory item on it (or just looks); clicking a slot selects or drops an item.
// The keyboard mirrors everything: Tab / arrows move between the glowing spots, Enter uses
// the focused one, 1-4 pick satchel items, Esc puts an item away, M mutes.

/** The keys that select inventory slots, in slot order. */
const SLOT_KEYS = ['1', '2', '3', '4'];

export function createInput({ doc, scene, state, onHotspot, onSlot, onDialogue, onMute, onHelp, onBegin }) {
  const buttons = scene.buttons;

  function visibleButtons() {
    return scene.visibleHotspots(state).map((id) => buttons.get(id)).filter(Boolean);
  }

  /** Move focus to the next (or previous) visible hotspot, wrapping around. */
  function cycleFocus(direction) {
    const list = visibleButtons();
    if (list.length === 0) return;
    const current = list.indexOf(doc.activeElement);
    const next = list[(current + direction + list.length) % list.length];
    next.focus();
  }

  function onKeyDown(event) {
    if (state.screen === 'title') {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onBegin();
      }
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      onMute();
      return;
    }
    if (event.key === 'Escape') {
      if (state.selected !== null) {
        state.selected = null;
        scene.render(state);
      }
      return;
    }
    if (SLOT_KEYS.includes(event.key)) {
      onSlot(Number(event.key) - 1);
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      cycleFocus(event.shiftKey ? -1 : 1);
      return;
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      cycleFocus(1);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      cycleFocus(-1);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      const active = doc.activeElement;
      if (active && active.classList && active.classList.contains('hotspot')) {
        event.preventDefault();
        onHotspot(active.dataset.id);
      } else if (active === scene.els.dialogue) {
        event.preventDefault();
        onDialogue();
      }
    }
  }

  function bind() {
    for (const [id, btn] of buttons) {
      btn.addEventListener('click', () => onHotspot(id));
    }
    scene.slotEls.forEach((slot, index) => {
      slot.addEventListener('click', () => onSlot(index));
    });
    scene.els.dialogue.addEventListener('click', onDialogue);
    doc.addEventListener('keydown', onKeyDown);
  }

  return { bind, cycleFocus, visibleButtons };
}
