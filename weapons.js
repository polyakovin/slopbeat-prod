import { picture, weaponFiles } from './assets.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';

export const tapWeapons = [
  'hammer', 'glove', 'sword', 'bomb', 'axe',
  'shuriken', 'mace', 'rocket', 'pan', 'boomerang',
  'candycane', 'bauble', 'snowball',
];

export const holdWeapons = [
  'chainsaw', 'rifle', 'snowgun', 'sparkler', 'icemachine', 'flame', 'tesla', 'laser', 'drill',
];
export const contactTools = ['chainsaw', 'drill', 'sparkler'];

export const weapons = [...tapWeapons, ...holdWeapons];
export const weaponArt = {};

export function loadWeapons(ids) {
  return Promise.all(ids.map(async id => {
    weaponArt[id] = await picture(weaponFiles(id)[0]);
  }));
}
