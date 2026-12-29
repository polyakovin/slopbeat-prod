import { timing, bars } from './hityao.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import * as tubular from './tubular-tunes.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import * as beaver from './beaver-march.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
  'beaver-march': { name: 'Beaver March', file: 'beaver-march.mp3', timing: beaver.timing, bars: beaver.bars },
};
