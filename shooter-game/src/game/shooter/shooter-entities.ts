import type {Texture} from 'pixi.js';
import {AnimatedSprite, Container, Sprite} from 'pixi.js';

import {ASSET_PATHS} from '@game/core/asset-loader';
import {PLAYER_CONFIG} from '@game/core/constants';
import {getStripFrames, getTexture} from '@game/core/helpers';

export enum WeaponType {
  AUTOCANNON = 'autocannon',
  ENEMY = 'enemy',
  ROCKET = 'rocket',
  ZAPPER = 'zapper',
}

export interface Bullet {
  damage: number;
  isAlive: boolean;
  isEnemy: boolean;
  radius: number;
  sprite?: Sprite;
  type?: WeaponType;
  vx: number;
  vy: number;
  x: number;
  y: number;
}

export enum EnemyType {
  BASIC = 'basic',
  BOSS = 'boss',
  ZIGZAG = 'zigzag',
}

export interface Enemy {
  container?: Container;
  health: number;
  hullSprite?: Sprite;
  isAlive: boolean;
  maxHealth: number;
  points: number;
  radius: number;
  thrustSprite?: AnimatedSprite;
  timeAlive: number;
  type: EnemyType;
  vx: number;
  vy: number;
  x: number;
  y: number;
}

export enum PowerUpType {
  RAPID = 'rapid',
  SHIELD = 'shield',
  SPREAD = 'spread',
}

export interface PowerUp {
  animSprite?: AnimatedSprite;
  container?: Container;
  iconSprite?: Sprite;
  isAlive: boolean;
  radius: number;
  timeAlive: number;
  type: PowerUpType;
  vy: number;
  x: number;
  y: number;
}

export interface Particle {
  alpha: number;
  color: number;
  life: number;
  maxLife: number;
  size: number;
  vx: number;
  vy: number;
  x: number;
  y: number;
}

export class Ship extends Container {
  readonly radius = PLAYER_CONFIG.RADIUS;

  private autocannonFrames: Texture[] = [];
  private baseSprite!: Sprite;
  private engineSprite!: Sprite;
  private idleThrustFrames: Texture[] = [];
  private invincibilityFrames: Texture[] = [];
  private invincibleTimer = 0;
  private isInitialized = false;
  private isPowering = false;
  private isSupercharged = false;
  private poweringThrustFrames: Texture[] = [];
  private shieldFrames: Texture[] = [];
  private shieldSprite!: AnimatedSprite;
  private superchargedThrustFrames: Texture[] = [];
  private thrustSprite!: AnimatedSprite;
  private weaponSprite!: AnimatedSprite;
  private zapperFrames: Texture[] = [];

  isInvincible = false;
  vx = 0;
  vy = 0;

  initSprites() {
    if (this.isInitialized) return;

    this.idleThrustFrames = getStripFrames(ASSET_PATHS.THRUST_IDLE, 48, 48, 3);
    this.poweringThrustFrames = getStripFrames(
      ASSET_PATHS.THRUST_POWERING,
      48,
      48,
      4,
    );
    this.superchargedThrustFrames = getStripFrames(
      ASSET_PATHS.THRUST_SUPERCHARGED,
      48,
      48,
      4,
    );

    this.shieldFrames = getStripFrames(ASSET_PATHS.SHIELD_ROUND, 64, 64, 12);
    this.invincibilityFrames = getStripFrames(
      ASSET_PATHS.SHIELD_INVINCIBLE,
      64,
      64,
      10,
    );

    this.autocannonFrames = getStripFrames(
      ASSET_PATHS.WEAPON_AUTOCANNON,
      48,
      48,
      7,
    );
    this.zapperFrames = getStripFrames(ASSET_PATHS.WEAPON_ZAPPER, 48, 48, 14);

    const shipScale = PLAYER_CONFIG.SCALE;

    this.thrustSprite = new AnimatedSprite(this.idleThrustFrames);
    this.thrustSprite.anchor.set(0.5);
    this.thrustSprite.animationSpeed = 0.22;
    this.thrustSprite.scale.set(shipScale);
    this.thrustSprite.play();
    this.addChild(this.thrustSprite);

    this.engineSprite = new Sprite(getTexture(ASSET_PATHS.ENGINE_BASE));
    this.engineSprite.anchor.set(0.5);
    this.engineSprite.scale.set(shipScale);
    this.addChild(this.engineSprite);

    this.baseSprite = new Sprite(getTexture(ASSET_PATHS.SHIP_BASE_FULL));
    this.baseSprite.anchor.set(0.5);
    this.baseSprite.scale.set(shipScale);
    this.addChild(this.baseSprite);

    this.weaponSprite = new AnimatedSprite(this.autocannonFrames);
    this.weaponSprite.anchor.set(0.5);
    this.weaponSprite.scale.set(shipScale);
    this.weaponSprite.animationSpeed = 0.25;
    this.weaponSprite.play();
    this.addChild(this.weaponSprite);

    this.shieldSprite = new AnimatedSprite(this.shieldFrames);
    this.shieldSprite.anchor.set(0.5);
    this.shieldSprite.scale.set(shipScale * 1.1);
    this.shieldSprite.animationSpeed = 0.25;
    this.shieldSprite.visible = false;
    this.shieldSprite.play();
    this.addChild(this.shieldSprite);

    this.isInitialized = true;
  }

