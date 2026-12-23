export const Colors = {
  BACKGROUND: 0x030712,
  BLACK: 0x000000,
  BLUE: 0x38bdf8,
  BOSS_CRIMSON: 0xff6b6b,
  ENEMY_BASIC: 0xf87171,
  FINAL_BOSS_RED: 0xff1e56,
  GREEN: 0x22c55e,
  HEALTH_BAR_BG: 0x334155,
  MAGENTA: 0xe879f9,
  NEBULA_CYAN: 0x0284c7,
  NEBULA_INDIGO: 0x1e1b4b,
  NEBULA_SLATE: 0x0f172a,
  NEBULA_VIOLET: 0x4c1d95,
  NEBULA_VOID: 0x1e293b,
  ORANGE: 0xf97316,
  PURPLE: 0xc084fc,
  RED: 0xef4444,
  WHITE: 0xffffff,
  YELLOW: 0xfacc15,
} as const;

export interface BossProfile {
  color: number;
  health: number;
  name: string;
  points: number;
  radius: number;
  scale: number;
  speed: number;
  thrustColor: number;
}

export const BOMB_CONFIG = {
  DAMAGE: 120,
  INITIAL_STOCK: 2,
  MAX_RADIUS: 420,
  MAX_STOCK: 5,
  ROCKET_SPEED: -520,
  SHOCKWAVE_SPEED: 850,
} as const;

export const BOSS_COMBAT_CONFIG = {
  BULLET_DRIFT: 140,
  BULLET_RADIUS: 7,
  BULLET_SPEED: 280,
  PATROL_Y: 110,
} as const;

export const BOSS_PROFILES: Record<number, BossProfile> = {
  5: {
    color: Colors.BOSS_CRIMSON,
    health: 95,
    name: 'VANGUARD DREADNOUGHT',
    points: 4000,
    radius: 41,
    scale: 2.2,
    speed: 105,
    thrustColor: Colors.YELLOW,
  },
  10: {
    color: Colors.BOSS_CRIMSON,
    health: 155,
    name: 'INTERCEPTOR CRUISER',
    points: 8000,
    radius: 43,
    scale: 2.4,
    speed: 115,
    thrustColor: Colors.YELLOW,
  },
  15: {
    color: Colors.BOSS_CRIMSON,
    health: 225,
    name: 'HEAVY DREADNOUGHT',
    points: 12000,
    radius: 45,
    scale: 2.5,
    speed: 120,
    thrustColor: Colors.YELLOW,
  },
  20: {
    color: Colors.BOSS_CRIMSON,
    health: 320,
    name: 'VOID FLAGSHIP',
    points: 16000,
    radius: 47,
    scale: 2.6,
    speed: 125,
    thrustColor: Colors.YELLOW,
  },
  25: {
    color: Colors.FINAL_BOSS_RED,
    health: 550,
    name: 'THE VOID MOTHER',
    points: 25000,
    radius: 52,
    scale: 3.0,
    speed: 130,
    thrustColor: Colors.BLUE,
  },
};

export const CAMPAIGN_CONFIG = {
  BASE_ENEMY_TARGET: 5,
  FINAL_STAGE: 25,
  MAX_ENEMY_TARGET: 25,
  STAGE_BONUS_POINTS: 800,
} as const;

export const ENEMY_CONFIG = {
  INTERCEPTOR: {
    AMPLITUDE: 160,
    BASE_POINTS: 140,
    BASE_SPEED: 110,
    FREQUENCY: 4.5,
    HEALTH: 2,
    POINTS_PER_STAGE: 10,
    RADIUS: 16,
    SCALE: 1.2,
    SPEED_PER_STAGE: 5,
  },
  SCOUT: {
    BASE_POINTS: 60,
    BASE_SPEED: 135,
    HEALTH: 1,
    POINTS_PER_STAGE: 8,
    RADIUS: 14,
    SCALE: 1.15,
    SPEED_PER_STAGE: 6,
  },
} as const;

export const ENGINE_CONFIG = {
  DEFAULT_HEIGHT: 600,
  DEFAULT_WIDTH: 800,
  FIXED_DELTA: 1 / 60,
  MAX_FRAME_DELTA: 0.1,
} as const;

export const FX_CONFIG = {
  BANNER_DISPLAY_Y: 0.28,
  BANNER_DURATION: 2.4,
  BOSS_HIT_STOP: 0.06,
  FINAL_BOSS_HIT_STOP: 0.1,
  HIT_STOP_DURATION: 0.05,
  MAX_SHAKE_OFFSET: 18,
  SHAKE_DECAY: 1.8,
} as const;

export const PLAYER_CONFIG = {
  HIT_INVINCIBILITY: 2.5,
  INITIAL_LIVES: 3,
  RADIUS: 18,
  RESPAWN_INVINCIBILITY: 2.0,
  SCALE: 1.35,
  SHIELD_BREAK_INVINCIBILITY: 1.2,
  SPEED: 360,
} as const;

export const POOL_CONFIG = {
  BULLETS: 25,
  ENEMIES: 20,
  POWERUPS: 12,
} as const;

export const POWERUP_CONFIG = {
  DROP_CHANCE: 0.18,
  FALL_SPEED: 95,
  RADIUS: 14,
  RAPID_DURATION: 9.0,
  SCORE_BONUS: 250,
  SPREAD_DURATION: 11.0,
} as const;

export const STARFIELD_CONFIG = {
  MAX_STARS: 180,
  NEBULA_DIVISOR: 260,
  STAR_DENSITY_DIVISOR: 4500,
} as const;

export const STORAGE_KEYS = {
  AUDIO_MUTE: 'pixi_shooter_game_muted_v1',
  STATS: 'pixi_shooter_game_stats_v1',
} as const;

export const TYPOGRAPHY_CONFIG = {
  FONT_ARCADE: "'Press Start 2P', monospace",
  FONT_UI: "'Rajdhani', sans-serif",
} as const;

export const WEAPON_CONFIG = {
  AUTOCANNON_COOLDOWN: 0.16,
  BULLET_SPEED: -680,
  RAPID_COOLDOWN: 0.08,
  SPREAD_ANGLES: [-0.2, 0, 0.2],
} as const;
