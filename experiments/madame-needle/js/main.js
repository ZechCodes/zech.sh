// Connects the visitor, the visit, the model and the cabinet.
import { CRISIS, PONDERING } from '../data/index.js';
import { fillBlank } from './blanks.js';
import { isCrisis } from './crisis.js';
import { Matcher, normalise } from './matcher.js';
import { Conversation } from './conversation.js';
import { seasonAt } from './season.js';
import { Sound } from './sound.js';
import { Speech } from './speech.js';
import { Spirits } from './spirits.js';
import { Stage } from './stage.js';
import { Transcript, createLinks } from './transcript.js';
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

const season = seasonAt(new Date(), location.search);

const $ = (id) => document.getElementById(id);
const page = {
  sign: $('sign'), signTitle: $('sign-title'), signText: $('sign-text'), signFine: $('sign-fine'),
  gauge: $('gauge'), plug: $('plug'), panel: $('panel'), question: $('question'), insert: $('insert'),
  announcer: $('announcer'),
  sound: $('sound'), restart: $('restart'), about: $('about'),
};
const stage = new Stage($('cabinet'));
const decorations = season.decorate($('cabinet'));
const sound = new Sound();
const spirits = new Spirits();
let matcher;
/** What she can say on this visit. */
let talk;
let visit;
let pokes = 0;
let ponderings = 0;

const transcript = new Transcript({ scroller: $('talk'), log: $('log'), typing: $('typing'), jump: $('jump') });
const speech = new Speech(transcript, ({ card }) => {
  if (stage.mood === 'serious') return;
  stage.setMood('speaking', { then: 'awake', after: 1600 });
  if (card) {
    sound.print();
    decorations.celebrate();
  } else {
    sound.mutter();
  }
});
/** What the visitor has said and she has not got to yet. */
const inbox = [];
let isAnswering = false;
/** The last thing the visitor said, as an object, so that two messages with the same words differ. */
let latest = null;

const announce = (text) => page.announcer.replaceChildren(Object.assign(document.createElement('p'), { textContent: text }));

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
  announce(`${title}. ${text}`);
}

async function plugIn({ moveFocus }) {
  page.plug.hidden = true;
  page.sign.classList.add('warming');
  page.signTitle.textContent = 'Warming up';
  page.signText.textContent = 'Something in the back is humming.';
  page.signFine.hidden = false;
  stage.warm(0);
  stage.setMood('warming');
  announce('Warming up.');
  try {
    matcher ??= await loadMatcher();
    await spirits.load(showProgress);
  } catch (error) {
    showTrouble(error);
    if (moveFocus) page.plug.focus();
    return;
  }
  stage.warm(1);
  stage.setMood('awake');
  page.sign.hidden = true;
  $('cabinet').classList.add('opened');
  setOpen(true);
  announce('Madame Needle is awake.');
  // Only take focus when the visitor started this, and not on touch, where it opens the keyboard.
  if (moveFocus && matchMedia('(pointer: fine)').matches) page.question.focus();
  if (visit) answerInbox();
  else startVisit();
}

async function loadMatcher() {
  try {
    const response = await fetch(season.matcher);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return new Matcher(await response.json());
  } catch (error) {
    throw new LoadError('download', error);
  }
}

function startVisit() {
  talk = season.talk(new Date());
  visit = new Conversation({ matcher, ...talk });
  speech.say(visit.begin().messages);
}

/** Drops everything she was about to say or answer. */
function interrupt() {
  inbox.length = 0;
  latest = null;
  speech.stop();
  stage.hush();
}

function hear(text) {
  if (isCrisis(normalise(text))) {
    // Nothing else she had to say matters now, and nothing about this message goes to the model.
    interrupt();
    transcript.addVisitor(text);
    showLines(visit.screen(text));
    return;
  }
  speech.finish();
  transcript.addVisitor(text);
  latest = { text };
  inbox.push(latest);
  answerInbox();
}

async function answerInbox() {
  if (isAnswering) return;
  isAnswering = true;
  try {
    while (inbox.length > 0) {
      const said = inbox[0];
      await answer(said);
      if (inbox[0] === said) inbox.shift();
    }
  } catch (error) {
    // The message stays in the inbox, for when the fuse has been changed.
    speech.stop();
    showTrouble(error);
  } finally {
    isAnswering = false;
  }
}

async function answer(said) {
  const serious = visit.screen(said.text);
  if (serious) {
    showLines(serious);
    return;
  }
  stage.hush();
  // While she is listening to something hard, the cabinet stays quiet.
  if (stage.mood !== 'serious') {
    stage.dropCoin();
    stage.setMood('thinking');
    sound.coin();
  }
  transcript.isTyping = true;
  const normalised = normalise(said.text);
  const embedding = normalised ? await spirits.embed(normalised) : null;
  if (inbox[0] !== said) return; // interrupted
  const reading = visit.read(said.text, embedding);
  const value = reading.wants && await fill(reading.wants, said.text);
  if (inbox[0] !== said) return;
  const { kind, messages, canWhisper } = visit.answer(reading, value);
  stage.setMood(kind === 'gentle' ? 'serious' : 'thinking');
  const whispering = canWhisper ? listenFor(said) : null;
  await speech.say(messages);
  if (whispering) passOn(await whispering, said);
}

/** Has Needle read something out of the message. That takes a moment, so say what she is doing. */
async function fill(blank, text) {
  transcript.explainWait(PONDERING[ponderings % PONDERING.length]);
  ponderings += 1;
  const { value } = await fillBlank(blank, text, (message, tool) => spirits.fill(message, tool), talk.data.BLANKS);
  return value;
}

/** The crisis lines, at once. */
function showLines({ messages }) {
  stage.hush();
  stage.setMood('serious');
  // On a phone the keyboard would cover them.
  if (matchMedia('(pointer: coarse)').matches) page.question.blur();
  speech.say(messages, { isImmediate: true });
}

/** The whisper is an extra. If the spirits say nothing, or fail, the talk goes on without them. */
function listenFor({ text }) {
  return spirits.whisper(text).catch((error) => console.warn('The spirits were cut off.', error));
}

function passOn(whisper, said) {
  // By now the visitor may have said something else, and the spirits have missed their moment.
  if (!whisper || said !== latest) return;
  transcript.addWhisper(whisper);
  stage.whisper(whisper);
  sound.whisper();
}

page.panel.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = page.question.value.trim();
  if (!text || page.question.disabled) return;
  page.question.value = '';
  hear(text);
});

page.plug.addEventListener('click', () => plugIn({ moveFocus: true }));

page.restart.addEventListener('click', () => {
  interrupt();
  transcript.clear();
  stage.setMood('awake');
  announce('Starting over. She has forgotten everything about you.');
  startVisit();
  if (matchMedia('(pointer: fine)').matches) page.question.focus();
});

page.sound.addEventListener('click', () => {
  const isOn = sound.toggle();
  page.sound.setAttribute('aria-pressed', isOn);
  page.sound.textContent = isOn ? 'Sound on' : 'Sound off';
});

$('about-open').addEventListener('click', () => page.about.showModal());

// The crisis check cannot catch everything, so the same lines are always one press away.
$('help-links').append(createLinks(CRISIS.links));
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
