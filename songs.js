import { timing, bars } from './hityao.js?v=360f2781f4ba501b13840cdbd02e4e756752ac13';
import * as tubular from './tubular-tunes.js?v=360f2781f4ba501b13840cdbd02e4e756752ac13';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
};
