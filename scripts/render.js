const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const OUT_DIR = path.join(process.cwd(), 'artifacts');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const webms = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith('.webm'));
if (webms.length === 0) {
  console.error('No recorded WebM found');
  process.exit(1);
}
const input = path.join(OUT_DIR, webms[0]);
const output = path.join(OUT_DIR, 'demo.mp4');

const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', input], { encoding: 'utf8' }).trim();
const duration = parseFloat(probe) || 10;
const fadeOutStart = Math.max(0, duration - 0.8);
const vf = 'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fade=t=in:st=0:d=0.6,fade=t=out:st=' + fadeOutStart + ':d=0.8,format=yuv420p';

execFileSync('ffmpeg', [
  '-y',
  '-i', input,
  '-vf', vf,
  '-r', '30',
  '-c:v', 'libx264',
  '-preset', 'medium',
  '-crf', '20',
  '-movflags', '+faststart',
  '-an',
  output,
], { stdio: 'inherit' });

console.log('Rendered ' + output);
