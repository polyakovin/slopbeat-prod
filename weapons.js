import { asset } from './assets.js?v=56960f07e3a3fa583bca846a310e13fd0c599012';

export const tapWeapons = [
  'hammer', 'glove', 'sword', 'bomb', 'axe',
  'shuriken', 'mace', 'rocket', 'pan', 'boomerang',
];

export const holdWeapons = ['chainsaw', 'rifle', 'flame', 'tesla', 'laser', 'drill'];

export const weapons = [...tapWeapons, ...holdWeapons];
export const weaponArt = {};

export function loadWeapons() {
  return Promise.all(weapons.map(id => {
    const image = new Image();
    image.src = asset('weapons/' + id + '.svg');
    weaponArt[id] = image;
    return image.decode();
  }));
}
