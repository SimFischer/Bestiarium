import { readCollection } from './collection-store.js';
import { paginateText } from './text-pages.js';
import { finaleDialogs } from './progress.js';
import { finaleConfig } from './data.js';

export const bookletTitle = 'Das Buch der entdeckten Wesen';
// a5: großes Heft, je Wesen eine Doppelseite, A4 quer. a6: kleines Heft, je Wesen eine Seite, zwei gleiche Hefte pro A4 hoch.
// read: A5-Seiten der Reihe nach als PDF für zu Hause.
export const bookletFormats = {
  a5: { label: 'Großes Heft (A5)', fontSizes: [12, 11.5, 11, 10.5, 10], tocLines: 22, minFont: 10, perPrint: 1,
    print: 'DIN A4 quer · beidseitig · an der kurzen Kante spiegeln · Ränder „Keine“ · Skalierung 100 %' },
  a6: { label: 'Kleines Heft (A6, spart Papier)', fontSizes: [10.5, 10, 9.5, 9], tocLines: 13, minFont: 9, perPrint: 2,
    print: 'DIN A4 hoch · beidseitig · an der langen Kante spiegeln · Ränder „Keine“ · Skalierung 100 %' },
  // Zum Verschicken an Eltern: A5-Seiten in Lesereihenfolge, ohne Ausschießen und Falten; zu Hause genügt einseitiger Druck.
  read: { label: 'Für Eltern (PDF, Seiten der Reihe nach)', layout: 'a5', inOrder: true, fontSizes: [12, 11.5, 11, 10.5, 10], tocLines: 22, minFont: 10, perPrint: 1,
    print: 'Ziel „Als PDF speichern“ · Papierformat A5 · Ränder „Keine“ · Skalierung 100 %. Zu Hause auf A4 mit „An Seite anpassen“ drucken, einseitig genügt.' }
};

// Falzheft: Bogen i trägt vorne n−2i | 1+2i und hinten 2+2i | n−1−2i (Seitenzahlen ab 1, n durch 4 teilbar).
export function imposition(n) {
  if (n % 4) throw new Error('Die Seitenzahl eines Falzhefts muss durch 4 teilbar sein.');
  return Array.from({ length: n / 4 }, (_, i) => ({ front: [n - 2 * i, 1 + 2 * i], back: [2 + 2 * i, n - 1 - 2 * i] }));
}
// Leere Entdeckungsseiten vor der Rückseite, bis die Gesamtzahl ein Vielfaches von 4 ist.
export const fillerCount = pagesBeforeBack => (4 - ((pagesBeforeBack + 1) % 4)) % 4;
// Benötigte A4-Blätter (beidseitig) für eine Anzahl Hefte.
export const sheetsNeeded = (pageCount, booklets, format = 'a5') => Math.ceil(booklets / bookletFormats[format].perPrint) * pageCount / 4;

// Pfade relativ zum Modul, unabhängig davon, welche Seite die Druckansicht öffnet.
const appBase = new URL('../', import.meta.url).href;

