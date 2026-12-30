import { picture, weaponFiles } from './assets.js?v=a29f93a0434690269446add81176ae787e6eede3';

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
