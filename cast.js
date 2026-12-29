// The spill colours are sampled by eye from each character's ink and highlights.
export const cast = [
  ['banana', 'Бананяк', 'На вопрос «Ты кот или банан?» стабильно отвечает «Безусловно!».', '#ffcf00','#ff7109','#ff5278'],
  ['octo', 'Тостоног', 'Закинул два куска хлеба. Достал восемь щупалец и рецепт сырников.', '#2cf4ff','#a422ee','#fb218c'],
  ['fish', 'Фугу-рамен', 'Заваривается три минуты. Лапшу на уши вешает за две секунды.', '#ff2470','#ffb500','#fff1ce'],
  ['hand', 'Дай шесть', '«Нарисуй обычную ладонь». Попытка № 846.', '#ffce00','#ff7907','#70caff'],
  ['tears', 'Мяудрама', 'Его не поздравили с днём рождения. В третий раз за сегодня.', '#83ebff','#f4e7ff','#ff54bf'],
  ['shrimp', 'Креветаминь', 'Прокрутишь мимо, и удача уйдёт к соседу. Напиши «Аминь».', '#ff8f44','#ffcf20','#f7daff'],
  ['avocado', 'Авокачо', 'Вчера был твёрдым. Сегодня жмёт двести. Завтра уже поздно.', '#aff20f','#598411','#ff2681'],
  ['bride', 'Ягодрама', 'На свадьбе узнала, что жених уже полгода живёт с грушей.', '#ff1b43','#fff1fa','#81ca1d'],
  ['cash', 'Ананас Бизнес', 'Продал курс «Как заработать миллион». Купил курс «Как вернуть грушу».', '#ffbd00','#78b72d','#b726ab'],
  ['orange', 'Мандаринка', 'Очень хочет узнать, откуда у мамы столько долек.', '#ffa900','#fc6111','#89cc28'],
  ['glass', 'АСМРбуз', 'Сделан из стекла. Хрустит на весь интернет. Смотреть в наушниках.', '#23e2bc','#ff3d52','#aafff4'],
  ['sneaker', 'Капикросс', 'Сбежал из зоопарка. Левая кроссовка всё ещё там.', '#ff242e','#db8035','#efefff'],
  ['matcha', 'Матча Диджеевна', 'Сводит треки. Не сводит концы с концами без сиропа за доплату.', '#c5e51c','#ff1686','#8f33e0'],
  ['pigeon', 'Голубоинг', 'Вылет с подоконника задерживается. Идёт дозаправка пшеном.', '#ba78ff','#08e0ce','#f42b46'],
  ['skull', 'Доктор Фактик', '«Вот что будет с твоим телом, если смотреть ролики про своё тело».', '#ff53ab','#ffe228','#30e9ff'],
].map(([id, name, bio, ...colors]) => ({ id, name, bio, colors }));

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
