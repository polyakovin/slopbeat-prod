// The spill colours are sampled by eye from each character's ink and highlights.
export const cast = [
  ['banana', '#ffcf00','#ff7109','#ff5278'],
  ['octo', '#2cf4ff','#a422ee','#fb218c'],
  ['fish', '#ff2470','#ffb500','#fff1ce'],
  ['hand', '#ffce00','#ff7907','#70caff'],
  ['tears', '#83ebff','#f4e7ff','#ff54bf'],
  ['shrimp', '#ff8f44','#ffcf20','#f7daff'],
  ['avocado', '#aff20f','#598411','#ff2681'],
  ['bride', '#ff1b43','#fff1fa','#81ca1d'],
  ['cash', '#ffbd00','#78b72d','#b726ab'],
  ['orange', '#ffa900','#fc6111','#89cc28'],
  ['glass', '#23e2bc','#ff3d52','#aafff4'],
  ['sneaker', '#ff242e','#db8035','#efefff'],
  ['matcha', '#c5e51c','#ff1686','#8f33e0'],
  ['pigeon', '#ba78ff','#08e0ce','#f42b46'],
  ['skull', '#ff53ab','#ffe228','#30e9ff'],
].map(([id, ...colors]) => ({ id, colors }));

function picture(file) {
  const image = new Image();
  image.src = './assets/art/' + file + '.webp';
  return image;
}

export function loadCast() {
  for (const monster of cast) {
    monster.face = picture(monster.id);
    monster.hurt = picture(monster.id + '-hit');
  }
  return Promise.all(cast.flatMap(m => [m.face.decode(), m.hurt.decode()]));
}

export function sprite(ctx, picture, x, y, size, turn = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  const height = size * picture.naturalHeight / picture.naturalWidth;
  ctx.drawImage(picture, -size / 2, -height / 2, size, height);
  ctx.restore();
}