export function renderBooklet(root, entries, { version = 'revised', format = 'a5', assetBase = appBase } = {}) {
  const doc = root.ownerDocument;
  const settings = bookletFormats[format];
  // Seitengestaltung (a5 oder a6); das Eltern-PDF nutzt die A5-Gestaltung ohne Ausschießen.
  const layout = settings.layout || format;
  const el = (tag, text = '', className = '') => {
    const node = doc.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const image = (src, alt = '') => { const img = el('img'); img.src = src; img.alt = alt; return img; };
  const measure = el('div', '', `booklet-measure booklet-${layout}`);
  root.append(measure);
  const pages = [];
  function page(kind) {
    const node = el('section', '', `booklet-page booklet-${kind}`);
    measure.append(node);
    pages.push(node);
    return node;
  }
  function lines(parent, title) {
    const area = el('div', '', 'booklet-lines');
    if (title) area.append(el('p', title, 'booklet-lines-title'));
    parent.append(area);
    return area;
  }
  function notesPage(title = 'Forschungsnotizen') {
    const node = page('notes');
    node.append(el('h2', title));
    lines(node);
    return node;
  }
  const fits = node => node.scrollHeight <= node.clientHeight + 1;
  // Text mit Forschungsnotiz einpassen: Schrift schrittweise verkleinern, sonst Fortsetzungsseiten.
  function fitText(words, entry, data, frame) {
    const box = el('p', '', 'booklet-text');
    words.append(box);
    let note;
    if (data.note) {
      note = el('div', '', 'booklet-note');
      note.append(el('p', 'Forschungsnotiz', 'booklet-note-title'), el('p', data.note));
      words.append(note);
    }
    // A6: vor einer Fortsetzungsseite erst das Bild verkleinern (52 → 34 mm).
    for (const height of frame ? [52, 43, 34] : [null]) {
      if (height) frame.style.height = `${height}mm`;
      for (const size of settings.fontSizes) {
        box.style.fontSize = `${size}pt`;
        box.textContent = data.description;
        if (fits(box)) return;
      }
    }
    const first = paginateText(data.description, box, 1)[0];
    let rest = data.description.slice(first.end);
    box.textContent = first.text;
    while (rest) {
      if (layout === 'a5') notesPage();
      const more = page('words');
      more.append(el('h2', `${entry.name} (Fortsetzung)`));
      const next = el('p', '', 'booklet-text');
      next.style.fontSize = `${settings.minFont}pt`;
      more.append(next);
      const slice = paginateText(rest, next, 1)[0];
      next.textContent = slice.text;
      rest = rest.slice(slice.end);
    }
  }
  // Freien Platz unter kurzen Texten als Notizlinien nutzen.
  function fillRest(words) {
    const box = words.querySelector('.booklet-text');
    if (!fits(box)) return;
    box.classList.add('booklet-text-fitted');
    const area = lines(words, 'Eigene Beobachtungen');
    if (area.clientHeight < (layout === 'a5' ? 95 : 60)) area.remove();
  }

  const cover = page('cover');
  cover.append(el('p', 'Bestiarium', 'booklet-eyebrow'), el('h1', bookletTitle), image(new URL(finaleConfig.images.book, assetBase).href), el('p', 'Gesammelt von Professor Federhain, Vidi und den Ehrenforscherinnen und Ehrenforschern', 'booklet-subtitle'));

  const foreword = page('foreword');
  foreword.append(el('h2', 'Vorwort'), el('p', `${finaleDialogs.federhain[2]} ${finaleDialogs.handover}`), el('p', 'Prof. Elian Federhain', 'booklet-signature'));

  const tocPages = Math.max(1, Math.ceil(entries.length / settings.tocLines));
  const tocLists = Array.from({ length: tocPages }, (_, index) => {
    const node = page('toc');
    node.append(el('h2', index ? 'Inhalt (Fortsetzung)' : 'Inhalt'));
    const list = el('ol');
    node.append(list);
    return list;
  });
  // A5: Jedes Wesen beginnt links auf einer geraden Seite, damit Bild und Text im Heft nebeneinanderstehen.
  if (layout === 'a5' && (pages.length + 1) % 2) notesPage();

  const contents = [];
  entries.forEach(entry => {
    const data = entry[version] || entry.first;
    const picture = data.image || entry.first.image;
    contents.push([entry.name, pages.length + 1]);
    const frame = el('div', '', 'booklet-picture');
    if (picture) frame.append(image(picture));
    else frame.append(el('p', 'Hier fehlt noch ein Bild.', 'booklet-muted'));
    let words;
    if (layout === 'a5') {
      page('art').append(frame, el('h2', entry.name));
      words = page('words');
      words.append(el('h2', entry.name));
    } else {
      words = page('entry');
      words.append(frame, el('h2', entry.name));
    }
    if (entry.researcher) words.append(el('p', `Entdeckt von ${entry.researcher}`, 'booklet-credit'));
    fitText(words, entry, data, layout === 'a6' ? frame : null);
    fillRest(words);
  });
  contents.forEach(([name, number], index) => {
    const item = el('li');
    item.append(el('span', name), el('span', String(number), 'booklet-page-ref'));
    tocLists[Math.floor(index / settings.tocLines)].append(item);
  });
  if (!entries.length) tocLists[0].append(el('li', 'Noch keine sichtbaren Einträge.'));

  for (let i = settings.inOrder ? 0 : fillerCount(pages.length); i > 0; i--) {
    const blank = page('blank');
    blank.append(el('h2', 'Platz für neue Entdeckungen'), el('div', '', 'booklet-picture booklet-empty'));
    lines(blank);
  }
  const back = page('back');
  const stars = el('div', '', 'booklet-stars');
  stars.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 14; i++) stars.append(el('span', i % 3 ? '✦' : '✧'));
  // Wachssiegel: Perlrand, Ringschrift, aufgeschlagenes Buch, Bänder darunter (feste Grafik, keine Nutzerdaten).
  const seal = el('div', '', 'booklet-seal');
  seal.innerHTML = '<svg viewBox="0 0 120 140" aria-hidden="true"><defs><radialGradient id="booklet-seal-gold" cx=".38" cy=".35"><stop offset="0" stop-color="#fff2c4"/><stop offset=".6" stop-color="#e2b955"/><stop offset="1" stop-color="#b8862c"/></radialGradient><path id="booklet-seal-ring" d="M60 60m-41 0a41 41 0 1 1 82 0a41 41 0 1 1-82 0"/></defs><path d="M47 92 34 138l11-9 7 9 6-44Z M73 92l13 46-11-9-7 9-6-44Z" fill="#8c2f2b"/><circle cx="60" cy="60" r="52" fill="url(#booklet-seal-gold)" stroke="#c99a3a" stroke-width="7" stroke-dasharray="3.5 2.6" stroke-linecap="round"/><circle cx="60" cy="60" r="47" fill="none" stroke="#8a6320" stroke-width="1"/><circle cx="60" cy="60" r="33" fill="none" stroke="#8a6320" stroke-width="1"/><text font-size="8.4" letter-spacing="1.2" fill="#6b4a1c" font-family="Georgia, serif"><textPath href="#booklet-seal-ring">SIEGEL DES BESTIARIUMS ✦ FEDERHAIN ✦</textPath></text><path d="M60 53c-7-5-15-5-21-2v20c6-3 14-3 21 2Zm0 0c7-5 15-5 21-2v20c-6-3-14-3-21 2Z" fill="#fff6dc" stroke="#8a6320" stroke-width="1.2"/><path d="M60 53v20" stroke="#8a6320" stroke-width="1"/><text x="60" y="46" text-anchor="middle" font-size="9" fill="#fff8e1">✦</text></svg>';
  const award = el('div', '', 'booklet-award');
  award.append(el('p', 'Hiermit wird ernannt zur', 'booklet-award-small'), el('p', 'Ehrenforscherin / zum Ehrenforscher des Bestiariums', 'booklet-award-title'), el('p', '', 'booklet-name-line'), el('p', 'Name', 'booklet-award-small'));
  back.append(stars, image(new URL(finaleConfig.images.rider, assetBase).href), seal, award, el('p', 'Prof. Elian Federhain · Vidi', 'booklet-signature'));

  pages.forEach((node, index) => {
    node.dataset.page = index + 1;
    if (index && index < pages.length - 1) node.append(el('span', String(index + 1), 'booklet-number'));
  });
  const sheets = el('div', '', `booklet-sheets booklet-${layout} booklet-${format}`);
  if (settings.inOrder) {
    pages.forEach((node, index) => {
      const single = el('div', '', 'booklet-sheet');
      single.dataset.sheet = String(index + 1);
      single.append(el('p', `Seite ${index + 1}`, 'booklet-sheet-label'), node);
      sheets.append(single);
    });
    measure.replaceWith(sheets);
    return { pageCount: pages.length, sheets };
  }
  imposition(pages.length).forEach((sheet, index) => {
    for (const side of ['front', 'back']) {
      const node = el('div', '', 'booklet-sheet');
      node.dataset.sheet = `${index + 1}-${side}`;
      node.append(el('p', `Bogen ${index + 1} · ${side === 'front' ? 'Vorderseite' : 'Rückseite'} · Seiten ${sheet[side].join(' | ')}`, 'booklet-sheet-label'));
      // A6: Ober- und Unterhälfte tragen dasselbe Heft und werden nach dem Druck durchgeschnitten.
      for (let copy = 0; copy < settings.perPrint; copy++) {
        const half = el('div', '', 'booklet-half');
        sheet[side].forEach(number => half.append(copy ? pages[number - 1].cloneNode(true) : pages[number - 1]));
        node.append(half);
      }
      sheets.append(node);
    }
  });
  measure.replaceWith(sheets);
  return { pageCount: pages.length, sheets };
}

