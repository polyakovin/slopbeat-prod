// Santa’s Got Six Fingers. Twelve slots follow the swung bell and bass figures.
export const timing = { secondsPerBeat: 60 / 145, offset: .060 };

export const bars = [
  // 0:00  Bells trade triplet pickups with the first bass growl.
  ['l.r.l.r.', 'l.r.l.r.', 'l.r.l.r.'],
  ['l..r..l.r.l.', 'l..r..l.r.l.', 'l.rl.rl.r.l.'],
  ['r.l.r.l.', 'r.l.r.l.', 'r.lr.lr.lr.l'],
  ['r.l.r...', 'r..l..r.l.r.', 'r.lr..l.r.l.'],

  // 0:06.68  Four sung lines. Let the high note ring across the breath.
  ['l.r.l.r.', 'l.r.l.r.', 'r.lr..l..r.l'],
  ['l.r.l...', 'l.r.l..r', 'r.lrl..r'],
  ['r.l.r.l.', 'l.r.l.r.', 'l.rl.rl.rl..'],
  ['r.l.r...', 'l.r.l.r.', 'r..l.rl.rl..'],
  ['l...r.l.', 'l.r.l.r.', 'r.lr.lr..l..'],
  ['r.l.R1..', 'l.r.L1..', 'r.lr..L1....'],
  ['l.r.l.r.', 'r.l.r.l.', 'rlrlrlrl'],

  // 0:18.27  The shout starts on the last beat, ahead of the drop.
  ['l.r.l.r.', 'r.l.r.l.', 'rlr.lrlr'],
  ['l.r.l.r.', 'r.l.r.l.', 'l.r.x.l.'],
  ['.l....r..l..', '.r.l..r..l..', '.r.l.rl..r..'],
  ['r.l.r.l.', 'r..l..r..l.r', 'x..l..r.lr.l'],
  ['.r....l..r..', '.l.r..l..r..', '.r.l.rl..r..'],

  // 0:26.54  Bell replies in the gaps between spoken lines.
  ['l..r....l...', 'l..r..l.r...', 'l..r..l.r...'],
  ['r...l.....r.l...', 'l...r..l..r.l...', 'l...r..l..r.l...'],

  // 0:29.85  Bass swells. The next verse comes in a beat before the bar.
  ['R1..L1..', 'R1..L1..', 'R2..L2..'],
  ['R1..l.r.', 'R1..l.r.', 'R2..l.r.'],
  ['l.r.l.r.', 'l.r.l.r.', 'l..r.lr.lr.l'],
  ['l.r.l.r.', 'l.r.l.r.', 'r.lrlrlr'],
  ['l.r.L1..', 'l.r.L1..', 'l..r.lR1....'],

  // 0:38.13  Leave the drum alone before the close-up vocal.
  ['..r.L1..', '..r.L1..', '..l.R1..'],

  // 0:39.78  Whispered count. Give the sixth word a beat of silence.
  ['r...l...', 'r.l.r.l.', 'l.r.l.r.'],
  ['r.l.r...', 'r.l.r...', 'l.r.l...'],
  ['l...r.l.', 'l...r.l.', 'r.....l.rl.r'],

  // 0:44.75  The second drop has a different high response.
  ['r.l.r.l.', 'r.l.r.l.', 'l.x.x.l.'],
  ['r.l.r.l.', 'r.l.r.l.', 'r.lr.lr..l..'],
  ['r.l.r.l.', 'r.l.r.l.', 'r.lr..l..r.l'],
  ['r.l.r.l.', 'r.l.r.l.', 'r.lr.lr..l..'],

  // 0:51.37  The last spoken line now leads straight into the bass fill.
  ['r..l....r...', 'r..l..r.l...', 'r..l..r.l...'],
  ['l..r..l.r...', 'r..l..r.l.r.', 'rl.r..l.r.l.'],

  // 0:54.68  Count straight through six this time, then the descending triplets.
  ['l...r...', 'l.r.l.r.', 'r.l.r.l.'],
  ['l.r.l.r.', 'l.r.l.r.', 'r.l.r.l.'],
  ['l...r.l.', 'l.r.l.r..l..', 'r.l.r.lr.l..'],

  // 0:59.65  The isolated seventh word and both final stabs.
  ['r.l.r...', 'r.l.r...', 'r.l.r...'],
];
