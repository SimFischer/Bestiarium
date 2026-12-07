import { imposition, fillerCount, renderBooklet, sheetsNeeded } from '../js/booklet.js';
const results = document.querySelector('#results'), sandbox = document.querySelector('#sandbox');
if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
  results.textContent = 'Entwicklungstests sind nur auf localhost erlaubt.';
  throw new Error('Tests benötigen einen eigenen lokalen Entwicklungsbrowser.');
}
let passed = 0, failed = 0;
const assert = (value, message = 'Bedingung nicht erfüllt') => { if (!value) throw new Error(message); };
const test = async (name, callback) => { try { await callback(); passed++; results.textContent += `\n✓ ${name}`; } catch (e) { failed++; results.textContent += `\n✗ ${name}: ${e.message}`; } };
const canvas = document.createElement('canvas'); canvas.width = 400; canvas.height = 300;
const ctx = canvas.getContext('2d'); ctx.fillStyle = '#4a7a5a'; ctx.fillRect(0, 0, 400, 300);
const picture = canvas.toDataURL('image/png');
const entry = (name, description, extra = {}) => ({ id: `booklet-dev-${name}`, name, researcher: 'TEST', visible: true, first: { description, image: picture, note: '', phase: '' }, revised: null, ...extra });
const assetBase = new URL('../', location.href).href;
const pagesOf = root => [...root.querySelectorAll('.booklet-page')].filter(page => !page.closest('.booklet-half + .booklet-half')).sort((a, b) => a.dataset.page - b.dataset.page);
const render = (entries, options = {}) => { sandbox.replaceChildren(); return renderBooklet(sandbox, entries, { assetBase, ...options }); };
const long = Array.from({ length: 60 }, (_, i) => `Absatz ${i + 1}: Dieses Testwesen besitzt einen schmalen Kopf mit zwei großen, bernsteinfarbenen Augen.`).join('\n\n');

