import { Assets, Rectangle, Texture } from 'pixi.js';
import { ASSET_PATHS } from '@game/core/asset-loader';

const cachedFrames = new Map<string, Texture[]>();
let isLoaded = false;

export async function loadAllAssets(): Promise<void> {
  if (isLoaded) return;

  const urls = Object.values(ASSET_PATHS);
  await Assets.load(urls);

  for (const url of urls) {
    const tex = Assets.get<Texture>(url);
    if (tex?.source) {
      tex.source.scaleMode = 'nearest';
    }
  }

  isLoaded = true;
}

export function getTexture(path: string): Texture {
  const tex = Assets.get<Texture>(path);
  return tex ?? Texture.WHITE;
}

export function getStripFrames(
  path: string,
  frameWidth: number,
  frameHeight: number,
  frameCount?: number
): Texture[] {
  const key = `${path}_${frameWidth}x${frameHeight}_${frameCount ?? 'all'}`;
  const cached = cachedFrames.get(key);
  if (cached) return cached;

  const base = Assets.get<Texture>(path);
  if (!base) return [Texture.WHITE];

  const count = frameCount ?? Math.floor(base.width / frameWidth);
  const frames: Texture[] = [];

  for (let i = 0; i < count; i++) {
    const rect = new Rectangle(i * frameWidth, 0, frameWidth, frameHeight);
    const frameTex = new Texture({
      source: base.source,
      frame: rect,
    });
    frameTex.source.scaleMode = 'nearest';
    frames.push(frameTex);
  }

  cachedFrames.set(key, frames);
  return frames;
}
