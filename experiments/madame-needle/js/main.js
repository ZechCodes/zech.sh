// Connects the visitor, the oracle, the model and the cabinet.
import * as data from '../data/oracle.js';
import { addWhisper, createCard, createLinks } from './cards.js';
import { Matcher, normalise } from './matcher.js';
import { Oracle } from './oracle.js';
import { Sound } from './sound.js';
import { Spirits } from './spirits.js';
import { Stage } from './stage.js';
import { LoadError, areWeightsCached } from './weights.js';

const TROUBLE = {
  unsupported: {
    title: 'She will not fit in this box',
    text: 'Madame Needle needs a browser that can run WebAssembly, and this one can’t. Try her in an up-to-date Chrome, Firefox, Edge or Safari.',
  },
  download: {
    title: 'The line went dead',
    text: 'Her brain did not arrive. Check your connection, then try the plug again.',
  },
  damaged: {
    title: 'Something else arrived',
    text: 'That was not her brain. Part of the download was damaged, so I threw it out. Try the plug again.',
  },
  engine: {
    title: 'She blew a fuse',
    text: 'Too much future at once. Change the fuse and she will pick up where she left off.',
  },
};
const RETRY_LABEL = { engine: 'Change the fuse' };
const POKES = ['Ow.', 'That is glass, darling.', 'You are poking a cactus. Think about that.', 'The needles go outward for a reason.'];

const $ = (id) => document.getElementById(id);
const page = {
  sign: $('sign'), signTitle: $('sign-title'), signText: $('sign-text'), signFine: $('sign-fine'),
  gauge: $('gauge'), plug: $('plug'), panel: $('panel'), question: $('question'), insert: $('insert'),
  cards: $('cards'), tray: $('tray'), trayEmpty: $('tray-empty'), announcer: $('announcer'),
  sound: $('sound'), restart: $('restart'), about: $('about'),
};
const stage = new Stage($('cabinet'));
const sound = new Sound();
const spirits = new Spirits();
let matcher;
let oracle;
let isChoosing = false;
let pokes = 0;

const say = (text) => page.announcer.replaceChildren(Object.assign(document.createElement('p'), { textContent: text }));

function setOpen(isOpen) {
  page.question.disabled = !isOpen;
  page.insert.disabled = !isOpen;
  page.restart.disabled = !isOpen;
}

function showProgress(loaded, total) {
  const fraction = loaded / total;
  stage.warm(fraction);
  page.gauge.setAttribute('aria-valuenow', Math.round(fraction * 100));
  page.gauge.querySelector('.gauge-needle').style.transform = `rotate(${fraction * 170 - 85}deg)`;
  const megabytes = (bytes) => (bytes / 1e6).toFixed(1);
  page.signText.textContent = loaded === total
    ? 'All of her is here. Waking her gently.'
    : `${megabytes(loaded)} of ${megabytes(total)} MB of cactus delivered.`;
}

function showTrouble(error) {
  console.error(error);
  const code = Object.hasOwn(TROUBLE, error.code) ? error.code : 'engine';
  const { title, text } = TROUBLE[code];
  setOpen(false);
  stage.hush();
  stage.setMood('asleep');
  stage.warm(0);
  page.sign.hidden = false;
  page.sign.classList.remove('warming');
  page.signTitle.textContent = title;
  page.signText.textContent = text;
  page.signFine.hidden = true;
  page.plug.hidden = false;
  page.plug.textContent = RETRY_LABEL[code] ?? 'Try the plug again';
  say(`${title}. ${text}`);
}

async function plugIn({ moveFocus }) {
  page.plug.hidden = true;
  page.sign.classList.add('warming');
  page.signTitle.textContent = 'Warming up';
  page.signText.textContent = 'Something in the back is humming.';
  page.signFine.hidden = false;
  stage.warm(0);
  stage.setMood('warming');
  say('Warming up.');
  try {
    matcher ??= await loadMatcher();
    await spirits.load(showProgress);
  } catch (error) {
    showTrouble(error);
    if (moveFocus) page.plug.focus();
    return;
  }
  oracle ??= new Oracle({ matcher, data });
  stage.warm(1);
  stage.setMood('awake');
  page.sign.hidden = true;
  $('cabinet').classList.add('opened');
  setOpen(true);
  say('Madame Needle is awake. Ask her something.');
  // Only take focus when the visitor started this, and not on touch, where it opens the keyboard.
  if (moveFocus && matchMedia('(pointer: fine)').matches) page.question.focus();
}

