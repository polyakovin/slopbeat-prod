import { asset } from './assets.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';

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
