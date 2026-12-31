import { asset, cachedAssets } from './assets.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';
import { beatAt, makeChart, Round } from './rhythm.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';
import { songs } from './songs.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';
import { canStart, inventory, lineup, recordsFor, spin } from './rewards.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';
import { openMachine, disc } from './machine.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';
import { cast, loadCast, sprite } from './cast.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';
import { loadWeapons } from './weapons.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';
import { languages, selectLanguage } from './i18n.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';
import { AudioPlayer, defaultVolume } from './audio.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';
import { Slime } from './slime.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';
import { Field, scaleCanvas } from './field.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const storeKey = 'slopbeat-v1';
const saved = { difficulty: 'normal', muted: false, records: {}, kills: {} };
try {
  const data = JSON.parse(localStorage.getItem(storeKey));
  if (data && Object.hasOwn(languages.en.levels, data.difficulty)) Object.assign(saved, data);
} catch { /* Play without persistence in restricted browser contexts. */ }
if (!Number.isInteger(saved.volume) || saved.volume < 1 || saved.volume > 100) delete saved.volume;
for (const key of ['musicVolume', 'effectsVolume']) {
  if (!Number.isInteger(saved[key]) || saved[key] < 0 || saved[key] > 100) delete saved[key];
}
if (saved.musicVolume === 0 && saved.effectsVolume === 0) {
  saved.muted = true;
  delete saved.musicVolume;
  delete saved.effectsVolume;
}

function save() {
  try { localStorage.setItem(storeKey, JSON.stringify(saved)); } catch { /* Session only. */ }
}

const menu = $('#menu');
const game = $('#game');
const skyline = $('.backdrop.wide');
const dialog = $('#popup');
const notice = $('#notice');
const offlineStatus = $('#offlineStatus');
const musicVolume = $('#musicVolume');
const effectsVolume = $('#effectsVolume');
const volumeBtn = $('#volumeBtn');
const audio = new AudioPlayer();
const visuals = Promise.all([
  ...Array.from(document.images, image => image.decode()),
  ...Array.from(document.fonts, font => font.load()),
]);
// A preload may fail before Play is pressed. launch() awaits the original promise.
visuals.catch(() => {});
const inputs = [null, null];
let state = 'menu';
export const canRefresh = () => state === 'menu' && !dialog.open;
let round, field, offset, frame, unlocked;
let currentTime = 0;
let roundSong;
let previousHolds;
let offline = navigator.onLine ? null : await cachedAssets();
const playable = () => lineup(saved, offline);
let controlled, releaseStartup, lastSelection;
const startup = new Promise(resolve => { releaseStartup = resolve; });

function preload({ available, song }) {
  return Promise.all([
    visuals, loadCast(available.creatures), loadWeapons(available.arsenal),
    audio.preload(available.arsenal, songs[song]?.file),
  ]);
}

async function prepareMenu(selection) {
  lastSelection = selection;
  if (controlled) setOfflineStatus('preparing');
  let status = 'unavailable';
  try {
    const [, , , sounds] = await preload(selection);
    if (controlled && canStart(selection) && sounds.every(Boolean)) {
      const files = await cachedAssets();
      const cached = lineup(saved, files);
      if (canStart(cached) && cached.song === selection.song &&
          files.has('audio/hit.wav') && files.has('audio/smash.wav')) {
        status = navigator.onLine ? 'ready' : 'offline';
      }
    }
  } catch { /* Play reports failed preloads. */ }
  if (selection === lastSelection) setOfflineStatus(status);
}

export async function prepareAssets(hasWorker) {
  const local = navigator.onLine ? null : await cachedAssets();
  if (local && navigator.onLine) return;
  offline = local;
  const first = controlled === undefined;
  controlled = hasWorker;
  if (first || state === 'menu') updateMenu({ load: true });
  releaseStartup();
}

let t, format, percent;
export function setOfflineStatus(status) {
  offlineStatus.dataset.state = status;
  offlineStatus.textContent = t.offlineStatus[status];
  offlineStatus.hidden = false;
}

