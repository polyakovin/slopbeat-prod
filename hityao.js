// Bounce Back. The beat grid starts 36 ms into the recording.
export const timing = { secondsPerBeat: 60 / 124, offset: .036 };

// Each row is four beats. Columns are easy, normal and hard.
// l/r tap, L2/R2 hold for two beats, x hits both lanes.
// The vocal lands a sixteenth before the clap and an eighth after it.
const left = '..l.....r.l.r..l';
const right = '..r.....l.r.l..r';
const call = ['.r..l.r.', left, left];
const answer = ['.l..r.l.', right, right];
// Each whispered response straddles the bar line (6, 7, 0, 1).
const whisper = ['.r....l.', '.l....rl', '.l....rl'];
const reply = ['.l....r.', '.r....lr', '.r....lr'];
const pickup = ['r.l.r.l.', 'r.l.r...l...r..l', 'r.l.r...rl..r..l'];
const reprise = ['l.r.l.r.', 'l.r.l...r...l..r', 'l.r.l...lr..l..r'];
const high = '..r...l.r.l.r..l';
const low = '..l...r.l.r.l..r';
const chorus = ['..r..l.r', '.lr.lr.l', '.lr.lr.l'];

export const bars = [
  // 0:00.52  Two high calls before the first low answer.
  ['..l.r.l.', '....l...r...l..r', '....lr..lr..l..r'],
  ['.r..l.r.', '..l.....r...l..r', left],
  ['.l..r.l.', '..l.....r...l..r', right],
  ['.r....l.', '.L1...rl', '.l....rl'],
  pickup,
  ['.l..r.l.', '..r.....l...r..l', right],
  ['.r..l.r.', '..r.....l...r..l', left],
  ['.l....r.', '.R1...lr', '.r....lr'],
  reprise,

  // 0:17.70  The hook repeats over the drum entrance.
  call,
  answer,
  whisper,
  pickup,
  answer,
  call,
  reply,
  // 0:31.00  The whisper gives way to a short drum fill.
  ['l...r...', 'lrl.l...', 'lrl.x.l.'],

  // 0:33.42  Two sung lines with a sustained ending and a short reply.
  ['..l.r.l.', '..l.r.rl', '..lrlrlr'],
  ['l.R2....', 'r.L2....', 'l.R2l.l.'],
  ['.l.r..l.', '.r.lr.l.', '.lrlrlrl'],
  ['.r..L1..', 'rlr.L1..', 'rlr.L1r.'],
  ['..r.l.r.', '..r.l.rl', '..rlr.lr'],
  ['l.R2....', 'r.L2....', 'l.R2l.l.'],
  ['.r...l.r', '.r.l.r.l', '..r...l...rl..rl'],
  ['.l..r.l.', '.r..l.r.', '..rl....x...l...'],

  // 0:48.42  Sung refrain followed by two runs of clipped syllables.
  ['r.l.r.l.', 'l.r.l.r.', 'l...r...l...r..l'],
  ['.r..l.lr', '.l..r.lr', '.r..lrlr'],
  ['..l..r.l', 'l.r.lr.l', 'lrlrlrlr'],
  ['..r.l.r.', 'r.l.r.l.', 'lrl.x.r.'],
  ['l.r.l.r.', 'r.l.r.l.', 'r...l...r...l..r'],
  ['.l..r.rl', '.r..l.rl', '.l..rlrl'],
  ['..r..l.r', 'r.l.rl.r', 'rlrlrlrl'],
  ['..l.r.l.', 'l...l...r...l..r', 'r...x...r...l..r'],

  // 1:04.15  Return of the short vocal ending and whispered answer.
  call,
  answer,
  whisper,
  pickup,
  answer,
  call,
  reply,
  // 1:17.46  The fill stops before the new voice comes in at 1:18.91.
  ['l.....R3', 'lrl...R3', 'lrl.x.R3'],

  // 1:20.36  Follow the sustained vowel past the finger snap, then the rising voice.
  ['......l.', '......l.', '....l.r.'],
  ['r..l.R2.', 'r..lrL2.', 'l..rlR2.'],
  ['....l..r', '...rlr.l', '...lrl.r'],
  ['.l.R1..l', '.r.L1..r', '.l.R1..x'],
  chorus,
  chorus,
  ['..r..lR3', '.lr.lrL3', '.lr.lrL3'],
  ['......l.', '......rl', '......rl'],

  // 1:35.36  Lead stabs with the answering voice on the offbeat.
  pickup,
  ['.r.l..r.', high, high],
  ['.l.r..l.', high, high],
  ['.r.l..r.', '.r.l..lr', '.r.l..lr'],
  reprise,
  ['.l.r..l.', low, low],
  ['.r.l..r.', low, low],
  ['.l....r.', '.l....rl', '.l....rl'],
  // 1:50.36  Last whisper, three closing hits and a short bass response.
  ['l.l.r.l.', 'r.l.r...l...r..l', 'r.l.r...x...l..r'],
];
