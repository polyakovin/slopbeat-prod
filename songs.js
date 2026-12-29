import { timing, bars } from './hityao.js?v=7b3c96a448b256a8a8c58c62b56afcf031444e9c';
import * as tubular from './tubular-tunes.js?v=7b3c96a448b256a8a8c58c62b56afcf031444e9c';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
};
