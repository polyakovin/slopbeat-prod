import { timing, bars } from './hityao.js?v=0944efca5c18933c61db254318d9356527335806';
import * as tubular from './tubular-tunes.js?v=0944efca5c18933c61db254318d9356527335806';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
};
