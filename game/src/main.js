// The Lighthouse Keeper's Last Light — boot and wiring. The game has three screens (title,
// play, won) and one rule: every click says something. ?shot=title|play|drawer|ending stages
// that scene instead of running the game, paints it twice and sets window.__shotReady.
//
//   Serve it locally with `node serve.ts` (in the kit's starter), then open port 8080.

import { LINES } from './config.js';
import { createState, interact, checkWin, resetState } from './state.js';
import { createAudio } from './audio.js';
import { createDialogue } from './dialogue.js';
import { createScene } from './scene.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const state = createState();
const scene = createScene(document);
const dialogue = createDialogue(
  scene.els.dialogue,
  scene.els.speaker,
  scene.els.dlgText,
  scene.els.dlgHint,
);
const audio = createAudio();

/** After the last line of a click has been said, show the win panel if the lamp is lit. */
function afterLines() {
  if (state.flags.lampLit && checkWin(state)) {
    audio.stopStorm();
    audio.play('fanfare');
    const seconds = (performance.now() - state.startedAt) / 1000;
    scene.showWinStats(seconds, state.clicks);
    scene.render(state);
    scene.announce('The light is lit. You win.');
  }
}

/** A click on a hotspot: the puzzle decides what happens, the room shows it. */
function onHotspot(id) {
  if (state.screen !== 'play') return;
  audio.unlock();
  if (dialogue.typing) {
    dialogue.click();
    return;
  }
  const { lines, sound } = interact(state, id, state.selected);
  audio.play(sound);
  scene.render(state);
  if (lines.length > 0) dialogue.say(lines, afterLines);
  else afterLines();
  scene.announce(`${id}. ${state.objective}`);
}

/** A click on a satchel slot: pick the item up, or put it back down. */
function onSlot(index) {
  if (state.screen !== 'play') return;
  audio.unlock();
  const item = state.inventory[index];
  if (!item) return;
  state.selected = state.selected === item ? null : item;
  audio.play('click');
  scene.render(state);
}

/** A click on the dialogue box: finish the line, or move to the next one. */
function onDialogue() {
  dialogue.click();
}

/** The speaker button and the M key: sound on or off. */
function onMute() {
  audio.unlock();
  audio.setMuted(!audio.muted);
  document.getElementById('muteBtn').textContent = audio.muted ? '🔇 Muted' : '🔊 Sound';
}

/** The ? button: the keeper reminds herself how this works. */
function onHelp() {
  if (state.screen !== 'play') return;
  dialogue.say([['Wren', 'Click the glowing spots to look, take and use things. Click an item in my satchel, then click where it belongs.']]);
}

/** Begin the night: the title lifts, the intro plays, the storm starts rolling in. */
function onBegin() {
  if (state.screen !== 'title') return;
  audio.unlock();
  audio.play('click');
  state.screen = 'play';
  state.startedAt = performance.now();
  scene.render(state);
  dialogue.say(LINES.intro);
  audio.startStorm(() => scene.flash());
  scene.announce('Playing. Light the great lamp before the storm hits.');
}

/** Play again: a fresh night, same storm, same cat. */
function onAgain() {
  audio.unlock();
  const fresh = resetState(state);
  Object.assign(state, fresh);
  dialogue.clear();
  scene.render(state);
  dialogue.say([['Wren', 'Another night, another storm. The lamp is dark again — and Brine is hungry again.']]);
  audio.startStorm(() => scene.flash());
}

const input = createInput({
  doc: document,
  scene,
  state,
  onHotspot,
  onSlot,
  onDialogue,
  onMute,
  onHelp,
  onBegin,
});
input.bind();
document.getElementById('beginBtn').addEventListener('click', onBegin);
document.getElementById('againBtn').addEventListener('click', onAgain);
document.getElementById('muteBtn').addEventListener('click', onMute);
document.getElementById('helpBtn').addEventListener('click', onHelp);

/** What the play-test drives: the real handlers, not a back door. */
window.__game = {
  state,
  scene,
  dialogue,
  audio,
  clickHotspot: onHotspot,
  selectSlot: onSlot,
  begin: onBegin,
  playAgain: onAgain,
};

scene.render(state);

if (shot) {
  stageShot(shot, { state, scene, dialogue, audio });
  let painted = 0;
  function paint() {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}
