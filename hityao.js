// Хитяо (Cover). The beat grid starts 36 ms into the recording.
// The first playable vocal syllable falls half a beat after the count-in.
export const timing = { secondsPerBeat: 60 / 124, offset: .036 };

// Each row is four beats. Columns are easy, normal and hard.
// l/r tap, L2/R2 hold for two beats, x hits both lanes. The sixteenth
// before the clap and the eighth after it belong to the same vocal phrase.
const call = ['.l..r...', '.l..r.l.', '..l.....r.l.r..l'];
const answer = ['.r..l...', '.r..l.r.', '..r.....l.r.l..r'];
const whisper = ['.l....r.', '.l....rl', '.l....rl'];
const pickup = ['r.l.r...', 'r.l.r.l.', 'r.l.r...l...r..l'];

export const bars = [
  // 0:02.21  The high voice finishes each call just after the clap.
  call,
  ['.r..l...', '.r..l.R1', '..r.....l.r.l..r'],
  whisper,
  pickup,
  answer,
  ['.l..r...', '.l..r.L1', '..l.....r.l.r..l'],
  ['.r....l.', '.r....lr', '.r....lr'],
  ['l.r.l...', 'l.r.l.r.', 'l.r.l...r...l..r'],

  // 0:17.70  Same hook over the drum entrance. Leave its breaths open.
  call,
  answer,
  whisper,
  pickup,
  answer,
  call,
  ['.r....l.', '.r....lr', '.r....lr'],
  // 0:31.00  The whisper gives way to a short drum fill.
  ['l...r...', 'l.r.l...', 'lrl.x.l.'],

  // 0:33.42  Two sung lines with a sustained ending and a short reply.
  ['..l...r.', '..l.r.l.', '..lrl.rl'],
  ['l.R2....', 'r.L2....', 'r.L2r.r.'],
  ['.l....r.', '.r.l..r.', '.l.rl.r.'],
  ['.l..R1..', '.l..R1..', '.lr.R1l.'],
  ['..r...l.', '..r.l.r.', '..rlr.lr'],
  ['r.L2....', 'l.R2....', 'l.R2l.l.'],
  ['.r...l..', '.r.l.r.l', '.r.l.r.l'],
  ['.r..l...', '.r..l.r.', '.r..x.l.'],

  // 0:48.42  Sung refrain and clipped responses, then a second pass.
  ['L1..r...', 'L1..r.l.', 'l.r.l.r.'],
  ['.l..r...', '.r..l..r', '.l..rl.r'],
  ['..l..r..', '..l.rl.r', '..r.lr.l'],
  ['..l...r.', '..l.r.l.', '..l.x.r.'],
  ['R1..l...', 'R1..l.r.', 'r.l.r.l.'],
  ['.r..l...', '.l..r..l', '.r..lr.l'],
  ['..r..l..', '..r.lr.l', '..l.rl.r'],
  ['..r.l...', '..r.l.r.', '..x.r.l.'],

  // 1:04.15  The short vocal ending returns, then the whispered answer.
  call,
  answer,
  whisper,
  pickup,
  answer,
  call,
  ['.r....l.', '.r....lr', '.r....lr'],
  // 1:17.46  The fill stops before the new voice comes in at 1:18.91.
  ['l.....R3', 'l.r...R3', 'lrl.x.R3'],

  // 1:20.36  Long notes, then a pickup ahead of the choral entrance.
  ['......l.', '......l.', '....l.r.'],
  ['r...l...', 'r...lr..', 'l...rl..'],
  ['r...L1..', 'l...R1..', 'r...L1.r'],
  ['.r.....l', '.l..r..l', '.l..r..l'],
  ['..r....l', '.rl.r..l', '.rl.r..l'],
  ['..r....l', '.rl.r..l', '.rl.r..l'],
  ['..r...L3', '.rl.r.L3', '.rl.r.L3'],
  ['.......r', '......rl', '......rl'],

  // 1:35.36  Lead stabs with the answering voice on the offbeat.
  ['..l...r.', '..l.r.l.', 'r.l.r...l...r..l'],
  ['.l.r..l.', '.r.lr.l.', '..r...l.r.l.r..l'],
  ['.l.r..l.', '.r.lr.l.', '..r...l.r.l.r..l'],
  ['.l.r..l.', '.r.l..rl', '.r.l..lr'],
  ['..r...l.', '..r.l.r.', 'l.r.l...r...l..r'],
  ['.r.l..r.', '.l.rl.r.', '..l...r.l.r.l..r'],
  ['.r.l..r.', '.l.rl.r.', '..l...r.l.r.l..r'],
  ['.r....l.', '.l....lr', '.l....lr'],
  // 1:50.84  No lead remains. Land on the three closing hits.
  ['..l.r.l.', '..l.r.l.', '..x.x.x.'],
];
