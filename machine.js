import { asset, creatureFiles, weaponFiles } from './assets.js?v=f2722a6cf800513893dde228b747ac20782c8aae';
import { catalog, inventory } from './rewards.js?v=f2722a6cf800513893dde228b747ac20782c8aae';
import { songs } from './songs.js?v=f2722a6cf800513893dde228b747ac20782c8aae';

const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const categories = Object.keys(catalog);

export function disc(id) {
  return `<span class="disc ${id}" aria-hidden="true">${icon('pair')}</span>`;
}

function symbol(id) {
  if (catalog.music.includes(id)) return disc(id);
  const [file] = catalog.arsenal.includes(id) ? weaponFiles(id) : creatureFiles(id);
  return `<img src="${asset(file)}" alt="">`;
}

function rotate(reel, index, prize, reelSymbols) {
  // A whole window per symbol keeps the stopping position exact on resize.
  const count = 9 + 3 * index;
  const strip = reel.firstElementChild;
  const stops = Array.from({ length: count - 1 }, () =>
    symbol(reelSymbols[Math.floor(Math.random() * reelSymbols.length)]));
  strip.innerHTML = [prize, ...stops, strip.innerHTML].join('');
  return strip.animate([
    { transform: `translateY(-${count * 100}%)` },
    { transform: 'translateY(5%)', offset: .94 },
    { transform: 'translateY(0)' },
  ], { duration: 930 + index * 330, easing: 'cubic-bezier(.20,.12,.22,1)' }).finished;
}

export async function openMachine({ saved, prize, t, format, audio, show, lineup }) {
  const reelSymbols = Object.values(lineup).flat();
  const preview = [lineup.creatures[0], lineup.arsenal[0], lineup.creatures.at(-1)];
  show(t.machine, `
    <div class="cabinet" aria-hidden="true">
      <div class="reels">${preview.map(id => `<div class="reel"><div>${symbol(id)}</div></div>`).join('')}</div>
    </div>
    <div class="machine-counts"></div>
    <div class="payout" role="status">${t.spinning}</div>`, 'machine');

  const panel = document.querySelector('.machine #contents');
  const cabinet = panel.querySelector('.cabinet');
  const reels = [...panel.querySelectorAll('.reel')];
  const { available, remaining } = inventory(saved);
  const { id, category } = prize;
  const face = category === 'music' || reelSymbols.includes(id) ? symbol(id) : icon('cup');
  const counts = spinning => categories.map(key => {
    const count = available[key].length - (spinning && key === category ? 1 : 0);
    return `<div>${t[key]}<b>${format(count)}/${format(catalog[key].length)}</b></div>`;
  }).join('');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && cabinet.animate) {
    panel.querySelector('.machine-counts').innerHTML = counts(true);
    cabinet.classList.add('spinning');
    await Promise.allSettled(reels.map(async (reel, i) => {
      await rotate(reel, i, face, reelSymbols);
      if (!audio.muted) audio.effect('tick', .5);
    }));
    cabinet.classList.remove('spinning');
  }
  for (const reel of reels) reel.firstElementChild.innerHTML = face;
  if (!audio.muted) audio.effect('smash', .45);
  const name = t.monsters[id]?.[0] ?? t.weaponNames[id] ?? songs[id].name;
  panel.querySelector('.machine-counts').innerHTML = counts(false);
  panel.querySelector('.payout').innerHTML = `
    <small>${remaining ? t.prize : t.collected} · ${t[category]}</small>
    <strong class="prizeName">${name}</strong>`;
}