  setInvincible(seconds: number) {
    this.isInvincible = true;
    this.invincibleTimer = seconds;
  }

  update(
    dtSeconds: number,
    hasShield: boolean,
    isMoving: boolean,
    lives: number,
    hasSpread: boolean,
    hasRapid: boolean,
    moveDirX: number,
  ) {
    if (!this.isInitialized) return;

    const targetRotation = moveDirX * 0.14;
    this.rotation +=
      (targetRotation - this.rotation) * Math.min(1, dtSeconds * 14);

    if (lives >= 3) {
      this.baseSprite.texture = getTexture(ASSET_PATHS.SHIP_BASE_FULL);
    } else if (lives === 2) {
      this.baseSprite.texture = getTexture(ASSET_PATHS.SHIP_BASE_SLIGHT);
    } else if (lives === 1) {
      this.baseSprite.texture = getTexture(ASSET_PATHS.SHIP_BASE_DAMAGED);
    } else {
      this.baseSprite.texture = getTexture(ASSET_PATHS.SHIP_BASE_VERY_DAMAGED);
    }

    if (hasRapid !== this.isSupercharged) {
      this.isSupercharged = hasRapid;
      this.engineSprite.texture = getTexture(
        hasRapid ? ASSET_PATHS.ENGINE_SUPERCHARGED : ASSET_PATHS.ENGINE_BASE,
      );
    }

    if (hasRapid && isMoving) {
      if (this.thrustSprite.textures !== this.superchargedThrustFrames) {
        this.thrustSprite.textures = this.superchargedThrustFrames;
        this.thrustSprite.play();
      }
    } else if (isMoving) {
      if (this.thrustSprite.textures !== this.poweringThrustFrames) {
        this.thrustSprite.textures = this.poweringThrustFrames;
        this.thrustSprite.play();
      }
    } else {
      if (this.thrustSprite.textures !== this.idleThrustFrames) {
        this.thrustSprite.textures = this.idleThrustFrames;
        this.thrustSprite.play();
      }
    }

    if (hasSpread) {
      if (this.weaponSprite.textures !== this.zapperFrames) {
        this.weaponSprite.textures = this.zapperFrames;
        this.weaponSprite.play();
      }
    } else {
      if (this.weaponSprite.textures !== this.autocannonFrames) {
        this.weaponSprite.textures = this.autocannonFrames;
        this.weaponSprite.play();
      }
    }

    if (this.isInvincible) {
      this.invincibleTimer -= dtSeconds;
      if (this.invincibleTimer <= 0) {
        this.isInvincible = false;
        this.alpha = 1.0;
      } else {
        this.alpha = Math.sin(this.invincibleTimer * 26) > 0 ? 0.35 : 1.0;
      }
    } else {
      this.alpha = 1.0;
    }

    if (hasShield) {
      this.shieldSprite.visible = true;
      if (this.shieldSprite.textures !== this.shieldFrames) {
        this.shieldSprite.textures = this.shieldFrames;
        this.shieldSprite.play();
      }
    } else if (this.isInvincible) {
      this.shieldSprite.visible = true;
      if (this.shieldSprite.textures !== this.invincibilityFrames) {
        this.shieldSprite.textures = this.invincibilityFrames;
        this.shieldSprite.play();
      }
    } else {
      this.shieldSprite.visible = false;
    }
  }
}
