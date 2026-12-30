import { timing, bars } from './hityao.js?v=f2722a6cf800513893dde228b747ac20782c8aae';
import * as tubular from './tubular-tunes.js?v=f2722a6cf800513893dde228b747ac20782c8aae';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
};
