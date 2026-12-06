// The Lighthouse Keeper's Last Light — the screenshot scenes behind ?shot=title|play|drawer|ending.
// Each one sets the real game state to that moment of the story (nothing is faked: the frame is
// what the game really looks like at that point), paints it twice, and sets window.__shotReady
// for the screenshot. No randomness: the storm timer never starts in shot mode, so the same
// shot always gives the same frame.

/**
 * Stage the named scene on a fresh game and return the screen to show. `game` is the controller
 * main.js builds (state, scene, dialogue, audio, and the handlers that drive them).
 */
export function stageShot(name, game) {
  const { state, scene, dialogue } = game;
  dialogue.clear();

  if (name === 'play') {
    // Mid-game, satchel holding two things: the biscuit and the oil can. Brine still waits.
    state.screen = 'play';
    state.flags.biscuitTaken = true;
    state.flags.oilTaken = true;
    state.inventory = ['biscuit', 'oilcan'];
    state.objective = 'Something in this room could tempt Brine.';
    scene.render(state);
    dialogue.say([['Wren', 'Brine has been eyeing that biscuit all evening. One biscuit, one cat — a fair trade.']]);
    dialogue.click();
    return;
  }

  if (name === 'drawer') {
    // The drawer stands open, the lens inside it; the satchel holds the key and the oil can.
    state.screen = 'play';
    state.flags.biscuitTaken = true;
    state.flags.catFed = true;
    state.flags.keyTaken = true;
    state.flags.drawerUnlocked = true;
    state.flags.drawerOpen = true;
    state.flags.oilTaken = true;
    state.inventory = ['key', 'oilcan'];
    state.objective = 'Take the Fresnel lens from the drawer.';
    scene.render(state);
    dialogue.say([['Wren', 'Inside, wrapped in oilcloth: a Fresnel lens, sea-glass green and perfect.']]);
    dialogue.click();
    return;
  }

  if (name === 'ending') {
    // The lamp is lit and the win panel is up: the whole chain, finished.
    state.screen = 'won';
    state.flags.biscuitTaken = true;
    state.flags.catFed = true;
    state.flags.keyTaken = true;
    state.flags.drawerUnlocked = true;
    state.flags.drawerOpen = true;
    state.flags.lensTaken = true;
    state.flags.lensFitted = true;
    state.flags.oilTaken = true;
    state.flags.oilPoured = true;
    state.flags.lampLit = true;
    state.inventory = ['key'];
    state.objective = 'The light is lit. The storm can come.';
    scene.render(state);
    scene.showWinStats(312, 19);
    dialogue.say([['Wren', 'The light catches — and the whole room turns to gold.']]);
    dialogue.click();
    return;
  }

  // Anything else (including 'title') is the title screen.
  state.screen = 'title';
  scene.render(state);
}