results.textContent = 'Heft-Funktionstests';
await test('Ausschießen: n = 8 ergibt 8|1, 2|7, 6|3, 4|5', () => {
  assert(JSON.stringify(imposition(8)) === JSON.stringify([{ front: [8, 1], back: [2, 7] }, { front: [6, 3], back: [4, 5] }]), JSON.stringify(imposition(8)));
  const pages = imposition(16).flatMap(sheet => [...sheet.front, ...sheet.back]).sort((a, b) => a - b);
  assert(pages.join() === Array.from({ length: 16 }, (_, i) => i + 1).join(), 'Jede Seite genau einmal');
  let error; try { imposition(10); } catch (e) { error = e; } assert(error, 'n = 10 muss abgelehnt werden');
});
await test('Auffüllen auf ein Vielfaches von 4 mit Rückseite am Ende', () => {
  for (let m = 1; m < 30; m++) assert((m + fillerCount(m) + 1) % 4 === 0 && fillerCount(m) < 4, `m = ${m}`);
});
await test('Papierrechner: kleines Heft braucht halb so viele Drucke', () => {
  assert(sheetsNeeded(12, 27, 'a5') === 81 && sheetsNeeded(12, 27, 'a6') === 42, `${sheetsNeeded(12, 27, 'a5')} / ${sheetsNeeded(12, 27, 'a6')}`);
});
await test('Großes Heft: Bild links auf gerader, Text rechts auf ungerader Seite', () => {
  const entries = [entry('ENTWICKLUNGSBEISPIEL Federwesen', 'Kurzer Text.'), entry('ENTWICKLUNGSBEISPIEL Waldwesen', 'Noch ein kurzer Text.\n\nZweiter Absatz.'), entry('ENTWICKLUNGSBEISPIEL <b>Ohne HTML</b>', 'Text <img src=x onerror=alert(1)>')];
  const { pageCount } = render(entries);
  const pages = pagesOf(sandbox);
  assert(pageCount === pages.length && pageCount % 4 === 0, `Seitenzahl ${pageCount}`);
  assert(pages[0].classList.contains('booklet-cover') && pages[0].querySelector('img').src.includes('federhain-book'), 'Umschlag mit Buchbild');
  assert(!pages[0].textContent.includes('Klasse'), 'Kein Klassenname auf dem Umschlag');
  assert(pages[1].textContent.includes('Prof. Elian Federhain'), 'Vorwort mit Unterschrift');
  const toc = [...pages[2].querySelectorAll('li')].map(li => [li.firstChild.textContent, Number(li.lastChild.textContent)]);
  toc.forEach(([name, number], index) => {
    const art = pages[number - 1], words = pages[number];
    assert(number % 2 === 0, `${name} beginnt nicht auf gerader Seite`);
    assert(art.classList.contains('booklet-art') && art.querySelector('img') && art.querySelector('h2').textContent === name, `Bildseite von ${name}`);
    assert(words.classList.contains('booklet-words') && words.querySelector('.booklet-text').textContent === entries[index].first.description, `Textseite von ${name}`);
  });
  assert(!sandbox.querySelector('b, [onerror]'), 'Texte nur als textContent');
  const back = pages.at(-1);
  assert(back.classList.contains('booklet-back') && back.textContent.includes('Ehrenforscherin / zum Ehrenforscher des Bestiariums') && back.querySelector('.booklet-seal') && back.querySelector('img'), 'Rückseite mit Siegel und Goldflocke');
});
await test('Forschungsnotiz unter dem Text, freier Platz wird zu Notizlinien', () => {
  render([entry('ENTWICKLUNGSBEISPIEL Notiz', 'Kurzer Text.', { first: { description: 'Kurzer Text.', image: picture, note: 'Wenn es glücklich ist, wird der Schwanz buschig.', phase: '' } })]);
  const words = pagesOf(sandbox).find(page => page.classList.contains('booklet-words'));
  const note = words.querySelector('.booklet-note');
  assert(note && note.textContent.includes('Forschungsnotiz') && note.textContent.includes('Schwanz buschig'), 'Notiz fehlt');
  assert(note.getBoundingClientRect().top > words.querySelector('.booklet-text').getBoundingClientRect().top, 'Notiz nicht unter dem Text');
  const lines = words.querySelector('.booklet-lines');
  assert(lines && lines.getBoundingClientRect().height > 100, 'Keine Notizlinien im freien Platz');
  assert(lines.getBoundingClientRect().bottom <= words.getBoundingClientRect().bottom, 'Linien ragen heraus');
});
await test('Bögen: A5 auf A4 quer, Vorderseite n|1, Rückseite 2|n−1', () => {
  const { pageCount } = render([entry('ENTWICKLUNGSBEISPIEL Eins', 'Text.')]);
  const sheets = [...sandbox.querySelectorAll('.booklet-sheet')];
  assert(sheets.length === pageCount / 2, 'Zwei Blattseiten je Bogen');
  const numbers = sheets.map(sheet => [...sheet.querySelectorAll('.booklet-page')].map(page => Number(page.dataset.page)));
  assert(numbers[0].join() === `${pageCount},1` && numbers[1].join() === `2,${pageCount - 1}`, JSON.stringify(numbers));
  const sheet = sheets[0].getBoundingClientRect(), page = sheets[0].querySelector('.booklet-page').getBoundingClientRect();
  assert(Math.abs(sheet.width / sheet.height - 297 / 210) < .01 && Math.abs(page.width * 2 - sheet.width) < 2, 'A4 quer mit zwei A5-Hälften');
});
await test('Kleines Heft: zwei gleiche A6-Hefte auf A4 hoch, eine Seite je Wesen', () => {
  const entries = [entry('ENTWICKLUNGSBEISPIEL Eins', 'Kurzer Text.'), entry('ENTWICKLUNGSBEISPIEL Zwei', 'Noch ein Text.')];
  const { pageCount } = render(entries, { format: 'a6' });
  assert(pageCount % 4 === 0 && pageCount === 8, `Seitenzahl ${pageCount}`);
  const sheets = [...sandbox.querySelectorAll('.booklet-sheet')];
  const rect = sheets[0].getBoundingClientRect();
  assert(Math.abs(rect.height / rect.width - 297 / 210) < .01, 'A4 hoch');
  sheets.forEach(sheet => {
    const halves = [...sheet.querySelectorAll('.booklet-half')];
    assert(halves.length === 2, 'Zwei Hefte je Blatt');
    assert(halves.map(half => [...half.children].map(page => page.dataset.page).join()).every((value, _, all) => value === all[0]), 'Ober- und Unterhälfte verschieden');
    const page = halves[0].querySelector('.booklet-page').getBoundingClientRect();
    assert(Math.abs(page.width * 2 - rect.width) < 2 && Math.abs(page.height * 2 - rect.height) < 2, 'A6-Seiten');
  });
  const pages = pagesOf(sandbox);
  const toc = [...pages[2].querySelectorAll('li')].map(li => Number(li.lastChild.textContent));
  toc.forEach((number, index) => {
    const page = pages[number - 1];
    assert(page.classList.contains('booklet-entry') && page.querySelector('img') && page.querySelector('.booklet-text').textContent === entries[index].first.description, `Seite ${number}`);
  });
});
await test('Lange Texte: erst verkleinern, dann Fortsetzungsseite (beide Formate)', () => {
  for (const format of ['a5', 'a6']) {
    render([entry('ENTWICKLUNGSBEISPIEL Lang', long)], { format });
    const pages = pagesOf(sandbox);
    const texts = pages.flatMap(page => [...page.querySelectorAll('.booklet-text')]);
    texts.forEach(text => assert(text.scrollHeight <= text.clientHeight + 1, `${format}: Text abgeschnitten`));
    assert(texts.map(text => text.textContent).join('') === long, `${format}: Fortsetzung unvollständig`);
    const continued = pages.filter(page => page.querySelector('h2')?.textContent === 'ENTWICKLUNGSBEISPIEL Lang (Fortsetzung)');
    assert(continued.length >= 1, `${format}: keine Fortsetzung`);
    if (format === 'a5') continued.forEach(page => assert(page.dataset.page % 2 === 1 && pages[page.dataset.page - 2].querySelector('.booklet-lines'), 'Notizlinien links neben der Fortsetzung'));
  }
});
await test('Fassung: überarbeitet als Voreinstellung, erste Fassung wählbar', () => {
  const both = entry('ENTWICKLUNGSBEISPIEL Fassungen', 'Erste Fassung.', { revised: { description: 'Überarbeitete Fassung.', image: null, note: '', phase: 'Überarbeitet' } });
  render([both]);
  assert(sandbox.querySelector('.booklet-text').textContent === 'Überarbeitete Fassung.' && sandbox.querySelector('.booklet-art img'), 'Überarbeitung mit Bild der ersten Fassung');
  render([both], { version: 'first' });
  assert(sandbox.querySelector('.booklet-text').textContent === 'Erste Fassung.', 'Erste Fassung');
});
await test('Eltern-PDF: A5-Seiten der Reihe nach, ohne Ausschießen und Auffüllseiten', () => {
  const entries = [entry('ENTWICKLUNGSBEISPIEL Eins', 'Kurzer Text.'), entry('ENTWICKLUNGSBEISPIEL Zwei', 'Noch ein Text.')];
  const { pageCount } = render(entries, { format: 'read' });
  const sheets = [...sandbox.querySelectorAll('.booklet-sheet')];
  assert(sheets.length === pageCount, 'Nicht eine Seite je Druckseite');
  sheets.forEach((sheet, index) => {
    const pages = sheet.querySelectorAll('.booklet-page');
    assert(pages.length === 1 && Number(pages[0].dataset.page) === index + 1, `Reihenfolge bei Seite ${index + 1}`);
    const box = sheet.getBoundingClientRect(), page = pages[0].getBoundingClientRect();
    assert(Math.abs(box.height / box.width - 210 / 148) < .01 && Math.abs(page.width - box.width) < 1, 'Kein A5 hoch');
  });
  assert(!sandbox.querySelector('.booklet-blank'), 'Auffüllseiten im Eltern-PDF');
  assert(sheets[0].querySelector('.booklet-cover') && sheets.at(-1).querySelector('.booklet-back'), 'Umschlag vorne, Ernennung hinten');
  const art = sandbox.querySelector('.booklet-art');
  assert(art.dataset.page % 2 === 0 && sandbox.querySelector(`[data-page="${Number(art.dataset.page) + 1}"]`).classList.contains('booklet-words'), 'Bild und Text nicht nebeneinander');
});
sandbox.replaceChildren();
results.textContent += `\n\n${passed} bestanden, ${failed} fehlgeschlagen.`;
document.title = `${failed ? 'FEHLER' : 'OK'} – ${passed} Hefttests`;
