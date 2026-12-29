import { timing, bars } from './hityao.js?v=c3e546e62a8d7463ec5de0931689973a2d6f3c23';
import * as tubular from './tubular-tunes.js?v=c3e546e62a8d7463ec5de0931689973a2d6f3c23';
import * as beaver from './beaver-march.js?v=c3e546e62a8d7463ec5de0931689973a2d6f3c23';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
  'beaver-march': { name: 'Beaver March', file: 'beaver-march.mp3', timing: beaver.timing, bars: beaver.bars },
};
