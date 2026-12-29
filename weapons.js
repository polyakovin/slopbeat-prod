import { asset } from './assets.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';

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
