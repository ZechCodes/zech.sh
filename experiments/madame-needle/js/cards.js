// Builds the printed cards. Everything a visitor or the model wrote goes in as text, never as HTML.

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/** @param {object} card from the Oracle  @param {string} question what the visitor typed */
export function createCard(card, question) {
  const item = element('li', `card card-${card.kind}`);
  const paper = element('article', 'paper');
  // Someone in trouble does not need their words printed back at them.
  if (card.kind !== 'serious') {
    paper.append(element('h2', 'card-title', card.title), element('p', 'card-question', question));
  }
  paper.append(element('p', 'card-text', card.text));
  if (card.links) paper.append(createLinks(card.links));
  item.append(paper);
  return item;
}

/** The crisis lines, for the serious card and the help dialog. */
export function createLinks(links) {
  const list = element('ul', 'card-links');
  for (const { label, href } of links) {
    const link = element('a', '', label);
    link.href = href;
    if (href.startsWith('http')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    const item = element('li');
    item.append(link);
    list.append(item);
  }
  return list;
}

export function addWhisper(item, whisper) {
  const note = element('p', 'card-whisper');
  note.append(element('span', 'card-whisper-label', 'The spirits whisper'), element('q', '', whisper));
  item.querySelector('.paper').append(note);
}
