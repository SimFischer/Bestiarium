import { roomPhases, hotspots, animals, features, expeditions, generatorConfig, mapConfig } from './data.js';
import { activeClass, subscribe, getStorageWarning, bookUnlocked } from './state.js';
import { initTeacher } from './teacher.js';
import { renderCollection, collectionTitleFor } from './collection.js';
import { createFinale } from './finale.js';
import { openBooklet } from './booklet.js';
import { initIntro } from './intro.js';
import { renderBestiary } from './bestiary.js';
import { renderMap, renderExpedition } from './world.js';
import { element, button } from './ui.js';
import { initVidiDialogs } from './story.js';
import { createGenerator } from './generator.js';
import { createGeneratorBuilder } from './generator-builder.js';
import { initFullscreen } from './fullscreen.js';
import { initPresentation } from './presentation.js';
import { initLayout } from './layout.js';
import { clearBookChrome, appendBookOption } from './book-chrome.js';
import { criticalImages, backgroundImages, preloadImages, decodeImage } from './images.js';

await preloadImages(criticalImages(activeClass().roomPhase));

const dialog = document.querySelector('#view-dialog');
const content = document.querySelector('#view-content');
const stationAction = element('div', '', 'station-action');
document.querySelector('#hotspots').append(stationAction);
let currentView = '';
let selectedId = null;
let detailId = null;
let noticeTimer;
let viewRevision = 0;
function prepareView(focus = false, readiness) {
  const revision = ++viewRevision;
  dialog.classList.add('view-loading');
  dialog.setAttribute('aria-busy', 'true');
  content.inert = true;
  return Promise.all([readiness, ...[...content.querySelectorAll('img')].map(decodeImage)]).then(() => {
    if (revision !== viewRevision) return false;
    dialog.classList.remove('view-loading');
    dialog.removeAttribute('aria-busy');
    content.inert = false;
    if (focus && dialog.open && !document.querySelector('#teacher-dialog[open], .vidi-dialog[open]')) content.querySelector('button')?.focus();
    return true;
  });
}
function notify(message) {
  clearTimeout(noticeTimer);
  const feedback = document.querySelector('#teacher-dialog .dialog-notice');
  if (!feedback) return;
  feedback.textContent = message;
  feedback.hidden = false;
  noticeTimer = setTimeout(() => {
    feedback.hidden = true;
  }, 9000);
}
const images = roomPhases.map(phase => {
  const img = element('img');
  img.src = phase.image;
  img.alt = `Forschungsstation · ${phase.name}`;
  img.draggable = false;
  img.addEventListener('error', () => notify(`Raumgrafik für Phase ${phase.id} konnte nicht geladen werden.`));
  document.querySelector('#room-images').append(img);
  return img;
});
export function navigate(view, id = null, detail = null) {
  generator.cancel();
  builder.cancel();
  if (view === 'station') { viewRevision++; dialog.close(); return; }
  currentView = view;
  selectedId = id;
  detailId = detail;
  content.replaceChildren();
  const readiness = renderView();
  const prepared = prepareView(dialog.open, readiness);
  if (view === 'world-map') prepared.then(ready => {
    if (ready && currentView === view && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      content.querySelector('.world-scene')?.animate([{ opacity: .5, scale: '.992' }, { opacity: 1, scale: '1' }], { duration: 320, easing: 'ease-out' });
    }
  });
  if (!dialog.open) dialog.showModal();
  messages.check();
  return prepared;
}
const buttons = hotspots.map(hotspot => {
  const button = element('button', '', 'hotspot');
  button.type = 'button';
  Object.assign(button.style, { left: `${hotspot.x}%`, top: `${hotspot.y}%`, width: `${hotspot.width}%`, height: `${hotspot.height}%` });
  button.addEventListener('click', () => {
    const classroom = activeClass();
    const book = animals.find(entry => entry.id === hotspot.bookId);
    if ((hotspot.feature && !classroom.unlockedFeatures.includes(hotspot.feature)) || (book && !bookUnlocked(classroom, book))) return;
    navigate(hotspot.id, hotspot.bookId);
  });
  document.querySelector('#hotspots').append(button);
  return { button, hotspot };
});
function renderView() {
  const classroom = activeClass();
  const heading = document.querySelector('#view-title');
  clearBookChrome(content);
  dialog.querySelector('.dialog-heading .book-tools')?.remove();
  dialog.classList.toggle('book-dialog', currentView === 'bestiary' && selectedId !== 'classBestiary');
  dialog.classList.toggle('collection-dialog', currentView === 'collection' || (currentView === 'bestiary' && selectedId === 'classBestiary'));
  dialog.classList.toggle('landscape-dialog', ['world-map', 'expedition'].includes(currentView));
  dialog.classList.toggle('map-dialog', currentView === 'world-map');
  dialog.classList.toggle('generator-dialog', currentView === 'generator');
  if (currentView === 'collection' || (currentView === 'bestiary' && selectedId === 'classBestiary' && classroom.unlockedBestiaryEntries.includes('classBestiary'))) {
    heading.textContent = collectionTitleFor(classroom);
    return renderCollection(content, classroom.id, { onEdit: id => openTeacher(id), title: collectionTitleFor(classroom) });
  } else if (currentView === 'bestiary') {
    renderBestiary(content, classroom, selectedId, detailId, navigate);
    const tools = element('div', '', 'book-tools');
    const hasAction = messages.renderAction(tools, 'bestiary');
    content.classList.toggle('has-presentation-action', hasAction);
    if (hasAction) appendBookOption(content, tools);
  } else if (currentView === 'world-map') {
    heading.textContent = 'Weltkarte';
    renderMap(content, classroom, navigate);
    // Goldflocke, Muschelfuchs und Finale lassen sich direkt auf der Karte bestätigen.
    const scene = content.querySelector('.world-scene');
    scene.querySelector('.map-action')?.remove();
    const tools = element('div', '', 'map-action');
    if (!finale.running() && messages.renderAction(tools, 'world-map')) scene.append(tools);
  } else if (currentView === 'expedition') {
    heading.textContent = expeditions.find(e => e.id === selectedId)?.title || 'Expedition';
    renderExpedition(content, classroom, selectedId, navigate);
  } else if (currentView === 'generator') {
    if (!classroom.unlockedFeatures.includes('generator')) { generator.cancel(); builder.cancel(); dialog.close(); return; }
    heading.textContent = 'Tierwesen-Generator';
    const mode = selectedId === 'builder' ? 'builder' : 'traits';
    const readiness = mode === 'builder' ? builder.render(content, classroom) : generator.render(content, classroom);
    const top = content.querySelector('.generator-topline');
    if (!top.querySelector('.generator-modes')) {
      const modes = element('nav', '', 'generator-modes');
      modes.setAttribute('aria-label', 'Generatormodus');
      [['traits', 'Eigenschaften erzeugen'], ['builder', 'Tierwesen zusammensetzen']].forEach(([id, label]) => {
        const choice = button(label, () => { if (id !== mode) navigate('generator', id); });
        choice.setAttribute('aria-pressed', String(id === mode));
        modes.append(choice);
      });
      top.querySelector('p').replaceWith(modes);
    }
    return readiness;
  } else {
    content.replaceChildren();
    const feature = features.find(f => f.id === currentView);
    if (!feature) return;
    heading.textContent = feature.name;
    if (classroom.unlockedFeatures.includes(feature.id)) content.append(element('p', feature.description, 'intro'));
  }
}
function render() {
  const classroom = activeClass();
  decodeImage(images[classroom.roomPhase]).then(ready => {
    if (!ready || activeClass().id !== classroom.id || activeClass().roomPhase !== classroom.roomPhase) return;
    images.forEach((img, index) => {
      const active = index === classroom.roomPhase;
      img.classList.toggle('active', active);
      img.setAttribute('aria-hidden', String(!active));
    });
  });
  document.querySelector('#class-label').textContent = `${classroom.name} · ${roomPhases[classroom.roomPhase].name}`;
  document.querySelector('#collection-open').textContent = collectionTitleFor(classroom).replace(/^Das /, '');
  buttons.forEach(({ button, hotspot }) => {
    const book = animals.find(a => a.id === hotspot.bookId);
    const locked = Boolean((hotspot.feature && !classroom.unlockedFeatures.includes(hotspot.feature)) || (book && !bookUnlocked(classroom, book)));
    button.disabled = locked;
    button.setAttribute('aria-label', hotspot.name);
  });
  if (dialog.open) { const readiness = renderView(); prepareView(false, readiness); }
  stationAction.replaceChildren();
  messages.renderAction(stationAction, 'station');
  story.sync();
  messages.check();
  if (getStorageWarning()) notify(getStorageWarning());
}
document.querySelectorAll('dialog').forEach(modal => {
  const feedback = element('p', '', 'dialog-notice');
  feedback.hidden = true;
  feedback.setAttribute('role', 'status');
  modal.querySelector('.dialog-heading').after(feedback);
  modal.querySelector('[data-close]').addEventListener('click', () => modal.close());
});
const story = initIntro();
const printBooklet = () => openBooklet(activeClass()).catch(error => alert(error.message));
export const finale = createFinale({
  showMap: async () => (await navigate('world-map')) ? { scene: content.querySelector('.world-scene'), content } : null,
  leave: () => navigate('station'),
  printBooklet
});
const messages = initVidiDialogs(
  () => ({ view: dialog.open ? currentView : 'station', id: selectedId }),
  async regionId => {
    const prepared = navigate('world-map');
    const scene = content.querySelector('.world-scene');
    scene.inert = true;
    if (!await prepared || !scene.isConnected) return;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await scene.querySelector(`[data-region="${regionId}"] .region-fog`).animate([
        { opacity: 1, transform: 'scale(1)' },
        { opacity: .85, transform: 'scale(1.02)', offset: .3 },
        { opacity: 0, transform: 'scale(1.12)' }
      ], { duration: mapConfig.revealDuration, easing: 'cubic-bezier(.4, 0, .2, 1)' }).finished.catch(() => {});
    }
  },
  () => { const scene = content.querySelector('.world-scene'); if (scene) scene.inert = false; },
  async milestone => {
    const bookId = milestone.unlocks.bestiary?.[0];
    if (!bookId) { navigate('station'); return; }
    if (!await navigate('bestiary', bookId)) return;
    const spread = content.querySelector('.bestiary-spread');
    if (!spread) return;
    const image = spread.querySelector('.book-art');
    const shine = () => spread.classList.add('book-revealed');
    if (image.complete) shine();
    else { image.addEventListener('load', shine, { once: true }); image.addEventListener('error', shine, { once: true }); }
  },
  finale
);
const generator = createGenerator(() => messages.replay(generatorConfig.vidiDialog));
const builder = createGeneratorBuilder(() => messages.replay(generatorConfig.vidiDialog));
dialog.addEventListener('close', () => { viewRevision++; generator.cancel(); builder.cancel(); messages.check(); });
document.querySelector('#collection-open').addEventListener('click', () => navigate('collection'));
window.addEventListener('collection-changed', event => {
  if (event.detail === activeClass().id && dialog.open && (currentView === 'collection' || (currentView === 'bestiary' && selectedId === 'classBestiary'))) renderView();
});
const openTeacher = initTeacher(notify, story.start, messages.replay, { replayFinale: finale.start, printBooklet });
initFullscreen();
initPresentation();
initLayout();
subscribe(render);
render();
await Promise.all([
  images[activeClass().roomPhase], ...document.querySelectorAll('#story-intro img')
].map(decodeImage));
document.body.classList.remove('app-loading');
requestAnimationFrame(() => requestAnimationFrame(() => {
  const preload = () => { void preloadImages(backgroundImages); };
  if ('requestIdleCallback' in window) requestIdleCallback(preload, { timeout: 1500 });
  else setTimeout(preload, 0);
}));
