import { picture, weaponFiles } from './assets.js?v=3d5575c0b786b00f063a0c16065424e7435302c9';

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
