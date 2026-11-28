import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { catalogues, workImages } from './catalogues.mjs';

function imageCommand(command, args) {
  try {
    execFileSync(command, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  } catch (error) {
    throw new Error(`${command} failed. Install cwebp and FFmpeg before building. ${error.stderr?.toString().trim() ?? error.message}`);
  }
}

export function buildImages(root, output) {
  const variants = new Map();
  const photos = Object.values(catalogues).flatMap(catalogue => Object.values(catalogue).flatMap(workImages));
  const folder = 'assets/responsive';
  mkdirSync(join(output, folder), { recursive: true });
  for (const { src, width } of photos) {
    if (!width) throw new Error(`Image is missing dimensions: ${src}`);
    if (variants.has(src)) continue;
    const input = join(root, src);
    const hash = createHash('sha256').update(src).update(readFileSync(input)).digest('hex').slice(0, 12);
    const sizes = [...new Set([360, 720, 1200].filter(size => size < width).concat(Math.min(width, 1440)))];
    const temporary = join(output, folder, hash + '.png');
    let readable = input;
    const files = sizes.map(size => {
      if (size === width && src.endsWith('.webp')) return { src, width: size };
      const file = `${folder}/${hash}-${size}.webp`;
      const encode = () => imageCommand('cwebp', ['-quiet', '-q', '84', '-m', '4', '-resize', String(size), '0', readable, '-o', join(output, file)]);
      try {
        encode();
      } catch (error) {
        // Some archived JPEGs use CMYK, which cwebp cannot decode.
        if (!error.message.includes('Unsupported color conversion') || readable !== input) throw error;
        imageCommand('ffmpeg', ['-y', '-v', 'error', '-i', input, '-frames:v', '1', '-pix_fmt', 'rgb24', temporary]);
        readable = temporary;
        encode();
      }
      return { src: file, width: size };
    });
    if (readable === temporary) rmSync(temporary);
    variants.set(src, files);
  }
  const panels = ['utopolis-portrait-680.webp', 'suntan-imdb-portrait-387.webp', 'headshot-portrait-726.webp'];
  const inputs = panels.flatMap(file => ['-i', join(root, 'assets/portfolio-previews', file)]);
  const filters = panels.map((_, i) => `[${i}:v]scale=400:630:force_original_aspect_ratio=increase,crop=400:630,setsar=1,format=yuv420p${i === 2 ? ',hue=s=0' : ''}[p${i}]`).join(';');
  imageCommand('ffmpeg', ['-y', '-v', 'error', '-filter_complex_threads', '1', ...inputs,
    '-filter_complex', filters + ';[p0][p1][p2]hstack=inputs=3', '-frames:v', '1', '-q:v', '3',
    join(output, 'assets/share.jpg')]);
  return variants;
}
