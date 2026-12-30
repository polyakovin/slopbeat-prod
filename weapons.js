import { picture, weaponFiles } from './assets.js?v=77eaf152dc1e5badc52758a8d8993dfc809886a3';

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
