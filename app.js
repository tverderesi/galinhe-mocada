const stage = document.querySelector('.message-stage');
const message = document.querySelector('#message');
const player = document.querySelector('.player');
const autoplay = document.querySelector('#autoplay');
const position = document.querySelector('#position');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const holdTime = 6500;
const fadeTime = 250;

function decodeBase64(value) {
  const bytes = Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function start() {
  const response = await fetch('./citations.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const encoded = await response.json();
  if (!Array.isArray(encoded) || encoded.length === 0 || !encoded.every((item) => typeof item === 'string')) {
    throw new TypeError('Invalid message file');
  }

  const messages = encoded.map(decodeBase64);
  let index = 0;
  let displayed = 0;
  let playing = !reducedMotion.matches;
  let timer;
  let animation;
  let revision = 0;

  function render() {
    displayed = index;
    message.textContent = messages[displayed];
    message.classList.toggle('message--long', messages[displayed].length > 130);
    position.textContent = `${displayed + 1} / ${messages.length}`;
  }

  function schedule() {
    clearTimeout(timer);
    if (playing && !document.hidden && messages.length > 1) {
      timer = setTimeout(() => { void move(1); }, holdTime);
    }
  }

  function syncPlayback() {
    autoplay.textContent = playing ? 'Pausar' : 'Reproduzir';
    stage.setAttribute('aria-live', playing ? 'off' : 'polite');
    schedule();
  }

  async function move(step) {
    if (messages.length < 2) return;
    clearTimeout(timer);
    index = (index + step + messages.length) % messages.length;
    const request = ++revision;
    const opacity = getComputedStyle(message).opacity;
    animation?.cancel();

    try {
      let entranceOpacity = opacity;
      if (reducedMotion.matches || typeof message.animate !== 'function') {
        render();
        return;
      }

      if (index !== displayed) {
        animation = message.animate([{ opacity }, { opacity: 0 }], { duration: fadeTime, fill: 'forwards' });
        await animation.finished;
        if (request !== revision) return;
        render();
        animation.cancel();
        entranceOpacity = 0;
      }
      animation = message.animate(
        [{ opacity: entranceOpacity }, { opacity: 1 }],
        { duration: fadeTime },
      );
      await animation.finished;
    } catch (error) {
      if (error.name !== 'AbortError') render();
    } finally {
      if (request === revision) schedule();
    }
  }

  render();
  player.hidden = messages.length < 2;
  syncPlayback();
  autoplay.addEventListener('click', () => {
    playing = !playing;
    syncPlayback();
  });
  document.querySelector('#previous').addEventListener('click', () => { void move(-1); });
  document.querySelector('#next').addEventListener('click', () => { void move(1); });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', ({ matches }) => {
    if (matches) {
      playing = false;
      ++revision;
      animation?.cancel();
      render();
      syncPlayback();
    }
  });
}

start().catch(() => {
  message.textContent = 'Mensagem indisponível.';
});
