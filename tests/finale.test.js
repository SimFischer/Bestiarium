if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) throw new Error('Nur lokale Entwicklung');
const { validateState, importState, getState, activeClass, updateClass, newClass } = await import('../js/state.js');
const { milestones, vidiDialogs, federhainClues, applyMilestone } = await import('../js/progress.js');
const { regions, finaleConfig } = await import('../js/data.js');
const { collectionTitleFor } = await import('../js/collection.js');
const original = JSON.stringify(getState());
// Wie in quiet-book.test.js: Einstieg vor dem Start der App als erledigt markieren.
updateClass(c => { c.introCompleted = true; c.seenVidiDialogs = vidiDialogs.map(d => d.id); });
const { finale, navigate } = await import('../js/app.js');
const result = Object.assign(document.createElement('pre'), { id: 'finale-result' });
Object.assign(result.style, { position: 'fixed', bottom: '0', left: '0', maxWidth: '90vw', whiteSpace: 'pre-wrap', zIndex: '10', background: '#211a14', color: '#f5e4c5', margin: 0, padding: '8px' });
document.body.append(result);
const checks = [];
const assert = (test, message) => { if (!test) throw new Error(message); };
const tick = ms => new Promise(resolve => setTimeout(resolve, ms));
const until = async (predicate, message, limit = 200) => { for (let i = 0; i < limit; i++) { if (predicate()) return; await tick(100); } throw new Error(`Zeitüberschreitung: ${message}`); };
const finaleDialog = () => document.querySelector('.finale-dialog');
const clickIn = (root, label) => { const node = [...root.querySelectorAll('button')].find(b => b.textContent === label); assert(node, `Fehlt: ${label}`); node.click(); };
try {
  const ids = milestones.map(m => m.id);
  const z = ids.indexOf('zuckerdornechse-documented');
  assert(z >= 0 && ['goldflocke-documented', 'muschelfuchs-documented', 'federhain-found'].every((id, i, list) => ids.indexOf(id) > z && (!i || ids.indexOf(id) > ids.indexOf(list[i - 1]))), 'Neue Meilensteine fehlen oder stehen falsch');
  checks.push('Meilensteine M10–M12 nach der Zuckerdornechse');

  const north = regions.find(r => r.id === 'north'), coast = regions.find(r => r.id === 'coast');
  assert(north && coast && north.vidiDialog === 'region-north' && coast.vidiDialog === 'region-coast', 'Regionen fehlen');
  const { hut } = finaleConfig;
  assert(hut.x >= coast.x && hut.x <= coast.x + coast.width && hut.y >= coast.y && hut.y <= coast.y + coast.height, 'Hütte liegt nicht in der Küstenregion');
  const classroom = newClass('Testklasse Finale');
  applyMilestone(classroom, 'goldflocke-documented', true);
  assert(classroom.unlockedRegions.includes('north') && classroom.discoveredFederhainClues.includes('north'), 'Goldflocke schaltet Schneeberge nicht frei');
  applyMilestone(classroom, 'muschelfuchs-documented', true);
  assert(classroom.unlockedRegions.includes('coast') && classroom.discoveredFederhainClues.includes('coast'), 'Muschelfuchs schaltet Küste nicht frei');
  assert(collectionTitleFor(classroom) === 'Das Buch der unentdeckten Wesen', 'Titel vor dem Finale');
  applyMilestone(classroom, 'federhain-found', true);
  assert(classroom.unlockedFeatures.includes('classBooklet') && classroom.discoveredFederhainClues.includes('found'), 'Finale schaltet Heft nicht frei');
  assert(collectionTitleFor(classroom) === 'Das Buch der entdeckten Wesen', 'Titel nach dem Finale');
  assert(federhainClues.find(c => c.id === 'found').text.includes('Nebel'), 'Hinweis „Federhain ist zurück“ fehlt');
  checks.push('Regionen, Hinweise, Heft-Freischaltung und Titelwechsel');

  const old = JSON.parse(original);
  old.classes.forEach(c => {
    c.completedMilestones = c.completedMilestones.filter(id => !['goldflocke-documented', 'muschelfuchs-documented', 'federhain-found'].includes(id));
    c.unlockedRegions = c.unlockedRegions.filter(id => !['north', 'coast'].includes(id));
    c.unlockedFeatures = c.unlockedFeatures.filter(id => id !== 'classBooklet');
    c.discoveredFederhainClues = c.discoveredFederhainClues.filter(id => !['north', 'coast', 'found'].includes(id));
    c.seenVidiDialogs = c.seenVidiDialogs.filter(id => !['research-goldflocke', 'research-muschelfuchs', 'research-federhain', 'region-north', 'region-coast', 'finale-federhain'].includes(id));
  });
  assert(validateState(old).classes.length === old.classes.length, 'Alter Spielstand lädt nicht');
  checks.push('Alte Spielstände ohne neue Meilensteine laden');

  // Zuerst ohne Bilder: Pfade vorübergehend auf nicht vorhandene Dateien setzen.
  const realImages = { ...finaleConfig.images };
  Object.keys(finaleConfig.images).forEach(key => { finaleConfig.images[key] = `assets/story/entwicklung-fehlt-${key}.webp`; });
  // Alle Meilensteine abschließen; nur das Finale ist noch ungesehen. Es startet dann von selbst.
  updateClass(c => {
    c.introCompleted = true;
    milestones.forEach(m => applyMilestone(c, m.id, true));
    c.seenVidiDialogs = vidiDialogs.map(d => d.id).filter(id => id !== 'finale-federhain');
  });
  await until(() => document.querySelector('.finale-controls'), 'Finale startet nicht automatisch');
  assert(document.querySelector('.world-scene .finale-layer'), 'Finale nicht auf der Weltkarte');
  assert(document.querySelector('#collection-open').textContent === 'Buch der entdeckten Wesen', 'Kopfzeile nicht umbenannt');
  checks.push('Finale startet nach M12 auf der Weltkarte');
  clickIn(document.querySelector('.finale-controls'), 'Überspringen');
  await until(() => finaleDialog()?.open, 'Dialog nach dem Überspringen fehlt');
  const dialog = finaleDialog();
  assert(dialog.querySelector('h2').textContent === 'Professor Federhain', 'Titel „Professor Federhain“ fehlt');
  assert(dialog.querySelector('.finale-placeholder')?.textContent.includes('entwicklung-fehlt-rider'), 'Kein Platzhalter für fehlendes Bild');
  assert(dialog.classList.contains('finale-riding'), 'Erster Dialog nicht mit der Goldflocke');
  for (let i = 0; i < 4; i++) {
    await until(() => dialog.querySelector('.vidi-actions button'), 'Weiter fehlt');
    clickIn(dialog, 'Weiter');
    await tick(150);
  }
  await until(() => dialog.querySelector('h2').textContent === 'Vidi', 'Vidis Schlusswort fehlt');
  assert(dialog.textContent.includes('Willkommen zurück, Professor!'), 'Schlusstext fehlt');
  assert([...dialog.querySelectorAll('button')].some(b => b.textContent === 'Buch der entdeckten Wesen als Heft drucken'), 'Druckknopf fehlt');
  clickIn(dialog, 'Zur Station');
  await until(() => !finale.running(), 'Finale endet nicht');
  assert(activeClass().seenVidiDialogs.includes('finale-federhain'), 'Finale nicht als gesehen gespeichert');
  assert(!document.querySelector('.finale-layer, .finale-caption, .finale-camera'), 'Finale-Ebenen bleiben zurück');
  checks.push('Finale ohne Bilder: Platzhalter, Dialoge auf Klick, Druckknopf, sauberes Ende');

  Object.assign(finaleConfig.images, realImages);
  finale.start();
  await until(() => document.querySelector('.finale-controls'), 'Wiederholung startet nicht');
  await until(() => document.querySelector('.finale-rider img'), 'Reiterbild fehlt');
  clickIn(document.querySelector('.finale-controls'), 'Überspringen');
  await until(() => finaleDialog()?.open && finaleDialog().querySelector('.finale-portrait img'), 'Porträt fehlt');
  assert(!finaleDialog().querySelector('.finale-placeholder'), 'Platzhalter trotz vorhandenem Bild');
  assert(finaleDialog().querySelector('img').src.includes('federhain-goldflocke'), 'Erster Dialog zeigt nicht Federhain auf der Goldflocke');
  clickIn(finaleDialog(), 'Weiter'); await tick(300);
  assert(finaleDialog().querySelector('img').src.includes('federhain-goldflocke'), 'Zweiter Dialog zeigt nicht die Goldflocke');
  clickIn(finaleDialog(), 'Weiter'); await until(() => finaleDialog().querySelector('img')?.src.includes('federhain-fullbody'), 'Dritter Dialog zeigt nicht Federhain stehend');
  clickIn(finaleDialog(), 'Weiter'); await tick(150);
  await until(() => finaleDialog().querySelector('.finale-book-image img'), 'Buchbild fehlt');
  finaleDialog().dispatchEvent(new Event('cancel', { cancelable: true }));
  await until(() => !finale.running(), 'Wiederholung endet nicht');
  checks.push('Finale mit den echten Bildern: Reiter, Porträt und Buch geladen');

  document.querySelector('#app-title').click();
  await until(() => document.querySelector('#teacher-dialog').open && document.querySelector('.collection-manager button'), 'Lehrkraftmodus öffnet nicht');
  const teacher = document.querySelector('#teacher-content');
  assert(teacher.textContent.includes('Federhain ist zurück!'), 'Federhains Spur nicht aktualisiert');
  assert([...teacher.querySelectorAll('button')].some(b => b.textContent === 'Finale erneut abspielen'), 'Wiederholen fehlt');
  await until(() => [...teacher.querySelectorAll('button')].some(b => b.textContent === 'Als Heft drucken' && !b.disabled), 'Heftknopf nicht aktiv');
  document.querySelector('#teacher-dialog').close();
  await tick(300);
  assert(!finale.running(), 'Gesehenes Finale startet erneut');
  checks.push('Lehrkraftmodus: Federhain ist zurück, Wiederholen und Heft drucken');

  updateClass(c => { applyMilestone(c, 'federhain-found', false); });
  assert(!activeClass().unlockedFeatures.includes('classBooklet'), 'Zurücksetzen nimmt Heft nicht zurück');
  checks.push('M12 zurücksetzen nimmt die Freischaltung zurück');
  document.title = `OK: ${checks.length} Finale-Prüfungen`;
} catch (error) {
  document.title = `FEHLER nach ${checks.length}: ${error.message}`;
} finally {
  navigate('station');
  importState(original);
  result.textContent = `${document.title}\n${checks.join('\n')}`;
}
