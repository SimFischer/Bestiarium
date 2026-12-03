import { finaleConfig } from './data.js';
import { finaleDialogs } from './progress.js';
import { activeClass, markVidiDialogSeen } from './state.js';
import { element, button } from './ui.js';
import { decodeImage } from './images.js';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// Fehlt ein Finale-Bild noch, erscheint ein beschrifteter Platzhalter statt eines Abbruchs.
async function picture(src, alt, className) {
  const frame = element('div', '', className);
  const image = element('img');
  image.alt = alt;
  image.draggable = false;
  image.src = src;
  if (await decodeImage(image)) frame.append(image);
  else frame.append(element('p', `Bild folgt: ${src.split('/').pop()}`, 'finale-placeholder'));
  return frame;
}

export function createFinale({ showMap, leave, printBooklet }) {
  let running = false;
  const dialog = element('dialog', '', 'region-message-dialog vidi-dialog finale-dialog');
  dialog.setAttribute('aria-labelledby', 'finale-dialog-title');
  const figure = element('div', '', 'finale-figure');
  const title = element('h2');
  title.id = 'finale-dialog-title';
  const text = element('p');
  const actions = element('div', '', 'vidi-actions');
  const body = element('div');
  body.append(title, text, actions);
  dialog.append(figure, body);
  document.body.append(dialog);

  function sparkRain(parent, count) {
    const rain = element('div', '', 'finale-spark-rain');
    rain.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < count; i++) {
      const spark = element('span');
      spark.style.left = `${Math.random() * 100}%`;
      spark.style.animationDelay = `${Math.random() * 2.4}s`;
      spark.style.setProperty('--drift', `${(Math.random() - .5) * 60}px`);
      rain.append(spark);
    }
    parent.append(rain);
  }

  // Kartenanimation: Abenddämmerung, goldenes Licht den Fluss entlang, Zoom auf die Hütte, Ankunft der Goldflocke.
  async function animateMap(scene, content) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { hut, lightPath, images } = finaleConfig;
    const layer = element('div', '', 'finale-layer');
    layer.setAttribute('aria-hidden', 'true');
    const dusk = element('div', '', 'finale-dusk');
    const sparks = element('div', '', 'finale-sparks');
    for (let i = 0; i < 28; i++) {
      const spark = element('span');
      Object.assign(spark.style, { left: `${Math.random() * 100}%`, top: `${20 + Math.random() * 80}%`, animationDelay: `${Math.random() * 6}s` });
      sparks.append(spark);
    }
    const light = element('div', '', 'finale-light');
    const glow = element('div', '', 'finale-hut-glow');
    Object.assign(glow.style, { left: `${hut.x}%`, top: `${hut.y}%` });
    const rider = await picture(images.rider, 'Federhain reitet auf der Goldflocke', 'finale-rider');
    rider.append(element('span', '', 'finale-rider-trail'));
    layer.append(dusk, sparks, glow, light, rider);
    // Die Szene schneidet ab; gezoomt wird eine innere Kameraebene mit Karte, Nebel und Effekten.
    const camera = element('div', '', 'finale-camera');
    const original = [...scene.childNodes];
    camera.append(...original, layer);
    scene.append(camera);
    const caption = element('div', '', 'finale-caption');
    const vidi = element('img');
    vidi.src = 'assets/story/vidi-fullbody.png';
    vidi.alt = '';
    caption.append(vidi, element('p', `Vidi: „${finaleDialogs.light}“`));
    caption.setAttribute('role', 'status');
    scene.append(caption);
    const controls = element('div', '', 'finale-controls');
    let skip;
    const skipped = new Promise(resolve => { skip = resolve; });
    controls.append(button('Überspringen', () => skip()));
    content.prepend(controls);
    const viewDialog = scene.closest('dialog');
    viewDialog?.addEventListener('close', () => skip(), { once: true });

    const animations = [];
    const run = (node, keyframes, options) => {
      const animation = node.animate(keyframes, { fill: 'both', easing: 'ease-in-out', ...options });
      animations.push(animation);
      return animation.finished.catch(() => {});
    };
    const fogs = [...scene.querySelectorAll('.region-fog')];
    let trail;
    const sequence = (async () => {
      if (reduce) {
        run(dusk, [{ opacity: 0 }, { opacity: 1 }], { duration: 1200 });
        run(caption, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 800 });
        fogs.forEach(fog => run(fog, [{ opacity: getComputedStyle(fog).opacity }, { opacity: 0 }], { duration: 1500, delay: 1200 }));
        run(glow, [{ opacity: 0 }, { opacity: 1 }], { duration: 1000, delay: 2600 });
        await run(rider, [{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 3400 });
        return;
      }
      run(dusk, [{ opacity: 0 }, { opacity: 1 }], { duration: 3000 });
      run(sparks, [{ opacity: 0 }, { opacity: 1 }], { duration: 2000, delay: 1000 });
      run(caption, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none', offset: .06 }, { opacity: 1, transform: 'none', offset: .94 }, { opacity: 0 }], { duration: 8500, delay: 3300 });
      const path = lightPath.map(([x, y], index) => ({ left: `${x}%`, top: `${y}%`, opacity: index ? 1 : 0, transform: `translate(-50%, -50%) scale(${index ? 1 : .2})` }));
      run(light, path, { duration: 9000, delay: 3000 });
      trail = setInterval(() => {
        const box = light.getBoundingClientRect(), frame = layer.getBoundingClientRect();
        if (!box.width || !frame.width || getComputedStyle(light).opacity < .3) return;
        const spark = element('span', '', 'finale-trail-spark');
        Object.assign(spark.style, { left: `${(box.left + box.width / 2 - frame.left) / frame.width * 100}%`, top: `${(box.top + box.height / 2 - frame.top) / frame.height * 100}%` });
        spark.addEventListener('animationend', () => spark.remove());
        layer.append(spark);
      }, 140);
      fogs.forEach((fog, index) => run(fog, [{ opacity: getComputedStyle(fog).opacity, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.15)' }], { duration: 4000, delay: 5000 + index * 600 }));
      camera.style.transformOrigin = `${hut.x}% ${hut.y}%`;
      run(camera, [{ transform: 'scale(1)' }, { transform: 'scale(2.2)' }], { duration: 3500, delay: 12000 });
      run(glow, [{ opacity: 0 }, { opacity: 1 }], { duration: 1500, delay: 14000 });
      await run(rider, [
        { opacity: 0, transform: 'translate(35%, 25%) scale(.08)' },
        { opacity: 1, transform: 'translate(10%, 8%) scale(.6)', offset: .45 },
        { opacity: 1, transform: 'none' }
      ], { duration: 3500, delay: 15500 });
      await wait(600);
    })();
    await Promise.race([sequence, skipped]);
    clearInterval(trail);
    animations.forEach(animation => { try { animation.finish(); } catch { /* bereits beendet */ } });
    caption.hidden = true;
    controls.remove();
    return () => {
      animations.forEach(animation => animation.cancel());
      scene.prepend(...original);
      camera.remove();
      caption.remove();
    };
  }

  // Dialoge wechseln nur auf Klick; Escape beendet das Finale.
  function talk(steps) {
    return new Promise(resolve => {
      let index = 0;
      const finish = () => { dialog.removeEventListener('cancel', cancel); dialog.close(); resolve(); };
      const cancel = event => { event.preventDefault(); finish(); };
      dialog.addEventListener('cancel', cancel);
      async function show() {
        const step = steps[index];
        title.textContent = step.speaker;
        text.textContent = step.text;
        figure.replaceChildren(await step.figure());
        if (step.rain) sparkRain(figure, 26);
        dialog.classList.toggle('finale-book', Boolean(step.rain));
        dialog.classList.toggle('finale-riding', Boolean(step.riding));
        actions.replaceChildren();
        if (step.last) {
          if (printBooklet) actions.append(button('Buch der entdeckten Wesen als Heft drucken', printBooklet));
          actions.append(button('Zur Station', finish));
        } else actions.append(button('Weiter', () => { index++; show(); }));
        if (!dialog.open) dialog.showModal();
        actions.querySelector('button').focus();
      }
      show();
    });
  }

  async function start() {
    if (running) return;
    running = true;
    const classId = activeClass().id;
    try {
      const shown = await showMap();
      const cleanup = shown ? await animateMap(shown.scene, shown.content) : () => {};
      const { images } = finaleConfig;
      const professor = () => picture(images.federhain, 'Professor Elian Federhain', 'finale-portrait');
      const book = () => picture(images.book, 'Federhain und Vidi mit dem leuchtenden Buch der entdeckten Wesen', 'finale-portrait finale-book-image');
      const rider = () => picture(images.rider, 'Federhain auf der Goldflocke', 'finale-portrait');
      // Begrüßung und Bericht von der Goldflocke noch im Sattel, die Ernennung dann stehend.
      await talk([
        ...finaleDialogs.federhain.map((line, index) => ({ speaker: 'Professor Federhain', text: line, figure: index < 2 ? rider : professor, riding: index < 2 })),
        { speaker: 'Professor Federhain', text: finaleDialogs.handover, figure: book, rain: true },
        { speaker: 'Vidi', text: finaleDialogs.vidi, figure: book, rain: true, last: true }
      ]);
      cleanup();
    } finally {
      if (activeClass().id === classId) markVidiDialogSeen('finale-federhain');
      running = false;
      leave();
    }
  }
  return { start, running: () => running };
}
