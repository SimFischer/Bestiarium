export const federhainClues = [
  { id: 'station', title: 'Die verlassene Station', text: 'Die Station wurde lange nicht genutzt. Professor Elian Federhain ist zu einer Expedition aufgebrochen.', dialogId: 'clue-station' },
  { id: 'plant', title: 'Das Pflanzengebiet', text: 'Federhains Notizen beschreiben ungewöhnliche Pflanzenwesen. Er war offenbar in der Pflanzenregion.', dialogId: 'region-plant' },
  { id: 'forest', title: 'Die Route durch den Wald', text: 'Federhain beobachtete auch gewöhnliche Tiere. Seine Forschungsroute führte durch den Wald.', dialogId: 'region-forest' },
  { id: 'volcano', title: 'Die letzte klare Spur', text: 'Die jüngsten Aufzeichnungen betreffen die Zuckerdornechse aus einem vulkanischen Gebiet. Hier verliert sich bisher seine Spur.', dialogId: 'region-volcano' },
  { id: 'north', title: 'Spuren im Schnee', text: 'Im Schnee der Berge liegt Federhains Hut. Daneben ein Zettel: ‚Folgt dem goldenen Licht zur Küste.‘', dialogId: 'region-north' },
  { id: 'coast', title: 'Licht an der Küste', text: 'An der Küste steht eine kleine Hütte. Hier wollte Federhain auf Hilfe warten.', dialogId: 'region-coast' },
  { id: 'found', title: 'Federhain ist zurück', text: 'Eure genauen Beschreibungen haben den Nebel vertrieben und Federhain den Weg nach Hause gezeigt.', dialogId: 'finale-federhain' }
];
// Finale nach „Federhain gefunden“: Vidis Ruf erscheint während der Kartenanimation, danach folgen die Dialoge nur auf Klick.
export const finaleDialogs = {
  light: 'Da! Ein goldenes Licht in den Bergen … es kommt näher!',
  federhain: [
    'Vidi, mein treuer Freund! Und ihr müsst die Forscherinnen und Forscher sein, die meine Arbeit fortgesetzt haben.',
    'Der Nebel des Vergessens hat mir jeden Weg verhüllt. Doch mit jeder genauen Beschreibung, die ihr geschrieben habt, wurde er dünner. Am Ende hat mich die Goldflocke mit ihrem leuchtenden Geweih durch den letzten Nebel geführt.',
    'Ihr habt nicht nur meine Seiten gefüllt. Ihr habt ganz neue Wesen entdeckt. Dafür ernenne ich euch zu Ehrenforscherinnen und Ehrenforschern des Bestiariums!'
  ],
  handover: 'Eure Entdeckungen sollen nie wieder im Nebel verschwinden. Darum bekommt jede und jeder von euch ein eigenes Exemplar: das Buch der entdeckten Wesen.',
  vidi: 'Vidi ist so stolz auf euch! Willkommen zurück, Professor!'
};
export const vidiDialogs = [
  { id: 'bestiary-introduction', text: 'Das ist Professor Federhains Bestiarium. Hier hat er seine Entdeckungen gesammelt. Seit er verschwunden ist, sind viele Seiten leer geblieben. Vielleicht können wir seine Forschung fortsetzen.', buttonLabel: 'Mit der Forschung beginnen' },
  { id: 'research-niffler', text: 'Habt ihr den Niffler genau genug erforscht? Dann tragen wir unsere Ergebnisse ein.' },
  { id: 'research-pandanaflora', text: 'In Federhains Unterlagen steckt die Zeichnung eines merkwürdigen Pflanzenwesens. Habt ihr herausgefunden, wie es aussieht, und eure Beschreibung fertig? Dann halten wir eure Ergebnisse fest.' },
  { id: 'research-codex', text: 'Ihr arbeitet inzwischen schon fast wie richtige Tierwesenforscher! Habt ihr eure Forschungsregeln gesammelt? Dann halten wir sie im Codex fest.' },
  { id: 'research-wolf', text: 'Federhain fand auch ganz gewöhnliche Tiere faszinierend. Habt ihr den Wolf genau beschrieben? Dann bekommt er seine eigene Forschungsseite.' },
  { id: 'research-review', text: 'Professor Federhain hat seine Aufzeichnungen nie einfach beim ersten Versuch abgelegt. Gute Forschung wird überprüft! Habt ihr eure Beschreibungen gemeinsam geprüft und überarbeitet?' },
  { id: 'research-generator', text: 'Wartet mal … dieses Gerät hat der Professor benutzt, wenn er neue Tierwesen entworfen hat. Vielleicht bekommen wir es wieder zum Laufen. Seid ihr bereit, eigene Wesen zu erfinden?' },
  { id: 'research-wespuin', text: 'Habt ihr eure Forschungsarbeit über den Wespuin abgeschlossen? Dann geben wir euren Beobachtungen einen Platz im Bestiarium.' },
  { id: 'research-zuckerdornechse', text: 'Die jüngste Spur in Federhains Aufzeichnungen führt zu einer außergewöhnlichen Kreatur aus einem vulkanischen Gebiet. Habt ihr die Zuckerdornechse fertig beschrieben? Dann tragen wir sie ein.' },
  { id: 'research-goldflocke', text: 'Habt ihr die Goldflocke fertig beschrieben? Dann halten wir eure Beobachtungen fest. Vielleicht lichtet sich dann auch der Nebel über den Bergen.' },
  { id: 'research-muschelfuchs', text: 'Eure Klassenarbeit über den Muschelfuchs ist geschafft! Sollen wir eure Beschreibungen festhalten? Vielleicht hebt sich dann der Nebel über der Küste.' },
  { id: 'research-federhain', text: 'Vidi hat so ein Gefühl … Der Nebel ist heute ganz dünn. Seid ihr bereit, dem goldenen Licht zu folgen?' },
  { id: 'research-class', text: 'Erinnert ihr euch an eure ersten erfundenen Wesen? Schlagen wir unser Buch der unentdeckten Wesen noch einmal auf. Was könnt ihr inzwischen genauer beschreiben?' },
  { id: 'generator-first-open', text: 'Professor Federhain hat diesen Apparat benutzt, wenn ihm die Ideen für neue Tierwesen ausgingen. Startet ihn – aber was daraus entsteht, müsst ihr selbst zum Leben erwecken!' },
  { id: 'clue-station', text: 'Ich bin Vidi, der Hauself und frühere Assistent von Professor Elian Federhain. Der Professor ist zu einer Expedition aufgebrochen. Wo er jetzt ist, weiß Vidi leider nicht. Aber seine Aufzeichnungen sind noch hier!' },
  { id: 'milestone-niffler', text: 'Da ist sie – unsere erste neue Forschungsseite! Ihr habt wirklich genau hingeschaut. Jede gute Beschreibung hilft uns bei Federhains Forschung.' },
  { id: 'region-plant', text: 'Seht mal! Der Nebel lichtet sich. Diese Pflanzen kommen mir bekannt vor – Federhain hat sie in seinen Notizen gezeichnet. Vielleicht finden wir dort eine Spur.' },
  { id: 'milestone-codex', text: 'Jetzt haben wir gemeinsame Forscherregeln! Nach solchen Regeln hat auch Federhain gearbeitet. Damit können andere eure Tierbeschreibungen gut verstehen.' },
  { id: 'region-forest', text: 'Hier war der Professor ganz sicher. Federhain hat nämlich nicht nur Tierwesen untersucht. Er konnte sich genauso für einen Wolf oder ein Wildschwein begeistern.' },
  { id: 'milestone-verified', text: 'Gute Forschung wird nicht nur aufgeschrieben – wir prüfen sie auch gemeinsam. Beim Überarbeiten entdeckt ihr oft etwas, das vorher noch gefehlt hat!' },
  { id: 'milestone-generator', text: 'Das alte Forschungsgerät funktioniert wieder! Nun könnt ihr eigene Tierwesen entwerfen. Vidi ist gespannt, welche sinnvollen Verbindungen euch einfallen.' },
  { id: 'milestone-wespuin', text: 'Der Wespuin hat seinen Platz im Bestiarium bekommen! Eure Übungsarbeit hilft euch, Merkmale genau und in einer guten Reihenfolge zu beschreiben.' },
  { id: 'region-volcano', text: 'Das ist die jüngste Spur, die Vidi kennt. Federhains Aufzeichnungen über die Zuckerdornechse führen genau dorthin.' },
  { id: 'milestone-class', text: 'Unser Buch der unentdeckten Wesen ist mit euch gewachsen! Vergleicht eure ersten Ideen mit den überarbeiteten Beschreibungen. Federhains Geschichte bleibt noch offen – wir forschen weiter.' },
  { id: 'expedition-forest', text: 'Schaut euch im Wald in Ruhe um. Welche Formen und Farben fallen euch auf? Haltet eure Beobachtungen auf dem Arbeitsblatt oder im Heft fest.' },
  { id: 'expedition-plant', text: 'Hier lohnt sich ein genauer Blick auf die Pflanzenwesen. Beobachtet erst und beschreibt dann. Vielleicht versteht ihr so auch Federhains Notizen besser.' },
  { id: 'expedition-volcano', text: 'Hierher führt Federhains jüngste Spur. Wir beobachten die Tierwesen ganz genau. Was mit dem Professor geschehen ist, wissen wir aber noch nicht.' },
  { id: 'region-north', text: 'Seht nur, der Nebel über den Bergen lichtet sich! Da im Schnee … das ist Federhains Hut! Und hier steckt ein Zettel: ‚Folgt dem goldenen Licht zur Küste.‘ Vidi ist ganz aufgeregt!' },
  { id: 'region-coast', text: 'Eure Beschreibungen sind so genau geworden, dass sich jetzt auch der Nebel über der Küste hebt. Seht ihr die kleine Hütte am Steg? Ich glaube, wir sind ganz nah dran …' },
  // Zugleich Merkmal „Finale gesehen“ und Wiederholung des letzten Storyhinweises.
  { id: 'finale-federhain', text: finaleDialogs.vidi }
];
export const milestones = [
  { id: 'station-found', title: 'Forschungsstation entdeckt', shortTitle: 'Station', description: 'Die Station entdecken, Vidi kennenlernen und Federhains Forschung übernehmen.', roomPhase: 0, unlocks: { regions: ['station'] }, federhainClue: 'station' },
  { id: 'niffler-researched', title: 'Niffler erforscht', shortTitle: 'Niffler', description: 'In die Tierbeschreibung einsteigen und genau beobachten.', roomPhase: 1, unlocks: { bestiary: ['niffler'] }, vidiDialog: 'milestone-niffler' },
  { id: 'pandanaflora-researched', title: 'Pandanaflora entschlüsselt', shortTitle: 'Pandanaflora', description: 'Nach einer Beschreibung zeichnen und anschließend selbst beschreiben.', roomPhase: 2, unlocks: { bestiary: ['pandanaflora'], regions: ['plant'], expeditions: ['plant-observation'] }, vidiDialog: 'region-plant', federhainClue: 'plant' },
  { id: 'research-codex-complete', title: 'Forschercodex erstellt', shortTitle: 'Codex', description: 'Gemeinsam die Kriterien einer guten Tierbeschreibung sichern.', roomPhase: 2, unlocks: { bestiary: ['codex'] }, vidiDialog: 'milestone-codex' },
  { id: 'wolf-documented', title: 'Wolf dokumentiert', shortTitle: 'Wolf', description: 'Die Beschreibung eines realen Tieres planen und genau formulieren.', roomPhase: 2, unlocks: { bestiary: ['wolf'], regions: ['forest'], expeditions: ['forest-observation'] }, vidiDialog: 'region-forest', federhainClue: 'forest' },
  { id: 'research-verified', title: 'Forschung überprüft', shortTitle: 'Überarbeiten', description: 'In der Schreibkonferenz Beschreibungen prüfen und überarbeiten.', roomPhase: 3, unlocks: {}, vidiDialog: 'milestone-verified' },
  { id: 'generator-activated', title: 'Tierwesen-Generator aktiviert', shortTitle: 'Generator', description: 'Eigene Tierwesen würfeln oder entwerfen.', roomPhase: 3, unlocks: { features: ['generator'] }, vidiDialog: 'milestone-generator' },
  { id: 'wespuin-documented', title: 'Wespuin dokumentiert', shortTitle: 'Wespuin', description: 'Eine erste Übungsarbeit zur Tierbeschreibung abschließen.', roomPhase: 3, unlocks: { bestiary: ['wespuin'] }, vidiDialog: 'milestone-wespuin' },
  { id: 'zuckerdornechse-documented', title: 'Zuckerdornechse dokumentiert', shortTitle: 'Zuckerdornechse', description: 'Eine zweite Übungsarbeit abschließen und die jüngste Forschungsspur entdecken.', roomPhase: 4, unlocks: { bestiary: ['zuckerdornechse'], regions: ['volcano'], expeditions: ['volcano-observation'] }, vidiDialog: 'region-volcano', federhainClue: 'volcano' },
  { id: 'class-discoveries', title: 'Entdeckungen unserer Klasse', shortTitle: 'Eigene Tierwesen', description: 'Die früh begonnene Sammlung wieder aufgreifen, eigene Tierwesen überarbeiten und die Fortschritte vergleichen.', roomPhase: 4, unlocks: { bestiary: ['classBestiary'], features: ['classBestiary'] }, vidiDialog: 'milestone-class' },
  { id: 'goldflocke-documented', title: 'Goldflocke dokumentiert', shortTitle: 'Goldflocke', description: 'Die Goldflocke beschreiben; der Nebel über den Schneebergen lichtet sich.', roomPhase: 4, unlocks: { regions: ['north'] }, federhainClue: 'north' },
  { id: 'muschelfuchs-documented', title: 'Muschelfuchs dokumentiert (Klassenarbeit)', shortTitle: 'Muschelfuchs', description: 'Die Klassenarbeit zum Muschelfuchs abschließen; der Nebel über der Küste hebt sich.', roomPhase: 4, unlocks: { regions: ['coast'] }, federhainClue: 'coast' },
  { id: 'federhain-found', title: 'Federhain gefunden', shortTitle: 'Finale', description: 'Federhain kehrt zurück: Finale abspielen und das Buch der entdeckten Wesen als Heft drucken.', roomPhase: 4, unlocks: { features: ['classBooklet'] }, federhainClue: 'found' }
];
export const finaleMilestone = 'federhain-found';
const presentationActions = {
  'niffler-researched': { location: 'bestiary', label: 'Niffler ins Bestiarium eintragen', dialog: 'research-niffler', completeLabel: 'Eintrag übernehmen' },
  'pandanaflora-researched': { location: 'bestiary', label: 'Pandanaflora dokumentieren', dialog: 'research-pandanaflora', completeLabel: 'Eintrag übernehmen' },
  'research-codex-complete': { location: 'bestiary', label: 'Forschungsregeln eintragen', dialog: 'research-codex', completeLabel: 'Regeln übernehmen' },
  'wolf-documented': { location: 'bestiary', label: 'Wolf dokumentieren', dialog: 'research-wolf', completeLabel: 'Eintrag übernehmen' },
  'research-verified': { location: 'station', label: 'Forschung bestätigen', dialog: 'research-review', completeLabel: 'Forschung bestätigen' },
  'generator-activated': { location: 'station', label: 'Generator aktivieren', dialog: 'research-generator', completeLabel: 'Generator aktivieren' },
  'wespuin-documented': { location: 'bestiary', label: 'Wespuin dokumentieren', dialog: 'research-wespuin', completeLabel: 'Eintrag übernehmen' },
  'zuckerdornechse-documented': { location: 'bestiary', label: 'Zuckerdornechse dokumentieren', dialog: 'research-zuckerdornechse', completeLabel: 'Eintrag übernehmen' },
  'class-discoveries': { location: 'bestiary', label: 'Unsere Entdeckungen wieder aufgreifen', dialog: 'research-class', completeLabel: 'Zum gemeinsamen Rückblick' },
  'goldflocke-documented': { location: 'station', label: 'Goldflocke dokumentieren', dialog: 'research-goldflocke', completeLabel: 'Beobachtungen festhalten' },
  'muschelfuchs-documented': { location: 'station', label: 'Muschelfuchs dokumentieren', dialog: 'research-muschelfuchs', completeLabel: 'Beschreibungen festhalten' },
  'federhain-found': { location: 'station', label: 'Dem goldenen Licht folgen', dialog: 'research-federhain', completeLabel: 'Dem Licht folgen' }
};
milestones.forEach(milestone => { milestone.presentationAction = presentationActions[milestone.id]; });
export function nextPresentationMilestone(classroom) {
  const next = milestones.find(item => !classroom.completedMilestones.includes(item.id));
  return next?.presentationAction ? next : null;
}
const fields = { bestiary: 'unlockedBestiaryEntries', regions: 'unlockedRegions', expeditions: 'unlockedExpeditions', features: 'unlockedFeatures' };
function include(list, id, enabled) {
  return enabled ? [...new Set([...list, id])] : list.filter(value => value !== id);
}
export function setUnlock(classroom, group, id, enabled) {
  const field = fields[group];
  classroom[field] = include(classroom[field], id, enabled);
  if (id === 'classBestiary' && ['bestiary', 'features'].includes(group)) {
    const linked = group === 'bestiary' ? fields.features : fields.bestiary;
    classroom[linked] = include(classroom[linked], id, enabled);
  }
  if (group === 'regions' && enabled && federhainClues.some(clue => clue.id === id)) {
    classroom.discoveredFederhainClues = include(classroom.discoveredFederhainClues, id, true);
  }
}
export function applyMilestone(classroom, milestoneId, completed) {
  const milestone = milestones.find(item => item.id === milestoneId);
  if (!milestone || classroom.completedMilestones.includes(milestoneId) === completed) return;
  classroom.completedMilestones = include(classroom.completedMilestones, milestoneId, completed);
  const remaining = milestones.filter(item => classroom.completedMilestones.includes(item.id));
  for (const [group, ids] of Object.entries(milestone.unlocks)) {
    ids.forEach(id => {
      if (completed || !remaining.some(item => item.unlocks[group]?.includes(id))) setUnlock(classroom, group, id, completed);
    });
  }
  if (completed) {
    classroom.roomPhase = Math.max(classroom.roomPhase, milestone.roomPhase);
    if (milestone.federhainClue) classroom.discoveredFederhainClues = include(classroom.discoveredFederhainClues, milestone.federhainClue, true);
  } else if (milestone.federhainClue && !remaining.some(item => item.federhainClue === milestone.federhainClue) && !classroom.unlockedRegions.includes(milestone.federhainClue)) {
    classroom.discoveredFederhainClues = include(classroom.discoveredFederhainClues, milestone.federhainClue, false);
  }
}
export function storyStage(classroom) {
  return federhainClues.filter(clue => classroom.discoveredFederhainClues.includes(clue.id)).at(-1) || null;
}