function foldGuide(doc, format) {
  const details = doc.createElement('details');
  details.className = 'booklet-guide';
  const summary = doc.createElement('summary');
  summary.textContent = format === 'read' ? 'So geht das PDF an die Eltern' : 'Faltanleitung: So wird daraus ein Heft';
  const list = doc.createElement('ol');
  if (format === 'read') {
    [
      '„Drucken oder als PDF speichern“ anklicken, als Ziel „Als PDF speichern“ und Papierformat A5 wählen, speichern.',
      'Die PDF-Datei an die Eltern schicken (z. B. über den Schul-Messenger). Auf Handy, Tablet oder Computer lässt sie sich wie ein Buch lesen.',
      'Zu Hause: einfach ausdrucken, einseitig genügt. Auf A4 mit „An Seite anpassen“ drucken.',
      'Die Blätter der Reihe nach links heften oder in einen Schnellhefter legen – kein Falten nötig.'
    ].forEach(step => { const item = doc.createElement('li'); item.textContent = step; list.append(item); });
    details.append(summary, list);
    details.open = true;
    return details;
  }
  const steps = format === 'a5' ? [
    'Drucken mit den Einstellungen oben. Jeder Bogen ist ein A4-Blatt mit zwei Heftseiten auf jeder Seite.',
    'Jeden Bogen einzeln in der Mitte falten, sodass die Vorderseite (in der Vorschau „Vorderseite“) außen liegt.',
    'Die gefalteten Bögen ineinanderstecken: Bogen 1 (mit dem Titelbild) außen, Bogen 2 hinein, dann Bogen 3 und so weiter.',
    'Kontrollieren: Titelbild vorne, die Seitenzahlen laufen der Reihe nach.',
    'In der Mitte mit zwei Heftklammern heften (Heftgerät mit langem Arm oder auf einem Radiergummi heften und die Klammern umbiegen).'
  ] : [
    'Drucken mit den Einstellungen oben. Auf jedem A4-Blatt steht oben und unten dasselbe Heft.',
    'Den ganzen Stapel waagerecht in der Mitte durchschneiden (Papierschneider, gestrichelte Linie). So entstehen zwei gleiche Stapel – je ein Heft.',
    'Jedes halbe Blatt einzeln in der Mitte falten, sodass die Vorderseite außen liegt.',
    'Die gefalteten Blätter ineinanderstecken: Bogen 1 (mit dem Titelbild) außen, Bogen 2 hinein und so weiter. Titelbild vorne, Seitenzahlen der Reihe nach.',
    'In der Mitte mit zwei Heftklammern heften.'
  ];
  steps.forEach(step => { const item = doc.createElement('li'); item.textContent = step; list.append(item); });
  // Skizze: drei gefaltete Bögen, ineinandergesteckt, Heftklammern im Falz.
  const sketch = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  sketch.setAttribute('viewBox', '0 0 260 110');
  sketch.setAttribute('class', 'booklet-sketch');
  sketch.setAttribute('role', 'img');
  sketch.setAttribute('aria-label', 'Skizze: gefaltete Bögen werden ineinandergesteckt und in der Mitte geheftet');
  sketch.innerHTML = '<path d="M20 20 L110 35 L200 20" fill="none" stroke="#7a5a35" stroke-width="3"/><path d="M30 34 L110 47 L190 34" fill="none" stroke="#a17b45" stroke-width="3"/><path d="M40 48 L110 59 L180 48" fill="none" stroke="#c9a25a" stroke-width="3"/><text x="10" y="16" font-size="10" fill="#5a3a1c">Bogen 1 außen</text><text x="150" y="70" font-size="10" fill="#5a3a1c">Bogen 3 innen</text><line x1="110" y1="30" x2="110" y2="62" stroke="#5a3a1c" stroke-width="1" stroke-dasharray="3 3"/><rect x="104" y="75" width="12" height="4" fill="#777"/><rect x="104" y="88" width="12" height="4" fill="#777"/><text x="122" y="88" font-size="10" fill="#5a3a1c">2 Heftklammern im Falz</text>';
  details.append(summary, list, sketch);
  details.open = true;
  return details;
}

