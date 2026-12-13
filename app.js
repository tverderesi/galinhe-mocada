"use strict";
const labels = {
    en: {
        controls: 'Message controls',
        messages: 'Messages',
        next: 'Next',
        pause: 'Pause',
        play: 'Play',
        previous: 'Previous',
        unavailable: 'Message unavailable.',
    },
    es: {
        controls: 'Controles de mensajes',
        messages: 'Mensajes',
        next: 'Siguiente',
        pause: 'Pausar',
        play: 'Reproducir',
        previous: 'Anterior',
        unavailable: 'Mensaje no disponible.',
    },
    'pt-BR': {
        controls: 'Controles das mensagens',
        messages: 'Mensagens',
        next: 'Próxima',
        pause: 'Pausar',
        play: 'Reproduzir',
        previous: 'Anterior',
        unavailable: 'Mensagem indisponível.',
    },
};
function selectLocale(preferences) {
    for (const preference of preferences) {
        const language = preference.toLowerCase().split('-')[0];
        if (language === 'pt')
            return 'pt-BR';
        if (language === 'en' || language === 'es')
            return language;
    }
    return 'pt-BR';
}
function select(selector) {
    const node = document.querySelector(selector);
    if (!(node instanceof HTMLElement))
        throw new Error(`Missing player element: ${selector}`);
    return node;
}
const override = new URLSearchParams(location.search).get('lang');
const locale = selectLocale(override ? [override, ...navigator.languages] : navigator.languages);
const copy = labels[locale];
document.documentElement.lang = locale;
const page = select('main');
const controls = select('.controls');
const previous = select('#previous');
const next = select('#next');
page.setAttribute('aria-label', copy.messages);
controls.setAttribute('aria-label', copy.controls);
previous.textContent = copy.previous;
next.textContent = copy.next;
const stage = select('.message-stage');
const message = select('#message');
const player = select('.player');
const autoplay = select('#autoplay');
const position = select('#position');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const holdTime = 6500;
const fadeTime = 250;
function decodeBase64(value) {
    const bytes = Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}
async function start() {
    const response = await fetch('./citations.json');
    if (!response.ok)
        throw new Error(`HTTP ${response.status}`);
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
        const current = messages[displayed];
        if (current === undefined)
            throw new RangeError('Invalid player position');
        message.textContent = current;
        message.classList.toggle('message--long', current.length > 130);
        position.textContent = `${displayed + 1} / ${messages.length}`;
    }
    function schedule() {
        clearTimeout(timer);
        if (playing && !document.hidden && messages.length > 1) {
            timer = setTimeout(() => { void move(1); }, holdTime);
        }
    }
    function syncPlayback() {
        autoplay.textContent = playing ? copy.pause : copy.play;
        stage.setAttribute('aria-live', playing ? 'off' : 'polite');
        schedule();
    }
    async function move(step) {
        if (messages.length < 2)
            return;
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
                if (request !== revision)
                    return;
                render();
                animation.cancel();
                entranceOpacity = '0';
            }
            animation = message.animate([{ opacity: entranceOpacity }, { opacity: 1 }], { duration: fadeTime });
            await animation.finished;
        }
        catch (error) {
            if (request === revision && !(error instanceof Error && error.name === 'AbortError'))
                render();
        }
        finally {
            if (request === revision)
                schedule();
        }
    }
    render();
    player.hidden = messages.length < 2;
    syncPlayback();
    autoplay.addEventListener('click', () => {
        playing = !playing;
        syncPlayback();
    });
    previous.addEventListener('click', () => { void move(-1); });
    next.addEventListener('click', () => { void move(1); });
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
    message.lang = locale;
    message.textContent = copy.unavailable;
});
