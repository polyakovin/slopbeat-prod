import { timing, bars } from './hityao.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';
import * as tubular from './tubular-tunes.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';
import * as six from './six-fingers.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';
import * as polka from './midnight-polka.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';

export const songs = {
  hityao: { name: 'Bounce Back', file: 'music.mp3', timing, bars },
  'tubular-tunes': { name: 'Tubular Tunes', file: 'tubular-tunes.mp3', timing: tubular.timing, bars: tubular.bars },
  'six-fingers': { name: 'Santa’s Got Six Fingers', file: 'six-fingers.mp3', timing: six.timing, bars: six.bars },
  'midnight-polka': { name: 'Midnight Polka Bonanza', file: 'midnight-polka.mp3', timing: polka.timing, bars: polka.bars },
};
