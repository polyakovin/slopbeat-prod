import { timing, bars } from './hityao.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import * as tubular from './tubular-tunes.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import * as six from './six-fingers.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import * as polka from './midnight-polka.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
  'six-fingers': { name: 'Santa’s Got Six Fingers', file: 'six-fingers.mp3', timing: six.timing, bars: six.bars },
  'midnight-polka': { name: 'Midnight Polka Bonanza', file: 'midnight-polka.mp3', timing: polka.timing, bars: polka.bars },
};