function applyLanguage() {
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
  const language = selectLanguage(saved.language, preferences);
  if (!language.manual) delete saved.language;
  t = language.text;
  format = language.format;
  percent = language.percent;
  document.documentElement.lang = language.code;
  $('meta[name="description"]').content = t.description;
  for (const node of $$('[data-text]')) node.textContent = t[node.dataset.text];
  for (const node of $$('[data-label]')) node.setAttribute('aria-label', t[node.dataset.label]);
  $('#languageBtn').title = t.language + ' · ' + t.name;
  if (!offlineStatus.hidden) setOfflineStatus(offlineStatus.dataset.state);
  if (!notice.hidden) notice.textContent = t.error;
  updateMenu();
}

function updateMenu({ load = false } = {}) {
  const selection = playable();
  const { available, song = inventory(saved).song } = selection;
  $('#levelBtn').dataset.level = saved.difficulty;
  $('#difficulty').textContent = t.levels[saved.difficulty][0];
  $('#record').textContent = format(recordsFor(saved, song)[saved.difficulty] || 0);
  $('#galleryBtn').hidden = !available.creatures.some(id => saved.kills[id] > 0);
  const canChoose = available.music.length > 1;
  $('#musicBtn').hidden = !canChoose;
  $('#songTitle').hidden = canChoose;
  $(canChoose ? '#musicBtn span' : '#songTitle span').textContent = songs[song].name;
  $('#musicBtn').setAttribute('aria-label', t.music + ' · ' + songs[song].name);
  if (load && controlled !== undefined) prepareMenu(selection);
  updateSound();
}

function updateSound() {
  musicVolume.value = saved.muted ? 0 : saved.musicVolume ?? saved.volume ?? defaultVolume.music;
  effectsVolume.value = saved.muted ? 0 : saved.effectsVolume ?? saved.volume ?? defaultVolume.effects;
  applySound();
}

function applySound() {
  audio.setVolumes(musicVolume.valueAsNumber / 100, effectsVolume.valueAsNumber / 100);
  const summary = [t.volume];
  for (const slider of [musicVolume, effectsVolume]) {
    const value = percent(slider.valueAsNumber / 100);
    slider.style.setProperty('--level', slider.value + '%');
    slider.setAttribute('aria-valuetext', value);
    slider.nextElementSibling.value = value;
    summary.push(slider.labels[0].textContent + ' ' + value);
  }
  volumeBtn.title = summary.join(' · ');
  volumeBtn.setAttribute('aria-label', volumeBtn.title);
  for (const button of $$('.sound')) {
    button.setAttribute('aria-label', audio.muted ? t.unmute : t.mute);
    button.querySelector('use').setAttribute('href', audio.muted ? '#muted' : '#speaker');
  }
}
applyLanguage();
menu.hidden = false;
volumeBtn.onclick = () => {
  show(t.volume, '', 'has-volume');
  musicVolume.focus({ preventScroll: true });
};
for (const slider of [musicVolume, effectsVolume]) {
  // Commit only the finished drag so mute can restore the last audible mix.
  slider.oninput = applySound;
  slider.onchange = () => {
    saved.muted = audio.muted;
    if (!saved.muted) {
      saved.musicVolume = musicVolume.valueAsNumber;
      saved.effectsVolume = effectsVolume.valueAsNumber;
      delete saved.volume;
    }
    save();
  };
}
for (const button of $$('.sound')) {
  button.onclick = () => {
    saved.muted = !saved.muted;
    updateSound();
    save();
  };
}

function show(title, html, className = '') {
  $('#dialogTitle').textContent = title;
  $('#contents').innerHTML = html;
  dialog.className = className;
  $('#closeBtn').hidden = state !== 'menu';
  dialog.showModal();
  $('.panel').scrollTop = 0;
}
function closePanel() {
  if (state === 'menu') dialog.close();
  else if (state === 'paused') resume();
  else if (state === 'finished') home();
}
$('#closeBtn').onclick = closePanel;
dialog.oncancel = event => {
  event.preventDefault();
  closePanel();
};
dialog.onclick = event => {
  if (event.target === dialog && state === 'menu') closePanel();
};

$('#languageBtn').onclick = () => {
  const choices = Object.entries(languages).map(([code, language]) =>
    `<button data-language="${code}" lang="${code}" aria-pressed="${code === document.documentElement.lang}">
      ${language.name}
    </button>`).join('');
  show(t.language, `<div class="languages">${choices}</div>`);
  for (const button of $$('.languages button')) {
    button.onclick = () => {
      saved.language = button.dataset.language;
      applyLanguage();
      save();
      dialog.close();
    };
  }
};

