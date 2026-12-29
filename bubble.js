const ink = '#080624';
const cursors = new WeakMap();
export const shoutBeats = 5.5;

// Each localized set keeps its place across restarts in this tab.
export function nextShout(phrases) {
  const index = cursors.get(phrases) ?? Math.floor(Math.random() * phrases.length);
  cursors.set(phrases, (index + 1) % phrases.length);
  return phrases[index];
}

// Apply the same transform as sprite(), including the rotation during a hold.
export function mouthPosition([u, v], pos, width, height, tilt) {
  const dx = (u - .5) * width;
  const dy = (v - .5) * height;
  const cos = Math.cos(tilt), sin = Math.sin(tilt);
  return {
    x: pos.x + dx * cos - dy * sin,
    y: pos.y + dx * sin + dy * cos,
    side: u < .5 ? -1 : 1,
  };
}

// Keep the original speaker with the line through fast hits and chords.
function portrait(ctx, speaker, width, w) {
  const size = w * .62;
  const x = speaker.mouth[0] < .5 ? w * 1.49 : width - w * 1.49;
  const y = w * .35;
  ctx.beginPath();
  ctx.arc(x, y, w * .29, 0, Math.PI * 2);
  ctx.fillStyle = '#ffdf16';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(speaker.face, x - size / 2, y - size / 2, size, size);
  ctx.restore();
  ctx.lineWidth = w * .032;
  ctx.strokeStyle = ink;
  ctx.stroke();
  return mouthPosition(speaker.mouth, { x, y }, size, size, 0);
}

export function drawBubble({ ctx, width, height, monsterSize }, { lines, speaker }, liveMouth, age, reduced) {
  const w = Math.min(width * .3, monsterSize * .44, 210);
  const h = lines.length === 3 ? 32 : 25;
  const pop = reduced ? 1 : 1 - .45 * Math.max(0, 1 - age / .24) ** 2;
  const scale = w / 100 * pop;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (shoutBeats - age) * 3);
  const mouth = liveMouth || portrait(ctx, speaker, width, w);
  const { side } = mouth;
  const margin = w * .59;
  const x = Math.max(margin, Math.min(width - margin, mouth.x + side * w * .84));
  const dx = (x - mouth.x) * side;
  // Near the edge of the screen, put the balloon below the mouth instead of beside it.
  const y = liveMouth ? Math.min(height * .57, mouth.y + (dx < w * .57 ? .65 : .38) * w) : w * .7;
  const dy = mouth.y - y;
  const angle = .075;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const tipX = (dx * cos - dy * sin) / scale;
  const tipY = (dx * sin + dy * cos) / scale;
  ctx.translate(x, y);
  ctx.scale(-side * scale, scale);
  ctx.rotate(-angle);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(-50, -h + 5.5, 100, h * 2, 18);
  ctx.fillStyle = side < 0 ? '#20eaff' : '#ff489b';
  ctx.fill();
  ctx.stroke();

  // Keep the tip pinned to the lips even as the balloon pops into place.
  const balloon = new Path2D();
  balloon.moveTo(-32, -h);
  balloon.quadraticCurveTo(-50, -h, -50, -h + 18);
  balloon.lineTo(-50, h - 18);
  balloon.quadraticCurveTo(-50, h, -32, h);
  balloon.lineTo(32, h);
  balloon.quadraticCurveTo(50, h, 50, h - 18);
  balloon.lineTo(50, -h + 18);
  if (tipX >= 54) {
    balloon.quadraticCurveTo(57, -h + 14, tipX, tipY);
    balloon.quadraticCurveTo(54, -h + 2, 31, -h);
  } else {
    balloon.quadraticCurveTo(50, -h, 32, -h);
    const base = Math.min(20, tipX - 14);
    balloon.lineTo(base + 11, -h);
    balloon.lineTo(tipX, tipY);
    balloon.quadraticCurveTo(base, -h - 6, base - 11, -h);
  }
  balloon.closePath();
  ctx.fillStyle = 'white';
  ctx.fill(balloon);
  ctx.stroke(balloon);

  if (liveMouth) {
    ctx.beginPath();
    ctx.moveTo(-33, -h - 5);
    ctx.lineTo(-46, -h - 13);
    ctx.lineTo(-40, -h - 17);
    ctx.closePath();
    ctx.moveTo(-26, -h - 6);
    ctx.lineTo(-29, -h - 22);
    ctx.lineTo(-21, -h - 21);
    ctx.closePath();
    ctx.fillStyle = '#ffdf16';
    ctx.lineWidth = 2.3;
    ctx.fill();
    ctx.stroke();
  }

  ctx.scale(-side, 1);
  ctx.transform(1, 0, -.08, 1, 0, 0);
  ctx.font = '900 15px Rubik, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => {
    ctx.fillStyle = i === lines.length - 1 ? '#d40954' : ink;
    ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * 16, 87);
  });
  ctx.restore();
}
