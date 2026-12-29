import { asset } from './assets.js?v=86e9086524a41a07503f480c022f54dad069cd60';
import { catalog, inventory, killsPerSpin, spin } from './rewards.js?v=86e9086524a41a07503f480c022f54dad069cd60';
import { songs } from './songs.js?v=86e9086524a41a07503f480c022f54dad069cd60';

const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const categories = Object.keys(catalog);

export function disc(id) {
  return `<span class="disc ${id}" aria-hidden="true">${icon('pair')}</span>`;
}

function symbol(id) {
  if (catalog.music.includes(id)) return disc(id);
  const file = catalog.arsenal.includes(id) ? `weapons/${id}.svg` : `art/${id}.webp`;
  return `<img src="${asset(file)}" alt="">`;
}

function rotate(reel, index, prize) {
  // A whole window per symbol keeps the stopping position exact on resize.
  const count = 9 + 3 * index;
  const strip = reel.firstElementChild;
  const stops = Array.from({ length: count - 1 }, (_, i) => {
    const ids = catalog[categories[(i + index) % categories.length]];
    return symbol(ids[Math.floor(Math.random() * ids.length)]);
  });
  strip.innerHTML = [prize, ...stops, strip.innerHTML].join('');
  return strip.animate([
    { transform: `translateY(-${count * 100}%)` },
    { transform: 'translateY(5%)', offset: .94 },
    { transform: 'translateY(0)' },
  ], { duration: 930 + index * 330, easing: 'cubic-bezier(.20,.12,.22,1)' }).finished;
}

export function openMachine({ saved, t, format, audio, show, start, onPrize }) {
  const last = saved.machine?.prizes?.at?.(-1);
  const category = categories.find(key => catalog[key].includes(last));
  const preview = category ? [last, last, last] : ['avocado', 'rocket', 'neon-rush'];
  show(t.machine, `
    <div class="cabinet" aria-hidden="true">
      <div class="reels">${preview.map(id => `<div class="reel"><div>${symbol(id)}</div></div>`).join('')}</div>
    </div>
    <div class="machine-counts"></div>
    <div class="payout" role="status"></div>
    <div class="machine-action"></div>
    <div class="earn"></div>`, 'machine');

  const panel = document.querySelector('.machine #contents');
  const cabinet = panel.querySelector('.cabinet');
  const reels = [...panel.querySelectorAll('.reel')];
  const payout = panel.querySelector('.payout');
  const action = panel.querySelector('.machine-action');
  const earn = panel.querySelector('.earn');
  const visible = () => cabinet.closest('dialog[open].machine');
  function render(prize, fresh = false) {
    const { available, remaining, spins, kills } = inventory(saved);
    panel.querySelector('.machine-counts').innerHTML = categories.map(key =>
      `<div>${t[key]}<b>${format(available[key].length)}/${format(catalog[key].length)}</b></div>`).join('');
    if (prize) {
      const { id, category } = prize;
      const name = t.monsters[id]?.[0] ?? t.weaponNames[id] ?? songs[id].name;
      const label = !remaining ? t.collected : fresh ? t.prize : '';
      payout.innerHTML = `<small>${label ? label + ' · ' : ''}${t[category]}</small>
        <strong class="prizeName">${name}</strong>`;
    } else {
      payout.innerHTML = remaining
        ? `<span class="balance">${t.spins} <b>${format(spins)}</b></span>`
        : t.collected;
    }
    action.innerHTML = spins
      ? `<button class="primary" id="spinBtn">${icon('retry')}${t.spin}
          ${prize ? `<b aria-label="${t.spins} ${format(spins)}">${format(spins)}</b>` : ''}</button>`
      : `<button class="primary" id="machinePlay">${icon('play')}${t.play}</button>`;
    earn.innerHTML = remaining && spins < remaining
      ? `<p>${t.spinHint}</p><div class="meter"><progress max="${killsPerSpin}" value="${kills}" aria-label="${t.spinHint}"></progress>${format(kills)}/${format(killsPerSpin)}</div>`
      : '';
    const button = action.firstElementChild;
    button.onclick = spins ? roll : start;
    if (fresh) button.focus({ preventScroll: true });
  }

  async function roll() {
    const button = action.firstElementChild;
    if (button.disabled) return;
    button.disabled = true;
    const prize = spin(saved);
    // Save the draw before animation so closing or reloading can't lose a prize.
    onPrize();
    const face = symbol(prize.id);
    const sound = () => {
      if (!audio.muted && visible()) audio.effect('tick', .5);
    };
    if (!audio.muted) audio.ready().then(sound).catch(() => {});
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      payout.textContent = t.spinning;
      cabinet.classList.add('spinning');
      await Promise.allSettled(reels.map((reel, i) => rotate(reel, i, face).then(sound)));
      if (!visible()) return;
      cabinet.classList.remove('spinning');
    }
    for (const reel of reels) reel.firstElementChild.innerHTML = face;
    if (!audio.muted) audio.effect('smash', .45);
    render(prize, true);
  }
  render(category && { id: last, category });
}
