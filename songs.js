import { timing, bars } from './hityao.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import * as tubular from './tubular-tunes.js?v=103464591e858b1494a4252b723d80c2212f9d88';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
};
