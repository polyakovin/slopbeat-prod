import { creatureFiles, picture } from './assets.js?v=d5919a5c8488261042c6459c5004e8dbb3b40805';

// Mouth anchors are fractions of the idle and hurt sprites, measured from the top left.
// The spill colours are sampled by eye from each character's ink and highlights.
export const cast = [
  ['banana', [0.409, 0.56], [0.305, 0.64], '#ffcf00','#ff7109','#ff5278'],
  ['octo', [0.392, 0.57], [0.3, 0.68], '#2cf4ff','#a422ee','#fb218c'],
  ['fish', [0.25, 0.496], [0.3, 0.64], '#ff2470','#ffb500','#fff1ce'],
  ['hand', [0.615, 0.608], [0.601, 0.638], '#ffce00','#ff7907','#70caff'],
  ['tears', [0.355, 0.615], [0.255, 0.755], '#83ebff','#f4e7ff','#ff54bf'],
  ['shrimp', [0.677, 0.43], [0.723, 0.6], '#ff8f44','#ffcf20','#f7daff'],
  ['avocado', [0.496, 0.325], [0.34, 0.591], '#aff20f','#598411','#ff2681'],
  ['bride', [0.67, 0.61], [0.75, 0.77], '#ff1b43','#fff1fa','#81ca1d'],
  ['cash', [0.377, 0.53], [0.29, 0.755], '#ffbd00','#78b72d','#b726ab'],
  ['orange', [0.68, 0.565], [0.753, 0.68], '#ffa900','#fc6111','#89cc28'],
  ['glass', [0.38, 0.71], [0.293, 0.715], '#23e2bc','#ff3d52','#aafff4'],
  ['sneaker', [0.79, 0.502], [0.787, 0.615], '#ff242e','#db8035','#efefff'],
  ['matcha', [0.6, 0.642], [0.694, 0.745], '#c5e51c','#ff1686','#8f33e0'],
  ['pigeon', [0.71, 0.315], [0.781, 0.594], '#ba78ff','#08e0ce','#f42b46'],
  ['skull', [0.409, 0.559], [0.37, 0.688], '#ff53ab','#ffe228','#30e9ff'],
  ['santacam', [0.674, 0.595], [0.616, 0.781], '#ff163c','#fff3df','#05e9ff'],
  ['carolcat', [0.706, 0.56], [0.617, 0.739], '#19eb46','#ff2046','#ffe916'],
  ['firegoat', [0.302, 0.498], [0.356, 0.63], '#ff5a0d','#ffe024','#be24ff'],
  ['olivier', [0.677, 0.535], [0.597, 0.613], '#fff2b6','#94db0b','#ff8125'],
].map(([id, mouth, hurtMouth, ...colors]) => ({ id, mouth, hurtMouth, colors }));

export function loadCast(ids) {
  return Promise.all(cast.filter(m => ids.includes(m.id)).map(async m => {
    [m.face, m.hurt] = await Promise.all(creatureFiles(m.id).map(picture));
  }));
}

export function sprite(ctx, picture, x, y, width, turn = 0, height = width * picture.naturalHeight / picture.naturalWidth) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.drawImage(picture, -width / 2, -height / 2, width, height);
  ctx.restore();
}