export async function openBooklet(classroom) {
  const view = window.open('', '_blank');
  if (!view) throw new Error('Die Druckansicht wurde blockiert. Bitte Pop-ups für diese Seite erlauben.');
  const entries = (await readCollection(classroom.id)).filter(entry => entry.visible);
  const doc = view.document;
  doc.open();
  doc.write('<!doctype html><html lang="de"><head><meta charset="utf-8"><title></title></head><body class="booklet-window"></body></html>');
  doc.close();
  doc.title = bookletTitle;
  const style = doc.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('css/booklet.css', appBase).href;
  const loaded = new Promise(resolve => { style.onload = () => resolve(true); style.onerror = () => resolve(false); });
  doc.head.append(style);
  if (!await loaded) {
    doc.body.textContent = 'Die Gestaltung der Druckansicht konnte nicht geladen werden. Bitte die Seite neu laden und erneut versuchen.';
    throw new Error('Die Gestaltung der Druckansicht konnte nicht geladen werden.');
  }
  let version = 'revised', format = 'a5', pageCount = 0;
  const make = (tag, text = '', className = '') => { const node = doc.createElement(tag); node.textContent = text; if (className) node.className = className; return node; };
  const controls = make('header', '', 'booklet-controls');
  const area = doc.createElement('main');
  const status = make('p', '', 'booklet-status');
  const settingsLine = make('p', '', 'booklet-settings');
  const guideSlot = make('div');
  const copiesLabel = make('label', 'Anzahl Hefte ', 'booklet-copies');
  const copies = doc.createElement('input');
  copies.type = 'number'; copies.min = '1'; copies.max = '200'; copies.value = '27';
  copiesLabel.append(copies);
  const paper = make('p', '', 'booklet-paper');
  function updatePaper() {
    copiesLabel.hidden = format === 'read';
    if (format === 'read') { paper.textContent = `Ein PDF mit ${pageCount} Seiten für alle Familien – in der Schule wird nichts gedruckt.`; return; }
    const count = Math.max(1, Math.min(200, Number(copies.value) || 1));
    const prints = Math.ceil(count / bookletFormats[format].perPrint);
    paper.textContent = `${count} Hefte: ${prints}× drucken · zusammen ${sheetsNeeded(pageCount, count, format)} A4-Blätter beidseitig. Tipp: Schwarzweiß-Druck spart Farbe, die Bilder bleiben erkennbar.`;
  }
  function draw() {
    area.replaceChildren();
    ({ pageCount } = renderBooklet(area, entries, { version, format }));
    status.textContent = format === 'read' ? `${entries.length} Wesen · ${pageCount} Seiten A5 in Lesereihenfolge` : `${entries.length} Wesen · ${pageCount} Heftseiten · ${pageCount / 4} A4-Blätter je Druck${format === 'a6' ? ' (ergibt 2 Hefte)' : ''}`;
    settingsLine.textContent = `${format === 'read' ? 'Speichern' : 'Druckeinstellungen'}: ${bookletFormats[format].print}`;
    guideSlot.replaceChildren(foldGuide(doc, format));
    updatePaper();
  }
  function group(options, current, change) {
    const box = make('div', '', 'booklet-choice');
    options.forEach(([value, label]) => {
      const option = make('button', label);
      option.type = 'button';
      option.setAttribute('aria-pressed', String(value === current));
      option.addEventListener('click', () => {
        box.querySelectorAll('button').forEach(node => node.setAttribute('aria-pressed', String(node === option)));
        change(value);
        draw();
      });
      box.append(option);
    });
    return box;
  }
  const formats = group(Object.entries(bookletFormats).map(([key, value]) => [key, value.label]), format, value => { format = value; });
  const versions = group([['first', 'erste Fassung'], ['revised', 'überarbeitete Fassung']], version, value => { version = value; });
  if (!entries.some(entry => entry.revised)) versions.append(make('span', 'Noch keine Überarbeitungen: Es wird jeweils die erste Fassung gedruckt.'));
  const print = make('button', 'Drucken oder als PDF speichern', 'booklet-print');
  print.type = 'button';
  print.addEventListener('click', () => view.print());
  copies.addEventListener('input', updatePaper);
  controls.append(formats, versions, print, status, settingsLine, copiesLabel, paper, guideSlot);
  doc.body.append(controls, area);
  draw();
}