async function loadMatcher() {
  try {
    const response = await fetch(new URL('../data/matcher.json', import.meta.url));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return new Matcher(await response.json());
  } catch (error) {
    throw new LoadError('download', error);
  }
}

function printCard(card, question) {
  const item = createCard(card, question);
  page.trayEmpty.hidden = true;
  page.cards.prepend(item);
  page.tray.scrollTop = 0;
  say(card.title ? `${card.title}. ${card.text}` : card.text);
  return item;
}

async function ask(message) {
  // Nothing about a crisis message goes to the model, not even for a whisper.
  const seriousCard = oracle.screen(message);
  stage.hush();
  if (seriousCard) {
    stage.setMood('serious');
    printCard(seriousCard);
    return;
  }

  stage.dropCoin();
  stage.setMood('thinking');
  sound.coin();
  const normalised = normalise(message);
  const card = oracle.answer(message, normalised ? await spirits.embed(normalised) : null);
  const item = printCard(card, message);
  stage.twitch();
  stage.setMood('speaking', { then: 'awake', after: 2600 });
  sound.print();
  if (card.canWhisper) whisperOnto(item, message);
}

/** The whisper is an extra. If the spirits say nothing, or fail, the card stands on its own. */
async function whisperOnto(item, message) {
  let whisper;
  try {
    whisper = await spirits.whisper(message);
  } catch (error) {
    console.warn('The spirits were cut off.', error);
    return;
  }
  if (!whisper || !item.isConnected) return;
  addWhisper(item, whisper);
  const isLatest = item === page.cards.firstElementChild;
  if (!isLatest || isChoosing) return;
  stage.whisper(whisper);
  sound.whisper();
  say(`The spirits whisper: ${whisper}`);
}

page.panel.addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = page.question.value.trim();
  if (!message || isChoosing || page.question.disabled) return;
  isChoosing = true;
  page.question.value = '';
  // On a phone the keyboard would cover the card.
  if (matchMedia('(pointer: coarse)').matches) page.question.blur();
  try {
    await ask(message);
  } catch (error) {
    page.question.value ||= message;
    showTrouble(error);
  } finally {
    isChoosing = false;
  }
});

page.plug.addEventListener('click', () => plugIn({ moveFocus: true }));

page.restart.addEventListener('click', () => {
  if (isChoosing) return;
  oracle = new Oracle({ matcher, data });
  page.cards.replaceChildren();
  page.trayEmpty.hidden = false;
  stage.hush();
  stage.setMood('awake');
  say('A new reading. She has forgotten everything about you.');
  page.question.focus();
});

page.sound.addEventListener('click', () => {
  const isOn = sound.toggle();
  page.sound.setAttribute('aria-pressed', isOn);
  page.sound.textContent = isOn ? 'Sound on' : 'Sound off';
});

$('about-open').addEventListener('click', () => page.about.showModal());

// The crisis check cannot catch everything, so the same lines are always one press away.
$('help-links').append(createLinks(data.CRISIS.links));
$('help-open').addEventListener('click', () => $('help').showModal());

$('madame').addEventListener('click', () => {
  if (stage.mood !== 'awake') return;
  stage.twitch();
  stage.whisper('');
  $('poke').textContent = POKES[pokes % POKES.length];
  pokes += 1;
  $('poke').classList.remove('popping');
  void $('poke').offsetWidth;
  $('poke').classList.add('popping');
  sound.poke();
});

areWeightsCached().catch(() => false).then((cached) => {
  if (cached && !page.plug.hidden) plugIn({ moveFocus: false });
});
