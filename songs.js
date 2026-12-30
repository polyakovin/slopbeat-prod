import { timing, bars } from './hityao.js?v=77eaf152dc1e5badc52758a8d8993dfc809886a3';
import * as tubular from './tubular-tunes.js?v=77eaf152dc1e5badc52758a8d8993dfc809886a3';
import * as six from './six-fingers.js?v=77eaf152dc1e5badc52758a8d8993dfc809886a3';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
  'six-fingers': { name: 'Santa’s Got Six Fingers', file: 'six-fingers.mp3', timing: six.timing, bars: six.bars },
};
