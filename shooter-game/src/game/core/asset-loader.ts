import { Assets, Rectangle, Texture } from 'pixi.js';

export const ASSET_PATHS = {
  SHIP_BASE_FULL: 'assets/ship/base_full.webp',
  SHIP_BASE_SLIGHT: 'assets/ship/base_slight.webp',
  SHIP_BASE_DAMAGED: 'assets/ship/base_damaged.webp',
  SHIP_BASE_VERY_DAMAGED: 'assets/ship/base_very_damaged.webp',

  ENGINE_BASE: 'assets/ship/engine_base.webp',
  ENGINE_SUPERCHARGED: 'assets/ship/engine_supercharged.webp',

  THRUST_IDLE: 'assets/ship/thrust_idle.webp',
  THRUST_POWERING: 'assets/ship/thrust_powering.webp',
  THRUST_SUPERCHARGED: 'assets/ship/thrust_supercharged.webp',

  SHIELD_ROUND: 'assets/shields/shield_round.webp',
  SHIELD_INVINCIBLE: 'assets/shields/shield_invincible.webp',

  WEAPON_AUTOCANNON: 'assets/weapons/mount_autocannon.webp',
  WEAPON_ZAPPER: 'assets/weapons/mount_zapper.webp',

  PROJ_AUTOCANNON: 'assets/weapons/proj_autocannon.webp',
  PROJ_ZAPPER: 'assets/weapons/proj_zapper.webp',
  PROJ_ROCKET: 'assets/weapons/proj_rocket.webp',
  PROJ_BIGGUN: 'assets/weapons/proj_biggun.webp',
} as const;

export class AssetLoader {
  private static readonly cachedFrames = new Map<string, Texture[]>();
  private static isLoaded = false;

  static async loadAll(): Promise<void> {
    if (this.isLoaded) return;

    const urls = Object.values(ASSET_PATHS);
    await Assets.load(urls);

    for (const url of urls) {
      const tex = Assets.get<Texture>(url);
      if (tex?.source) {
        tex.source.scaleMode = 'nearest';
      }
    }

    this.isLoaded = true;
  }

  static getTexture(path: string): Texture {
    const tex = Assets.get<Texture>(path);
    if (!tex) {
      return Texture.WHITE;
    }
    return tex;
  }

  static getStripFrames(
    path: string,
    frameWidth: number,
    frameHeight: number,
    frameCount?: number
  ): Texture[] {
    const key = `${path}_${frameWidth}x${frameHeight}_${frameCount ?? 'all'}`;
    const cached = this.cachedFrames.get(key);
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

    this.cachedFrames.set(key, frames);
    return frames;
  }
}
