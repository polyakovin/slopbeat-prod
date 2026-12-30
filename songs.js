import { timing, bars } from './hityao.js?v=a29f93a0434690269446add81176ae787e6eede3';
import * as tubular from './tubular-tunes.js?v=a29f93a0434690269446add81176ae787e6eede3';
import * as six from './six-fingers.js?v=a29f93a0434690269446add81176ae787e6eede3';
import * as polka from './midnight-polka.js?v=a29f93a0434690269446add81176ae787e6eede3';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
  'six-fingers': { name: 'Santa’s Got Six Fingers', file: 'six-fingers.mp3', timing: six.timing, bars: six.bars },
  'midnight-polka': { name: 'Midnight Polka Bonanza', file: 'midnight-polka.mp3', timing: polka.timing, bars: polka.bars },
};
