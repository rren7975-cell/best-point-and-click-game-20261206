// The Lighthouse Keeper's Last Light — the typewriter dialogue box. Lines arrive one
// character at a time; a click (or Space/Enter) while a line is typing finishes it at once,
// and a click on a finished line advances to the next. The box never blocks the scene: it
// sits below it, and the rest of the game keeps working while it talks.

/** Characters per second while typing. */
const CPS = 42;

export function createDialogue(boxEl, nameEl, textEl, hintEl) {
  let queue = []; // [speaker, text] pairs left to say
  let current = null; // the line now typing or showing
  let shown = 0; // characters of `current` on screen
  let timer = null;
  let onDone = null; // called when the whole queue has been said

  function clearTimer() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function render() {
    if (current === null) {
      boxEl.classList.add('empty');
      nameEl.textContent = '';
      textEl.textContent = '';
      hintEl.textContent = '';
      return;
    }
    boxEl.classList.remove('empty');
    nameEl.textContent = current[0];
    textEl.textContent = current[1].slice(0, shown);
    const typing = shown < current[1].length;
    hintEl.textContent = typing ? '▸ click to finish' : queue.length > 0 ? '▸ click for more' : '';
    boxEl.classList.toggle('typing', typing);
  }

  function advance() {
    clearTimer();
    if (queue.length === 0) {
      current = null;
      shown = 0;
      render();
      if (onDone !== null) {
        const done = onDone;
        onDone = null;
        done();
      }
      return;
    }
    current = queue.shift();
    shown = 0;
    render();
    timer = window.setInterval(() => {
      shown += 1;
      if (shown >= current[1].length) {
        shown = current[1].length;
        clearTimer();
      }
      render();
    }, 1000 / CPS);
  }

  return {
    /** Say these lines, one after another; `done` runs when the last one is finished. */
    say(lines, done = null) {
      if (!lines || lines.length === 0) return;
      onDone = done;
      queue = [...lines];
      advance();
    },
    /** True while a line is still typing out. */
    get typing() {
      return current !== null && shown < current[1].length;
    },
    /** True while any line is on screen, typed or typing. */
    get active() {
      return current !== null;
    },
    /** Click behaviour: finish the typing line, else move to the next line. */
    click() {
      if (current === null) return false;
      if (shown < current[1].length) {
        shown = current[1].length;
        clearTimer();
        render();
        return true;
      }
      advance();
      return true;
    },
    /** Drop whatever is being said (used when restarting). */
    clear() {
      clearTimer();
      queue = [];
      current = null;
      shown = 0;
      onDone = null;
      render();
    },
  };
}