$('#levelBtn').onclick = () => {
  const records = recordsFor(saved, playable().song ?? inventory(saved).song);
  const choices = Object.entries(t.levels).map(([id, [name, help]]) =>
    `<button class="choice" data-level="${id}" aria-pressed="${id === saved.difficulty}">
      <i class="bars"><i></i><i></i><i></i></i>${name}
      <strong>${icon('cup')}${format(records[id] || 0)}</strong>
      <small>${help}</small>
    </button>`).join('');
  show(t.difficulty, '<div class="choices">' + choices + '</div>');
  for (const button of $$('.choice')) {
    button.onclick = () => {
      saved.difficulty = button.dataset.level;
      save();
      updateMenu();
      dialog.close();
    };
  }
};

$('#musicBtn').onclick = () => {
  const { available, song } = playable();
  const tracks = available.music.map(id =>
    `<button data-song="${id}" aria-pressed="${id === song}">${disc(id)}${songs[id].name}</button>`).join('');
  show(t.music, `<div class="song-list">${tracks}</div>`);
  for (const button of $$('.song-list button')) {
    button.onclick = () => {
      saved.song = button.dataset.song;
      save();
      updateMenu({ load: true });
      dialog.close();
    };
  }
};

$('#helpBtn').onclick = () => {
  show(t.help, `
    <p class="description">${t.intro}</p>
    <div class="how"><span><img src="${asset('weapons/hammer.webp')}" alt="${t.weaponNames.hammer}"></span>
      <div><b>${t.tap}</b><p class="description">${t.tapHint}</p></div>
    </div>
    <div class="how"><span><img src="${asset('weapons/chainsaw.webp')}" alt="${t.weaponNames.chainsaw}"></span>
      <div><b>${t.hold}</b><p class="description">${t.holdHint}</p></div>
    </div>
    <p class="desktop description">${t.keyboard}</p>
    <button class="primary start">${icon('play')}${t.play}</button>`);
  $('.start').onclick = start;
};

async function openGallery() {
  const selection = playable();
  const found = cast.filter(m => selection.available.creatures.includes(m.id) && saved.kills[m.id] > 0);
  if (!found.length) return;
  try {
    if (controlled === undefined) await Promise.all([audio.resume(), startup]);
    await Promise.all([loadCast(found.map(m => m.id)), audio.ready().catch(() => {})]);
  } catch {
    if (state === 'menu' && !dialog.open) problem();
    return;
  }
  if (state !== 'menu' || dialog.open) return;
  const cards = found.map(m => `<button aria-label="${t.monsters[m.id][0]}"><img src="${m.face.src}" alt=""></button>`).join('');
  show(t.gallery, `
    <button class="portrait" aria-label="${t.hitMonster}"><canvas></canvas></button>
    <div class="bio"><b></b><p></p><small></small></div>
    <div class="specimens">${cards}</div>
    <p class="hint">${t.portraitHint}</p>`, 'gallery');

  const canvas = $('.portrait canvas');
  const cardsUI = $$('.specimens button');
  let monster, slime, impact, animation;
  let surface = scaleCanvas(canvas);
  const draw = () => {
    const { width, height, ctx } = surface;
    ctx.clearRect(0, 0, width, height);
    const time = performance.now() / 1000;
    const age = time - impact;
    const size = height * .81;
    slime.draw(ctx, time, false);
    sprite(ctx, age < .38 ? monster.hurt : monster.face, width / 2, height / 2, size);
    slime.draw(ctx, time, true);
    if (age < .65 && dialog.open) animation = requestAnimationFrame(draw);
  };
  function select(index) {
    monster = found[index];
    slime = new Slime();
    impact = -1;
    cancelAnimationFrame(animation);
    cardsUI.forEach((btn, i) => btn.setAttribute('aria-pressed', i === index));
    const [name, bio] = t.monsters[monster.id];
    $('.bio b').textContent = name;
    $('.bio p').textContent = bio;
    $('.bio small').textContent = t.defeated(format(saved.kills[monster.id]));
    draw();
  }
  cardsUI.forEach((btn, i) => btn.onclick = () => select(i));
  select(0);
  $('.portrait').onclick = () => {
    cancelAnimationFrame(animation);
    impact = performance.now() / 1000;
    slime.burst(canvas.clientWidth / 2, canvas.clientHeight / 2, canvas.clientHeight * .77, monster.colors, impact, true);
    audio.effect('smash', .7);
    draw();
  };
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(animation);
    surface = scaleCanvas(canvas);
    if (dialog.open) draw();
  });
  resize.observe(canvas);
  dialog.addEventListener('close', () => {
    resize.disconnect();
    cancelAnimationFrame(animation);
  }, { once: true });
}
$('#galleryBtn').onclick = openGallery;

