import { cast } from './cast.js?v=2d51006ac3d98a8445204fa8b5a0dc63d4ea844b';
import { weapons } from './weapons.js?v=2d51006ac3d98a8445204fa8b5a0dc63d4ea844b';
import { songs } from './songs.js?v=2d51006ac3d98a8445204fa8b5a0dc63d4ea844b';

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
