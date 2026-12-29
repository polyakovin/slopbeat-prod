// Beaver March. Measured downbeats in the final MP3, in [beat, second] pairs.
// The pulse speeds up through the second bass break, then settles at 150 BPM.
const markers = [
  [0, .225], [4, 1.815], [16, 6.635], [20, 8.20], [28, 11.365],
  [36, 14.56], [68, 27.35], [116, 46.54], [180, 72.14], [220, 88.115],
  [252, 100.9], [284, 113.645], [292, 116.82], [316, 126.425],
  [348, 139.23], [380, 152.03],
];
export const timing = { secondsPerBeat: 60 / 150, offset: markers[0][1], markers };

export const bars = [
  // 0:00.23  The hum swells into short calls. The choir answers on the way down.
  ['L3......', 'L3......', 'L3......'],
  ['r.l...r.', 'r.l.r.l.', 'r.l.r.l.'],
  ['l.r.L1..', 'r.l.R1.l', 'r.l.R1.l'],
  ['r.l...r.', 'r.l.r.l.', 'r.l.r.l.'],
  ['L1.r.l..', 'R1.l.r..', 'R1.l.r..'],
  ['R2.....l', 'L2.....r', 'L2..r..l'],

  // 0:09.59  Two spoken lines with a breath between them, then the low growl.
  ['...r............', '...l.r..........', '...r.l..........'],
  ['.......l.....r..', '.......l..r..l..', '.......r..l..r..'],
  ['....L1..', '....R1..', '....L1..'],

  // 0:14.56  A drum stroke, then the low syllables. The voices return at 1:53.65.
  ['r...l...', 'l...r.l.', 'x..lr.l.'],
  ['r...l.r.', 'r.l.r.l.', 'r.l.r.l.'],
  ['l...r...', 'r.l.r.l.', 'r.l.r.l.'],
  ['l...r.l.', 'r.l.r.l.', 'r.l.r.l.'],

  // 0:20.96  Lead vocal. The last syllable stretches into the break.
  ['r.l..r..', 'r...l..r..l.....', 'r...l..r..l.....'],
  ['l.r..L1.', 'r.l.rL1.', 'r.l.rL1.'],
  ['r.l..r..', 'r.l.rl..', 'r.l.rl..'],
  ['l.r.L1..', 'r.l.R1..', 'r.l.R1..'],

  // 0:27.35  Two shouts, two thuds and the choir. The next reply comes in early.
  ['r.l.r.l.', 'l.r.l.r.', 'l.r.l.r.'],
  ['r...L1..', 'lr..L1..', 'l.r..l..R1......'],
  ['r.l...r.', 'r.l.r.l.', 'l.r.l.r.'],
  ['.l.R1...', '.r.L1...', '.l.R1...'],

  // 0:33.75  Rising vowels alternate with a low voice.
  ['L1..R1..', 'R1..L1..', 'L1..R1..'],
  ['L1..r.l.', 'R1..l.r.', 'L1..r.l.'],
  ['r.L1..R1', 'l.R1..L1', 'r.L1..R1'],
  ['....l.r.', '..r.l.r.', '..l.r.l.'],

  // 0:40.15  Follow the high voice, then the snare roll after it falls away.
  ['L3......', 'L3......', 'R3......'],
  ['..R1....', '..R1..l.', '..L1r.l.'],
  ['l...r...', 'r.l.r.l.', 'r.l.r.l.'],
  ['l...r.l.', 'r..l....r...l...', 'r..l..r.l...r...'],

  // 0:46.54  Bass riff. Alternate the low hits and clipped answers.
  ['r...l...', 'r.l.r.l.', 'l.r.l.r.'],
  ['r...l...', 'rl..r.l.', 'lr.lr.l.'],
  ['r...l...', 'rl..r.l.', 'rl.rl.r.'],
  ['r...l.r.', 'r.l.r.l.', 'l.r.l.r.'],

  // 0:52.94  The quick high vocal replaces the bass. A short drum break follows.
  ['l...r.l.', 'r.l.r.l.', 'l.r.l.r.'],
  ['r...L1..', 'r.l.R1..', 'l...r...L1r.....'],
  ['r...l.r.', 'l.r.l.r.', 'l.r.l.r.'],
  ['l..r..l.', 'lr.l..r.', 'l.r...l..r..l...'],

  // 0:59.34  Low chorus and the four high calls between kicks.
  ['R3......', 'L3......', 'R3...l..'],
  ['l..r..l.', 'rl.rl.r.', 'rl.rl.r.'],
  ['R3......', 'L3......', 'L3....r.'],
  ['.l.r.l.r', '.r.l.r.l', '.l.r.l.r'],
  ['L1..R1..', 'R1..L1..', 'L1r.L1..'],
  ['l..r..l.', 'rl.rl.r.', 'rl.rl.r.'],

  // 1:08.94  Spoken exchange. Leave the backing beat alone under the replies.
  ['r...l.r.', 'l.r.l.r.', 'l.r.l.r.'],
  ['L2....r.', 'L2....r.', 'L2....r.'],
  ['l.r.l.r.', 'l.r.l.r.', 'l.r.l.r.'],
  ['l...R1..', 'lr..L1..', 'lr..L1..'],

  // 1:15.33  Second verse with a busier second line.
  ['l...r.l.', 'rl..r.l.', 'rl..r.l.'],
  ['r..l..r.', 'r.lr..l.', 'r.lr..l.'],
  ['l.r.l.r.', 'r.l.r.l.', 'r.l.r.l.'],
  ['l.r.L1..', 'r.l.R1..', 'r.l.R1..'],

  // 1:21.72  The shouts return with a double drum answer.
  ['r.l.r.l.', 'l.r.l.r.', 'l.r.l.r.'],
  ['r...L1..', 'lr..L1..', 'l.r..l..R1......'],
  ['r.l...r.', 'r.l.r.l.', 'l.r.l.r.'],
  ['l.r.L1..', 'r.l.R1..', 'l.r.L1..'],

  // 1:28.11  Four climbing phrases, the last one cut short by a stutter.
  ['R1..L1..', 'L1..R1..', 'R1..L1..'],
  ['r..L1...', 'l..R1...', 'x..L1r..'],
  ['R1..L1..', 'L1..R1..', 'L1..R1..'],
  ['r..L1...', 'l..R1...', 'x..R1l..'],
  ['R1..L1..', 'L1..R1..', 'R1..L1..'],
  ['r..L1...', 'l..R1...', 'x..L1r..'],
  ['R1..L1..', 'L1..R1..', 'L1..R1..'],
  ['r..l..r.', 'lr.l..r.', 'l.r...l..r..l...'],

  // 1:40.90  Distorted bass, the sung hook, then a second pass a little faster.
  ['l...r...', 'lr..l.r.', 'rl.rl.r.'],
  ['l...r...', 'lr..l.r.', 'lr.lr.l.'],
  ['l...r..l', 'lr.lr..l', 'rl.rl..r'],
  ['..R2....', 'r.L2....', 'l.R2...l'],
  ['l...r...', 'r..lr.l.', 'r..lr.l.'],
  ['l...r...', 'rl..r.l.', 'rl.rl.r.'],
  ['l...r..l', 'rl.rl..r', 'lr.lr..l'],
  ['..R2....', 'l.R2....', 'r.L2....'],

  // 1:53.65  The soft opening figure builds into a full choir.
  ['l...r...', 'l...r.l.', 'x..lr.l.'],
  ['l...r...', 'r.l.r.l.', 'r.l.r.l.'],
  ['l...r...', 'r.l.r.l.', 'r.l.r.l.'],
  ['l...r...', 'r..lr.l.', 'r..lr.l.'],
  ['l...r...', 'r.l.r.l.', 'r.l.r.l.'],
  ['l...r...', 'r..lr.l.', 'r..lr.l.'],
  ['L1..R1..', 'R1..L1..', 'R1..L1..'],
  ['L2....r.', 'R2....l.', 'R2....l.'],

  // 2:06.43  Three call-and-response phrases. Whistles answer the middle one.
  ['l...r..l', 'rl.rl..r', 'rl.rl..r'],
  ['..r...l.', 'l.r.l.r.', 'l.r.l.r.'],
  ['r...l..r', 'lr.lr..l', 'lr.lr..l'],
  ['..l..r.l', 'r.lr.l.r', 'r.lr.l.r'],
  ['r...l..r', 'l..rl..r', 'l..rl..r'],
  ['..l...r.', 'l.r.l.r.', 'l.r.l.r.'],

  // 2:16.03  Growl, then an isolated spoken pickup.
  ['L3......', 'L3......', 'L3.r..r.'],
  ['R1.......l..r...', 'R1.......l..r...', 'L1.......r..l...'],

  // 2:19.23  Two high refrains separated by a percussion fill.
  ['L1..r.l.', 'L1.rl.r.', 'R1.lr.l.'],
  ['r...L1..', 'l.r.L1..', 'r...l...R1l.....'],
  ['R1..l.r.', 'R1.lr.l.', 'R1.lr.l.'],
  ['l..r..l.', 'rl.r..l.', 'r.l...r..l..r...'],
  ['R1..l.r.', 'R1.lr.l.', 'L1.rl.r.'],
  ['l...R1..', 'r.l.R1..', 'l...r...L1r.....'],
  ['L1..r.l.', 'L1.rl.r.', 'L1.rl.r.'],
  ['r...l...', 'l.r.l.r.', 'l.r.l.r.'],

  // 2:32.03  Hold the horn, then let the recording ring out.
  ['R3......', 'L3......', 'L3......'],
];
