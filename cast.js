import { asset } from './assets.js?v=795968bf26122be930afdd3b81cba0e2d778ee10';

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
].map(([id, mouth, hurtMouth, ...colors]) => ({ id, mouth, hurtMouth, colors }));

function picture(file) {
  const image = new Image();
  image.src = asset('art/' + file + '.webp');
  return image;
}

export function loadCast() {
  for (const monster of cast) {
    monster.face = picture(monster.id);
    monster.hurt = picture(monster.id + '-hit');
  }
  return Promise.all(cast.flatMap(m => [m.face.decode(), m.hurt.decode()]));
}

export function sprite(ctx, picture, x, y, width, turn = 0, height = width * picture.naturalHeight / picture.naturalWidth) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.drawImage(picture, -width / 2, -height / 2, width, height);
  ctx.restore();
}
