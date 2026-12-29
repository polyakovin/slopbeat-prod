import { picture, weaponFiles } from './assets.js?v=7b3c96a448b256a8a8c58c62b56afcf031444e9c';

export const tapWeapons = [
  'hammer', 'glove', 'sword', 'bomb', 'axe',
  'shuriken', 'mace', 'rocket', 'pan', 'boomerang',
];

export const holdWeapons = ['chainsaw', 'rifle', 'flame', 'tesla', 'laser', 'drill'];

export const weapons = [...tapWeapons, ...holdWeapons];
export const weaponArt = {};

export function loadWeapons(ids) {
  return Promise.all(ids.map(async id => {
    weaponArt[id] = await picture(weaponFiles(id)[0]);
  }));
}
