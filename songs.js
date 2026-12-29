import { timing, bars } from './hityao.js?v=dcb1d3477c8c2e332a7bd2f9f75ff275f4d49378';
import * as tubular from './tubular-tunes.js?v=dcb1d3477c8c2e332a7bd2f9f75ff275f4d49378';
import * as beaver from './beaver-march.js?v=dcb1d3477c8c2e332a7bd2f9f75ff275f4d49378';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
  'beaver-march': { name: 'Beaver March', file: 'beaver-march.mp3', timing: beaver.timing, bars: beaver.bars },
};
