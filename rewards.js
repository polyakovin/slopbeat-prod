import { cast } from './cast.js?v=86e9086524a41a07503f480c022f54dad069cd60';
import { weapons } from './weapons.js?v=86e9086524a41a07503f480c022f54dad069cd60';
import { songs } from './songs.js?v=86e9086524a41a07503f480c022f54dad069cd60';

export const catalog = {
  creatures: cast.map(m => m.id),
  arsenal: weapons,
  music: Object.keys(songs),
};
const starters = ['banana', 'octo', 'fish', 'hammer', 'chainsaw', 'hityao'];
export const killsPerSpin = 10;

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
  const spins = Number.isSafeInteger(machine?.spins) ? Math.max(0, machine.spins) : 1;
  const kills = Number.isSafeInteger(machine?.kills) && machine.kills >= 0 ? machine.kills % killsPerSpin : 0;
  const song = available.music.includes(saved.song) ? saved.song : 'hityao';
  return { available, locked, song, remaining, kills, spins: Math.min(remaining, spins) };
}

export function recordDefeat(saved, id) {
  saved.kills[id] = (saved.kills[id] || 0) + 1;
  const { spins, kills, remaining } = inventory(saved);
  if (spins >= remaining) return;
  const earned = kills + 1 === killsPerSpin;
  saved.machine = {
    ...saved.machine,
    kills: earned ? 0 : kills + 1,
    spins: earned ? spins + 1 : spins,
  };
}

export function spin(saved, random = Math.random) {
  const { locked, spins, kills } = inventory(saved);
  if (!spins) return null;
  const pick = items => items[Math.floor(random() * items.length)];
  const category = pick(Object.keys(locked).filter(key => locked[key].length));
  const id = pick(locked[category]);
  const prizes = Array.isArray(saved.machine?.prizes) ? saved.machine.prizes : [];
  saved.machine = { prizes: [...prizes, id], spins: spins - 1, kills };
  if (category === 'music') saved.song = id;
  return { category, id };
}

export function recordsFor(saved, song) {
  if (song === 'hityao') return saved.records;
  saved.songRecords ??= {};
  return saved.songRecords[song] ??= {};
}
