import { cast } from './cast.js?v=0944efca5c18933c61db254318d9356527335806';
import { creatureFiles, weaponFiles } from './assets.js?v=0944efca5c18933c61db254318d9356527335806';
import { weapons, tapWeapons, holdWeapons } from './weapons.js?v=0944efca5c18933c61db254318d9356527335806';
import { songs } from './songs.js?v=0944efca5c18933c61db254318d9356527335806';

export const catalog = {
  creatures: cast.map(m => m.id),
  arsenal: weapons,
  music: Object.keys(songs),
};
const starters = ['banana', 'octo', 'fish', 'hammer', 'chainsaw', 'hityao'];

export function inventory(saved) {
  const machine = saved.machine;
  const owned = new Set(starters);
  for (const id of catalog.creatures) if (saved.kills[id] > 0) owned.add(id);
  if (Array.isArray(machine?.prizes)) {
    for (const id of machine.prizes) owned.add(id);
  }
  const available = {}, locked = {};
  let remaining = 0;
  for (const [category, ids] of Object.entries(catalog)) {
    available[category] = ids.filter(id => owned.has(id));
    locked[category] = ids.filter(id => !owned.has(id));
    remaining += locked[category].length;
  }
  const song = available.music.includes(saved.song) ? saved.song : 'hityao';
  return { available, locked, song, remaining };
}

// Missing files limit a round, never ownership or the prize pool.
export function lineup(saved, cached) {
  const { available, song } = inventory(saved);
  if (cached) {
    const present = file => cached.has(file);
    available.creatures = available.creatures.filter(id => creatureFiles(id).every(present));
    available.arsenal = available.arsenal.filter(id => weaponFiles(id).every(present));
    available.music = available.music.filter(id => present('audio/' + songs[id].file));
  }
  return { available, song: available.music.includes(song) ? song : available.music[0] };
}

export function canStart({ available, song }) {
  const owned = id => available.arsenal.includes(id);
  return !!song && available.creatures.length > 0 && tapWeapons.some(owned) && holdWeapons.some(owned);
}

export function spin(saved, random = Math.random) {
  const { locked, remaining } = inventory(saved);
  if (!remaining) return null;
  const pick = items => items[Math.floor(random() * items.length)];
  const category = pick(Object.keys(locked).filter(key => locked[key].length));
  const id = pick(locked[category]);
  const prizes = Array.isArray(saved.machine?.prizes) ? saved.machine.prizes : [];
  saved.machine = { prizes: [...prizes, id] };
  if (category === 'music') saved.song = id;
  return { category, id };
}

export function recordsFor(saved, song) {
  if (song === 'hityao') return saved.records;
  saved.songRecords ??= {};
  return saved.songRecords[song] ??= {};
}