const combo = $('#combo');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let comboPulse;

function updateHud(type) {
  // A previous note expiring after a successful tap must not cancel its pulse.
  if (type === 'hold' || (type === 'miss' && round.combo > 0)) return;
  $('#score').textContent = format(round.score);
  combo.textContent = '×' + format(round.combo);
  comboPulse?.cancel();
  if (type === 'hit' && !reducedMotion.matches && combo.animate) {
    comboPulse = combo.animate([
      { scale: '.92 1.08', color: 'white' },
      { scale: '1.24', color: '#fffbd5', offset: .2 },
      { scale: '.96 1.03', offset: .65 },
      { scale: '1' },
    ], 260);
  }
}

function judgement(event) {
  const travelTime = field.judge(event, currentTime);
  audio.attack(event, travelTime);
  // A hold has two judgements. Give tactile feedback only on the press.
  if (event.type === 'hold' || (event.type === 'hit' && !event.note.length)) {
    try { navigator.vibrate?.(18); } catch { /* Vibration may be blocked. */ }
  }
  if (event.defeated) {
    const id = cast[event.target.monster].id;
    if (!saved.kills[id]) unlocked++;
    saved.kills[id] = (saved.kills[id] || 0) + 1;
    save();
  }
  updateHud(event.type);
}

function tick() {
  if (state !== 'playing') return;
  currentTime = audio.time();
  round.update(currentTime);
  field.draw(round, currentTime, inputs.map(id => id !== null));
  const duration = audio.duration;
  $('#progress').style.transform = 'scaleX(' + Math.min(1, Math.max(0, currentTime / duration)) + ')';
  if (currentTime >= duration) finish();
  else frame = requestAnimationFrame(tick);
}

function problem() {
  home();
  notice.textContent = t.error;
  notice.hidden = false;
}

async function launch(newRound) {
  if (state === 'loading' || state === 'playing') return;
  state = 'loading';
  dialog.close();
  menu.inert = game.inert = true;
  notice.textContent = t.loading;
  notice.hidden = false;
  try {
    // Unlock sound in the tap handler even on the very first, fast Play.
    if (controlled === undefined) await Promise.all([audio.resume(), startup]);
    const selection = playable();
    if (newRound && !canStart(selection)) throw Error('Incomplete round');
    await Promise.all([newRound && preload(selection), audio.readyForRound()]);
    menu.hidden = true;
    game.hidden = false;
    if (newRound) {
      unlocked = 0;
      field = new Field($('#field'), t, skyline);
      const { available, song } = selection;
      roundSong = song;
      const { timing, bars } = songs[song];
      const beats = beatAt(timing, audio.duration);
      const chart = makeChart(saved.difficulty, beats, available, bars, previousHolds);
      round = new Round(chart, timing, saved.difficulty, judgement);
      offset = round.startTime;
    }
    field.resize();
    field.clearEffects();
    updateHud();
    audio.start(offset);
    state = 'playing';
    tick();
    if (document.hidden) pause();
  } catch (error) {
    console.error(error);
    problem();
  } finally {
    menu.inert = game.inert = false;
    if (state !== 'menu') notice.hidden = true;
  }
}
const start = () => launch(true);
const resume = () => launch(false);
$('#playBtn').onclick = start;

function stop() {
  audio.stop();
  comboPulse?.cancel();
  cancelAnimationFrame(frame);
  inputs.fill(null);
}
function home() {
  stop();
  state = 'menu';
  dialog.close();
  skyline.style.transform = '';
  game.hidden = true;
  menu.hidden = false;
  updateMenu({ load: true });
}

