import { readCollection } from './collection-store.js';
import { paginateText } from './text-pages.js';
import { finaleDialogs } from './progress.js';
import { finaleConfig } from './data.js';

export const bookletTitle = 'Das Buch der entdeckten Wesen';
const FONT_SIZES = [12, 11.5, 11, 10.5, 10];
const TOC_LINES = 22;

// Falzheft: Bogen i trägt vorne n−2i | 1+2i und hinten 2+2i | n−1−2i (Seitenzahlen ab 1, n durch 4 teilbar).
export function imposition(n) {
  if (n % 4) throw new Error('Die Seitenzahl eines Falzhefts muss durch 4 teilbar sein.');
  return Array.from({ length: n / 4 }, (_, i) => ({ front: [n - 2 * i, 1 + 2 * i], back: [2 + 2 * i, n - 1 - 2 * i] }));
}
// Leere Entdeckungsseiten vor der Rückseite, bis die Gesamtzahl ein Vielfaches von 4 ist.
export const fillerCount = pagesBeforeBack => (4 - ((pagesBeforeBack + 1) % 4)) % 4;

// Pfade relativ zum Modul, unabhängig davon, welche Seite die Druckansicht öffnet.
const appBase = new URL('../', import.meta.url).href;

export function renderBooklet(root, entries, { className = '', version = 'revised', assetBase = appBase } = {}) {
  const doc = root.ownerDocument;
  const el = (tag, text = '', className = '') => {
    const node = doc.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const measure = el('div', '', 'booklet-measure');
  root.append(measure);
  const pages = [];
  function page(kind) {
    const node = el('section', '', `booklet-page booklet-${kind}`);
    measure.append(node);
    pages.push(node);
    return node;
  }
  function lines(parent, count) {
    const area = el('div', '', 'booklet-lines');
    area.style.setProperty('--lines', count);
    parent.append(area);
  }
  function notesPage(title = 'Forschungsnotizen') {
    const node = page('notes');
    node.append(el('h2', title));
    lines(node, 16);
    return node;
  }

  const cover = page('cover');
  const coverImage = el('img');
  coverImage.src = new URL(finaleConfig.images.rider, assetBase).href;
  coverImage.alt = '';
  cover.append(el('p', 'Bestiarium', 'booklet-eyebrow'), el('h1', bookletTitle), coverImage, el('p', className, 'booklet-class'));

  const foreword = page('foreword');
  foreword.append(el('h2', 'Vorwort'), el('p', `${finaleDialogs.federhain[2]} ${finaleDialogs.handover}`), el('p', 'Prof. Elian Federhain', 'booklet-signature'));

  const tocPages = Math.max(1, Math.ceil(entries.length / TOC_LINES));
  const tocLists = Array.from({ length: tocPages }, (_, index) => {
    const node = page('toc');
    node.append(el('h2', index ? 'Inhalt (Fortsetzung)' : 'Inhalt'));
    const list = el('ol');
    node.append(list);
    return list;
  });
  // Jedes Wesen beginnt links auf einer geraden Seite, damit Bild und Text im Heft nebeneinanderstehen.
  if ((pages.length + 1) % 2) notesPage();

  const contents = [];
  entries.forEach(entry => {
    const data = entry[version] || entry.first;
    contents.push([entry.name, pages.length + 1]);
    const art = page('art');
    const frame = el('div', '', 'booklet-picture');
    const image = data.image || entry.first.image;
    if (image) { const img = el('img'); img.src = image; img.alt = ''; frame.append(img); }
    else frame.append(el('p', 'Hier fehlt noch ein Bild.', 'booklet-muted'));
    art.append(frame, el('h2', entry.name));
    const words = page('words');
    words.append(el('h2', entry.name));
    if (entry.researcher) words.append(el('p', `Entdeckt von ${entry.researcher}`, 'booklet-credit'));
    const box = el('p', '', 'booklet-text');
    words.append(box);
    let fitted = false;
    for (const size of FONT_SIZES) {
      box.style.fontSize = `${size}pt`;
      box.textContent = data.description;
      if (box.scrollHeight <= box.clientHeight + 1) { fitted = true; break; }
    }
    if (fitted) return;
    // Auch mit 10 pt zu lang: weitere Doppelseite mit Notizlinien links und der Fortsetzung rechts.
    const first = paginateText(data.description, box, 1)[0];
    let rest = data.description.slice(first.end);
    box.textContent = first.text;
    while (rest) {
      notesPage();
      const more = page('words');
      more.append(el('h2', `${entry.name} (Fortsetzung)`));
      const next = el('p', '', 'booklet-text');
      next.style.fontSize = '10pt';
      more.append(next);
      const slice = paginateText(rest, next, 1)[0];
      next.textContent = slice.text;
      rest = rest.slice(slice.end);
    }
  });
  contents.forEach(([name, number], index) => {
    const item = el('li');
    item.append(el('span', name), el('span', String(number), 'booklet-page-ref'));
    tocLists[Math.floor(index / TOC_LINES)].append(item);
  });
  if (!entries.length) tocLists[0].append(el('li', 'Noch keine sichtbaren Einträge.'));

  for (let i = fillerCount(pages.length); i > 0; i--) {
    const blank = page('blank');
    blank.append(el('h2', 'Platz für neue Entdeckungen'), el('div', '', 'booklet-picture booklet-empty'));
    lines(blank, 7);
  }
  const back = page('back');
  const seal = el('div', '', 'booklet-seal');
  seal.append(el('p', 'Ehrenforscherin / Ehrenforscher des Bestiariums:'), el('p', '________________________', 'booklet-blank-line'));
  back.append(seal);

  pages.forEach((node, index) => {
    node.dataset.page = index + 1;
    if (index && index < pages.length - 1) node.append(el('span', String(index + 1), 'booklet-number'));
  });
  const sheets = el('div', '', 'booklet-sheets');
  imposition(pages.length).forEach((sheet, index) => {
    for (const side of ['front', 'back']) {
      const node = el('div', '', 'booklet-sheet');
      node.dataset.sheet = `${index + 1}-${side}`;
      node.append(el('p', `Bogen ${index + 1} · ${side === 'front' ? 'Vorderseite' : 'Rückseite'} · Seiten ${sheet[side].join(' | ')}`, 'booklet-sheet-label'));
      sheet[side].forEach(number => node.append(pages[number - 1]));
      sheets.append(node);
    }
  });
  measure.replaceWith(sheets);
  return { pageCount: pages.length, sheets };
}

export async function openBooklet(classroom) {
  const view = window.open('', '_blank');
  if (!view) throw new Error('Die Druckansicht wurde blockiert. Bitte Pop-ups für diese Seite erlauben.');
  const entries = (await readCollection(classroom.id)).filter(entry => entry.visible);
  const doc = view.document;
  doc.open();
  doc.write('<!doctype html><html lang="de"><head><meta charset="utf-8"><title></title></head><body class="booklet-window"></body></html>');
  doc.close();
  doc.title = `${bookletTitle} · ${classroom.name}`;
  const style = doc.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('css/booklet.css', appBase).href;
  const loaded = new Promise(resolve => { style.onload = () => resolve(true); style.onerror = () => resolve(false); });
  doc.head.append(style);
  if (!await loaded) {
    doc.body.textContent = 'Die Gestaltung der Druckansicht konnte nicht geladen werden. Bitte die Seite neu laden und erneut versuchen.';
    throw new Error('Die Gestaltung der Druckansicht konnte nicht geladen werden.');
  }
  const hasRevision = entries.some(entry => entry.revised);
  let version = 'revised';
  const controls = doc.createElement('header');
  controls.className = 'booklet-controls';
  const hint = doc.createElement('p');
  hint.textContent = 'Beidseitig drucken, an der kurzen Kante spiegeln. Bögen ineinanderlegen, in der Mitte falten und heften.';
  const choice = doc.createElement('div');
  choice.className = 'booklet-choice';
  const area = doc.createElement('main');
  function draw() {
    area.replaceChildren();
    const { pageCount } = renderBooklet(area, entries, { className: classroom.name, version });
    status.textContent = `${entries.length} Wesen · ${pageCount} Seiten DIN A5 · ${pageCount / 4} Bögen DIN A4 quer`;
  }
  for (const [value, label] of [['first', 'erste Fassung'], ['revised', 'überarbeitete Fassung']]) {
    const option = doc.createElement('button');
    option.type = 'button';
    option.textContent = label;
    option.setAttribute('aria-pressed', String(value === version));
    option.addEventListener('click', () => {
      version = value;
      choice.querySelectorAll('button').forEach(node => node.setAttribute('aria-pressed', String(node === option)));
      draw();
    });
    choice.append(option);
  }
  const print = doc.createElement('button');
  print.type = 'button';
  print.textContent = 'Drucken oder als PDF speichern';
  print.addEventListener('click', () => view.print());
  const status = doc.createElement('p');
  controls.append(hint, choice, print, status);
  if (!hasRevision) choice.append(Object.assign(doc.createElement('span'), { textContent: 'Noch keine Überarbeitungen: Es wird jeweils die erste Fassung gedruckt.' }));
  doc.body.append(controls, area);
  draw();
}
