const ink = '#080624';

// Draw in a 100-unit box, mirroring only the balloon so the tail faces the speaker.
export function drawBubble({ ctx, width, stage, monsterSize }, lines, side, speaking, age, reduced) {
  const w = Math.min((width - monsterSize * .86) * .44, stage * 1.05, 220);
  const h = lines.length === 3 ? 32 : 25;
  const pop = reduced ? 1 : 1 - .45 * Math.max(0, 1 - age / .24) ** 2;
  const scale = w / 100 * pop;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (3.5 - age) * 3);
  ctx.translate(width / 2 + side * (monsterSize * .43 + w / 2), stage * .49);
  ctx.rotate(side * .085);
  ctx.scale(-side * scale, scale);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink;

  const balloon = new Path2D();
  balloon.moveTo(-32, -h);
  balloon.quadraticCurveTo(-50, -h, -50, -h + 18);
  balloon.lineTo(-50, h - 18);
  balloon.quadraticCurveTo(-50, h, -32, h);
  if (speaking) {
    balloon.lineTo(22, h);
    balloon.quadraticCurveTo(40, h + 10, 63, h);
    balloon.quadraticCurveTo(47, h - 1, 46, h - 6);
    balloon.quadraticCurveTo(50, h - 10, 50, h - 18);
  } else {
    balloon.lineTo(32, h);
    balloon.quadraticCurveTo(50, h, 50, h - 18);
  }
  balloon.lineTo(50, -h + 18);
  balloon.quadraticCurveTo(50, -h, 32, -h);
  balloon.closePath();
  ctx.lineWidth = 3.4;
  ctx.fillStyle = side < 0 ? '#20eaff' : '#ff489b';
  ctx.fill(balloon);
  ctx.stroke(balloon);
  ctx.translate(0, -5.5);
  ctx.fillStyle = 'white';
  ctx.fill(balloon);
  ctx.stroke(balloon);

  if (speaking && stage > w * 1.25) {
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