function pause() {
  if (state !== 'playing') return;
  currentTime = audio.time();
  round.update(currentTime);
  if (currentTime >= audio.duration) return finish();
  // Give the player another run-up to any outstanding note, including a held one.
  offset = Math.min(currentTime, round.suspend()) - 1.5;
  if (offset < 0) offset = round.startTime;
  stop();
  state = 'paused';
  show(t.paused, `
    <button id="resumeBtn" class="primary">${icon('play')}${t.resume}</button>
    <div class="row">
      <button class="minor" id="homeBtn">${icon('home')}${t.menu}</button>
      <button class="minor" id="againBtn">${icon('retry')}${t.restart}</button>
    </div>`, 'has-volume');
  $('#resumeBtn').onclick = resume;
  $('#againBtn').onclick = start;
  $('#homeBtn').onclick = home;
}
$('#pauseBtn').onclick = pause;
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
window.addEventListener('resize', () => {
  if (state === 'playing') field.resize();
});

async function finish() {
  if (state !== 'playing') return;
  state = 'reward';
  stop();
  previousHolds = new Set(round.notes.filter(n => n.length).map(n => n.weapon));
  // A music prize selects the next song. Credit the round to the one just played.
  const records = recordsFor(saved, roundSong);
  const record = round.score > (records[saved.difficulty] || 0);
  if (record) records[saved.difficulty] = round.score;
  const prize = spin(saved);
  if (prize?.category === 'music' && offline && !playable().available.music.includes(prize.id)) {
    saved.song = roundSong;
  }
  if (record || prize) save();
  if (prize) {
    const selection = playable();
    preload(selection).catch(() => {});
    await openMachine({ saved, prize, t, format, audio, show, lineup: selection.available });
  }
  state = 'finished';
  const stat = (title, value) => `<div><b>${value}</b>${title}</div>`;
  const title = record ? t.newBest : t.results;
  const summary = `
    <div class="results">
      ${prize ? '<b class="result-title">' + title + '</b>' : ''}
      <strong class="total">${format(round.score)}</strong>
      <span>${unlocked ? t.gallery + ' +' + format(unlocked) : t.score}</span>
      <div class="stats">
        ${stat(t.hits, format(round.hits) + '/' + format(round.notes.length))}
        ${stat(t.accuracy, percent(round.accuracy / 100))}
        ${stat(t.combo, '×' + format(round.bestCombo))}
      </div>
    </div>
    <button class="primary" id="againBtn">${icon('retry')}${t.again}</button>
    <div class="row"><button class="minor" id="homeBtn">${icon('home')}${t.menu}</button>
      ${cast.some(m => saved.kills[m.id]) ? '<button class="minor" id="collection">' + icon('book') + t.gallery + '</button>' : ''}
    </div>`;
  if (prize) {
    $('#contents').insertAdjacentHTML('beforeend', `<section class="summary">${summary}</section>`);
    $('#againBtn').focus({ preventScroll: true });
  } else {
    show(title, summary);
  }
  $('#againBtn').onclick = start;
  $('#homeBtn').onclick = home;
  if ($('#collection')) $('#collection').onclick = () => { home(); openGallery(); };
}

function press(lane, id) {
  if (state !== 'playing' || inputs[lane] !== null) return;
  inputs[lane] = id;
  currentTime = audio.time();
  round.press(lane, currentTime);
}
function release(id) {
  const lane = inputs.indexOf(id);
  if (lane === -1 || state !== 'playing') return;
  inputs[lane] = null;
  currentTime = audio.time();
  round.release(lane, currentTime);
}

game.addEventListener('contextmenu', event => event.preventDefault());
game.addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('.hud') || state !== 'playing') return;
  event.preventDefault();
  game.setPointerCapture(event.pointerId);
  press(event.clientX < innerWidth / 2 ? 0 : 1, event.pointerId);
});
for (const type of ['pointerup', 'lostpointercapture']) {
  game.addEventListener(type, event => release(event.pointerId));
}
game.addEventListener('pointercancel', event => {
  if (inputs.includes(event.pointerId)) pause();
});
const keys = { KeyF: 0, KeyJ: 1, ArrowLeft: 0, ArrowRight: 1 };
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
  const key = event.code;
  if (state === 'playing' && Object.hasOwn(keys, key)) {
    event.preventDefault();
    press(keys[key], key);
  } else if (state === 'playing' && (key === 'Space' || key === 'Escape')) {
    event.preventDefault();
    pause();
  } else if (key === 'Space' && state === 'paused' && !event.target.closest('.volume-control')) {
    event.preventDefault();
    resume();
  }
});
window.addEventListener('keyup', event => release(event.code));
