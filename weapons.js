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
    image.src = './assets/weapons/' + id + '.svg';
    weaponArt[id] = image;
    return image.decode();
  }));
}
