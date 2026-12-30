import { timing, bars } from './hityao.js?v=dfed3c871736926f41fd7b5759441d88d17ba06e';
import * as tubular from './tubular-tunes.js?v=dfed3c871736926f41fd7b5759441d88d17ba06e';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
};
