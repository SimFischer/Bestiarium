import { imposition, fillerCount, renderBooklet } from '../js/booklet.js';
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
const pagesOf = root => [...root.querySelectorAll('.booklet-page')].sort((a, b) => a.dataset.page - b.dataset.page);
const render = (entries, options = {}) => { sandbox.replaceChildren(); return renderBooklet(sandbox, entries, { className: 'Testklasse 5x', assetBase, ...options }); };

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
await test('Doppelseiten: Bild links auf gerader, Text rechts auf ungerader Seite', () => {
  const entries = [entry('ENTWICKLUNGSBEISPIEL Federwesen', 'Kurzer Text.'), entry('ENTWICKLUNGSBEISPIEL Waldwesen', 'Noch ein kurzer Text.\n\nZweiter Absatz.'), entry('ENTWICKLUNGSBEISPIEL <b>Ohne HTML</b>', 'Text <img src=x onerror=alert(1)>')];
  const { pageCount } = render(entries);
  const pages = pagesOf(sandbox);
  assert(pageCount === pages.length && pageCount % 4 === 0, `Seitenzahl ${pageCount}`);
  assert(pages[0].classList.contains('booklet-cover') && pages[0].textContent.includes('Testklasse 5x'), 'Umschlag mit Klassenname');
  assert(pages[1].textContent.includes('Prof. Elian Federhain'), 'Vorwort mit Unterschrift');
  assert(pages[2].classList.contains('booklet-toc'), 'Inhaltsverzeichnis auf Seite 3');
  const toc = [...pages[2].querySelectorAll('li')].map(li => [li.firstChild.textContent, Number(li.lastChild.textContent)]);
  toc.forEach(([name, number], index) => {
    const art = pages[number - 1], words = pages[number];
    assert(number % 2 === 0, `${name} beginnt nicht auf gerader Seite`);
    assert(art.classList.contains('booklet-art') && art.querySelector('img') && art.querySelector('h2').textContent === name, `Bildseite von ${name}`);
    assert(words.classList.contains('booklet-words') && words.querySelector('h2').textContent === name && words.querySelector('.booklet-text').textContent === entries[index].first.description, `Textseite von ${name}`);
  });
  assert(!sandbox.querySelector('b, [onerror]'), 'Texte nur als textContent');
  assert(pages.at(-1).classList.contains('booklet-back') && pages.at(-1).textContent.includes('Ehrenforscherin / Ehrenforscher des Bestiariums'), 'Rückseite mit Siegel');
  assert(pages.some(page => page.textContent.includes('Platz für neue Entdeckungen')), 'Entdeckungsseiten');
});
await test('Bögen in Druckreihenfolge: Vorderseite n|1, Rückseite 2|n−1', () => {
  const { pageCount } = render([entry('ENTWICKLUNGSBEISPIEL Eins', 'Text.')]);
  const sheets = [...sandbox.querySelectorAll('.booklet-sheet')];
  assert(sheets.length === pageCount / 2, 'Zwei Blattseiten je Bogen');
  const numbers = sheets.map(sheet => [...sheet.querySelectorAll('.booklet-page')].map(page => Number(page.dataset.page)));
  assert(numbers[0].join() === `${pageCount},1` && numbers[1].join() === `2,${pageCount - 1}`, JSON.stringify(numbers));
  const sheet = sheets[0].getBoundingClientRect(), page = sheets[0].querySelector('.booklet-page').getBoundingClientRect();
  assert(Math.abs(sheet.width / sheet.height - 297 / 210) < .01 && Math.abs(page.width * 2 - sheet.width) < 2, 'A4 quer mit zwei A5-Hälften');
});
await test('Lange Texte: erst verkleinern, dann Fortsetzungsseite mit Notizlinien', () => {
  const medium = Array.from({ length: 9 }, (_, i) => `Absatz ${i + 1}: Das Testwesen hat dichtes Fell, drei Flügel und lange Krallen an allen vier Füßen.`).join('\n\n');
  const long = Array.from({ length: 60 }, (_, i) => `Absatz ${i + 1}: Dieses Testwesen besitzt einen schmalen Kopf mit zwei großen, bernsteinfarbenen Augen.`).join('\n\n');
  render([entry('ENTWICKLUNGSBEISPIEL Mittel', medium), entry('ENTWICKLUNGSBEISPIEL Lang', long)]);
  const texts = pagesOf(sandbox).flatMap(page => [...page.querySelectorAll('.booklet-text')]);
  texts.forEach(text => assert(text.scrollHeight <= text.clientHeight + 1, 'Text abgeschnitten'));
  texts.forEach(text => assert(parseFloat(text.style.fontSize) >= 10, 'Schrift unter 10 pt'));
  const pages = pagesOf(sandbox);
  const continued = pages.filter(page => page.querySelector('h2')?.textContent === 'ENTWICKLUNGSBEISPIEL Lang (Fortsetzung)');
  assert(continued.length >= 1, 'Keine Fortsetzung');
  continued.forEach(page => {
    const left = pages[page.dataset.page - 2];
    assert(page.dataset.page % 2 === 1 && left.classList.contains('booklet-notes') && left.querySelector('.booklet-lines'), 'Notizlinien links neben der Fortsetzung');
  });
  const full = texts.slice(1).map(text => text.textContent).join('');
  assert(full === long, 'Fortsetzung vollständig und unverändert');
});
await test('Fassung: überarbeitet als Voreinstellung, erste Fassung wählbar', () => {
  const both = entry('ENTWICKLUNGSBEISPIEL Fassungen', 'Erste Fassung.', { revised: { description: 'Überarbeitete Fassung.', image: null, note: '', phase: 'Überarbeitet' } });
  render([both]);
  assert(sandbox.querySelector('.booklet-text').textContent === 'Überarbeitete Fassung.' && sandbox.querySelector('.booklet-art img'), 'Überarbeitung mit Bild der ersten Fassung');
  render([both], { version: 'first' });
  assert(sandbox.querySelector('.booklet-text').textContent === 'Erste Fassung.', 'Erste Fassung');
});
sandbox.replaceChildren();
results.textContent += `\n\n${passed} bestanden, ${failed} fehlgeschlagen.`;
document.title = `${failed ? 'FEHLER' : 'OK'} – ${passed} Hefttests`;
