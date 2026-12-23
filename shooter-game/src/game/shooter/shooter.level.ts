import type {DestroyOptions} from 'pixi.js';
import {
  AnimatedSprite,
  Container,
  Graphics,
  Sprite,
  Text,
  TextStyle,
  Texture,
} from 'pixi.js';

import {ASSET_PATHS} from '@game/core/asset-loader';
import {
  BOMB_CONFIG,
  BOSS_COMBAT_CONFIG,
  BOSS_PROFILES,
  CAMPAIGN_CONFIG,
  Colors,
  ENEMY_CONFIG,
  ENGINE_CONFIG,
  FX_CONFIG,
  PLAYER_CONFIG,
  POOL_CONFIG,
  POWERUP_CONFIG,
  STARFIELD_CONFIG,
  TYPOGRAPHY_CONFIG,
  WEAPON_CONFIG,
} from '@game/core/constants';
import {getStripFrames, getTexture, loadAllAssets} from '@game/core/helpers';
import type {GameLevel, LevelContext} from '@game/core/level.interface';
import {ObjectPool} from '@game/shooter/pool';
import type {
  Bullet,
  Enemy,
  Particle,
  PowerUp,
} from '@game/shooter/shooter-entities';
import {
  EnemyType,
  PowerUpType,
  Ship,
  WeaponType,
} from '@game/shooter/shooter-entities';

interface Star {
  alpha: number;
  layer: number;
  size: number;
  speed: number;
  x: number;
  y: number;
}

interface NebulaCloud {
  alpha: number;
  color: number;
  radius: number;
  speed: number;
  x: number;
  y: number;
}

export class ShooterLevel implements GameLevel {
  private readonly bannerBg = new Graphics();
  private readonly bannerContainer = new Container();
  private readonly bulletContainer = new Container();
  private readonly enemyContainer = new Container();
  private readonly entitiesGfx = new Graphics();
  private readonly particlesGfx = new Graphics();
  private readonly powerUpContainer = new Container();
  private readonly ship = new Ship();
  private readonly starGfx = new Graphics();

  readonly container = new Container();

  private activeEmp: {
    alpha: number;
    maxRadius: number;
    radius: number;
    x: number;
    y: number;
  } | null = null;

  private activeRocket: {
    sprite: AnimatedSprite;
    vx: number;
    vy: number;
    x: number;
    y: number;
  } | null = null;

  private autocannonBulletTex!: Texture;
  private bannerText!: Text;
  private bannerTimer = 0;
  private basicHullTex!: Texture;
  private bossBulletTex!: Texture;
  private bossHullTex!: Texture;
  private bulletPool!: ObjectPool<Bullet>;
  private bullets: Bullet[] = [];
  private ctx!: LevelContext;
  private currentStage = 1;
  private enemies: Enemy[] = [];
  private enemiesClearedThisStage = 0;
  private enemiesSpawnedThisStage = 0;
  private enemyPool!: ObjectPool<Enemy>;
  private enemySuperchargedFrames: Texture[] = [];
  private enemyThrustFrames: Texture[] = [];
  private fireCooldown = 0;
  private hasRapid = false;
  private hasShield = false;
  private hasSpread = false;
  private hitStopTimer = 0;
  private isGameOver = false;
  private isPaused = false;
  private isVictory = false;
  private lives = PLAYER_CONFIG.INITIAL_LIVES;
  private nebulas: NebulaCloud[] = [];
  private particles: Particle[] = [];
  private powerUpPool!: ObjectPool<PowerUp>;
  private powerUps: PowerUp[] = [];
  private rapidItemTex!: Texture;
  private rapidTimer = 0;
  private rocketFrames: Texture[] = [];
  private score = 0;
  private screenHeight: number = ENGINE_CONFIG.DEFAULT_HEIGHT;
  private screenShake = 0;
  private screenWidth: number = ENGINE_CONFIG.DEFAULT_WIDTH;
  private shieldItemFrames: Texture[] = [];
  private spawnCooldown = 0;
  private spreadTimer = 0;
  private stageEnemyTarget = 6;
  private stars: Star[] = [];
  private zapperBulletTex!: Texture;
  private zapperItemFrames: Texture[] = [];
  private zigzagHullTex!: Texture;

  private initPools() {
    this.bulletPool = new ObjectPool<Bullet>(
      () => {
        const sprite = new Sprite();
        sprite.anchor.set(0.5);
        sprite.visible = false;
        this.bulletContainer.addChild(sprite);
        return {
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          radius: 6,
          isAlive: false,
          isEnemy: false,
          damage: 1,
          sprite,
        };
      },
      b => {
        b.isAlive = false;
        if (b.sprite) {
          b.sprite.visible = false;
        }
      },
      POOL_CONFIG.BULLETS,
    );

    this.enemyPool = new ObjectPool<Enemy>(
      () => {
        const container = new Container();

        const thrustSprite = new AnimatedSprite(this.enemyThrustFrames);
        thrustSprite.anchor.set(0.5);
        thrustSprite.animationSpeed = 0.22;
        thrustSprite.play();

        const hullSprite = new Sprite();
        hullSprite.anchor.set(0.5);

        container.addChild(thrustSprite);
        container.addChild(hullSprite);
        container.visible = false;
        this.enemyContainer.addChild(container);

        return {
          container,
          health: 1,
          hullSprite,
          isAlive: false,
          maxHealth: 1,
          points: 50,
          radius: 14,
          thrustSprite,
          timeAlive: 0,
          type: EnemyType.BASIC,
          vx: 0,
          vy: 0,
          x: 0,
          y: 0,
        };
      },
      e => {
        e.isAlive = false;
        if (e.container) {
          e.container.visible = false;
        }
      },
      POOL_CONFIG.ENEMIES,
    );

    this.powerUpPool = new ObjectPool<PowerUp>(
      () => {
        const container = new Container();

        const animSprite = new AnimatedSprite([Texture.WHITE]);
        animSprite.anchor.set(0.5);

        const iconSprite = new Sprite();
        iconSprite.anchor.set(0.5);

        container.addChild(animSprite);
        container.addChild(iconSprite);
        container.visible = false;
        this.powerUpContainer.addChild(container);

        return {
          animSprite,
          container,
          iconSprite,
          isAlive: false,
          radius: POWERUP_CONFIG.RADIUS,
          timeAlive: 0,
          type: PowerUpType.SPREAD,
          vy: POWERUP_CONFIG.FALL_SPEED,
          x: 0,
          y: 0,
        };
      },
      p => {
        p.isAlive = false;
        if (p.container) {
          p.container.visible = false;
        }
      },
      POOL_CONFIG.POWERUPS,
    );
  }

  private initStars() {
    this.stars = [];
    const count = Math.min(
      STARFIELD_CONFIG.MAX_STARS,
      Math.floor(
        (this.screenWidth * this.screenHeight) /
          STARFIELD_CONFIG.STAR_DENSITY_DIVISOR,
      ),
    );
    for (let i = 0; i < count; i++) {
      const layer = Math.random() < 0.2 ? 3 : Math.random() < 0.6 ? 2 : 1;
      this.stars.push({
        alpha: layer === 3 ? 0.9 : layer === 2 ? 0.6 : 0.35,
        layer,
        size: layer === 3 ? 2.5 : layer === 2 ? 1.8 : 1.2,
        speed: layer === 3 ? 160 : layer === 2 ? 80 : 35,
        x: Math.random() * this.screenWidth,
        y: Math.random() * this.screenHeight,
      });
    }
  }

  private initNebulas() {
    this.nebulas = [];
    const count = Math.max(
      3,
      Math.floor(this.screenWidth / STARFIELD_CONFIG.NEBULA_DIVISOR),
    );
    const colors = [
      Colors.NEBULA_INDIGO,
      Colors.NEBULA_SLATE,
      Colors.NEBULA_VOID,
      Colors.NEBULA_CYAN,
      Colors.NEBULA_VIOLET,
    ];

    for (let i = 0; i < count; i++) {
      this.nebulas.push({
        x: Math.random() * this.screenWidth,
        y: Math.random() * this.screenHeight,
        radius: 120 + Math.random() * 160,
        color: colors[i % colors.length],
        alpha: 0.12 + Math.random() * 0.1,
        speed: 8 + Math.random() * 12,
      });
    }
  }

  private updateStarsAndNebulas(dtSeconds: number) {
    this.starGfx.clear();

    this.starGfx
      .rect(0, 0, this.screenWidth, this.screenHeight)
      .fill(Colors.BACKGROUND);

    for (const neb of this.nebulas) {
      neb.y += neb.speed * dtSeconds;
      if (neb.y - neb.radius > this.screenHeight) {
        neb.y = -neb.radius;
        neb.x = Math.random() * this.screenWidth;
      }

      this.starGfx
        .circle(neb.x, neb.y, neb.radius)
        .fill({color: neb.color, alpha: neb.alpha});
    }

    for (const star of this.stars) {
      star.y += star.speed * dtSeconds;
      if (star.y > this.screenHeight) {
        star.y = 0;
        star.x = Math.random() * this.screenWidth;
      }
      if (star.x > this.screenWidth) {
        star.x = Math.random() * this.screenWidth;
      }

      this.starGfx
        .circle(star.x, star.y, star.size)
        .fill({color: Colors.WHITE, alpha: star.alpha});
    }
  }

  private updateTacticalRocket(dtSeconds: number) {
    if (!this.activeRocket) return;
    const r = this.activeRocket;
    r.y += r.vy * dtSeconds;
    r.sprite.x = r.x;
    r.sprite.y = r.y;

    if (Math.random() < 0.7) {
      this.spawnHitParticles(r.x, r.y + 16, Colors.ORANGE, 2);
      this.spawnHitParticles(r.x, r.y + 16, Colors.YELLOW, 1);
    }

    let shouldDetonate = r.y <= this.screenHeight * 0.4;
    if (!shouldDetonate) {
      for (const e of this.enemies) {
        if (e.isAlive && Math.hypot(r.x - e.x, r.y - e.y) < e.radius + 16) {
          shouldDetonate = true;
          break;
        }
      }
    }

    if (shouldDetonate) {
      this.detonateEmpShockwave(r.x, r.y);
    }
  }

  private shootPlayerBullets() {
    const by = this.ship.y - 20;
    const bx = this.ship.x;
    const bulletSpeed = WEAPON_CONFIG.BULLET_SPEED;

    if (!this.hasSpread) {
      const b = this.bulletPool.acquire();
      b.x = bx;
      b.y = by;
      b.vx = 0;
      b.vy = bulletSpeed;
      b.radius = 6;
      b.isAlive = true;
      b.isEnemy = false;
      b.damage = 1;
      b.type = WeaponType.AUTOCANNON;
      if (b.sprite) {
        b.sprite.texture = this.autocannonBulletTex;
        b.sprite.rotation = 0;
        b.sprite.scale.set(1.15);
        b.sprite.visible = true;
        b.sprite.x = b.x;
        b.sprite.y = b.y;
      }
      this.bullets.push(b);
    } else {
      for (const angle of WEAPON_CONFIG.SPREAD_ANGLES) {
        const b = this.bulletPool.acquire();
        b.x = bx;
        b.y = by;
        b.vx = Math.sin(angle) * Math.abs(bulletSpeed);
        b.vy = Math.cos(angle) * bulletSpeed;
        b.radius = 6;
        b.isAlive = true;
        b.isEnemy = false;
        b.damage = 1;
        b.type = WeaponType.ZAPPER;
        if (b.sprite) {
          b.sprite.texture = this.zapperBulletTex;
          b.sprite.rotation = angle;
          b.sprite.scale.set(1.2);
          b.sprite.visible = true;
          b.sprite.x = b.x;
          b.sprite.y = b.y;
        }
        this.bullets.push(b);
      }
    }

    this.ctx?.sound.playLaser(this.hasSpread ? 'zapper' : 'autocannon');
  }

  private updateEnemySpawns(dtSeconds: number) {
    if (this.isVictory || this.isGameOver) return;

    this.spawnCooldown -= dtSeconds;

    if (this.enemiesSpawnedThisStage < this.stageEnemyTarget) {
      if (this.spawnCooldown <= 0) {
        this.spawnCooldown = Math.max(0.35, 1.25 - this.currentStage * 0.035);
        this.spawnEnemy();
        this.enemiesSpawnedThisStage++;
      }
    } else if (
      this.enemiesClearedThisStage >= this.stageEnemyTarget &&
      this.enemies.length === 0
    ) {
      if (this.currentStage >= CAMPAIGN_CONFIG.FINAL_STAGE) {
        this.isVictory = true;
        this.isGameOver = true;
        this.ctx.gameState.setVictory(true);
        return;
      }

      this.currentStage++;
      this.enemiesSpawnedThisStage = 0;
      this.enemiesClearedThisStage = 0;
      this.stageEnemyTarget = Math.min(
        CAMPAIGN_CONFIG.MAX_ENEMY_TARGET,
        CAMPAIGN_CONFIG.BASE_ENEMY_TARGET + this.currentStage,
      );
      this.ctx.gameState.setStage(this.currentStage);
      this.ctx.gameState.setStageProgress(0, this.stageEnemyTarget);

      this.score += CAMPAIGN_CONFIG.STAGE_BONUS_POINTS * this.currentStage;
      this.ctx.gameState.setScore(this.score);
      this.ctx?.sound.playStageClear();
      this.showStageBanner(this.currentStage);

      this.spawnHitParticles(
        this.screenWidth / 2,
        this.screenHeight / 3,
        Colors.BLUE,
        40,
      );
      this.spawnHitParticles(
        this.screenWidth / 2,
        this.screenHeight / 3,
        Colors.YELLOW,
        40,
      );
    }
  }

  private showStageBanner(stage: number) {
    this.bannerTimer = FX_CONFIG.BANNER_DURATION;
    this.bannerContainer.visible = true;
    this.bannerContainer.alpha = 0;

    const isFinalBoss = stage === CAMPAIGN_CONFIG.FINAL_STAGE;
    const boss = BOSS_PROFILES[stage];

    let title = `STAGE 0${stage} : PATROL ENGAGED`;
    if (stage >= 10) title = `STAGE ${stage} : COMBAT ZONE`;
    if (boss) {
      title = isFinalBoss
        ? `FINAL BATTLE : ${boss.name}`
        : `WARNING : ${boss.name} DETECTED`;
    }

    this.bannerText.text = title;
    this.bannerText.style.fill = isFinalBoss
      ? Colors.FINAL_BOSS_RED
      : boss
        ? Colors.BOSS_CRIMSON
        : Colors.BLUE;

    const w = Math.min(
      this.screenWidth - 40,
      Math.max(340, this.bannerText.width + 48),
    );
    const h = 44;
    this.bannerBg.clear();
    this.bannerBg
      .roundRect(-w / 2, -h / 2, w, h, 8)
      .fill({color: Colors.BACKGROUND, alpha: 0.92})
      .stroke({
        alpha: 0.85,
        color: isFinalBoss
          ? Colors.FINAL_BOSS_RED
          : boss
            ? Colors.BOSS_CRIMSON
            : Colors.BLUE,
        width: 2,
      });

    this.bannerContainer.x = this.screenWidth / 2;
    this.bannerContainer.y = this.screenHeight * FX_CONFIG.BANNER_DISPLAY_Y;
  }

  private spawnEnemy() {
    const boss = BOSS_PROFILES[this.currentStage];
    const isBossStage =
      Boolean(boss) &&
      this.enemiesSpawnedThisStage === this.stageEnemyTarget - 1;
    let type: EnemyType = EnemyType.BASIC;

    if (isBossStage) {
      type = EnemyType.BOSS;
    } else if (
      Math.random() < Math.min(0.65, 0.25 + this.currentStage * 0.02)
    ) {
      type = EnemyType.ZIGZAG;
    }

    const e = this.enemyPool.acquire();
    e.type = type;
    e.isAlive = true;
    e.timeAlive = 0;

    if (type === EnemyType.BOSS && boss) {
      e.radius = boss.radius;
      e.health = boss.health;
      e.maxHealth = boss.health;
      e.points = boss.points;
      e.x = this.screenWidth / 2;
      e.y = -70;
      e.vx = boss.speed;
      e.vy = 40;

      if (e.container && e.hullSprite && e.thrustSprite) {
        e.hullSprite.texture = this.bossHullTex;
        e.hullSprite.tint = boss.color;
        e.thrustSprite.textures = this.enemySuperchargedFrames;
        e.thrustSprite.tint = boss.thrustColor;
        e.thrustSprite.play();
        e.container.scale.set(boss.scale);
        e.container.rotation = Math.PI;
        e.container.visible = true;
      }
    } else if (type === EnemyType.ZIGZAG) {
      const cfg = ENEMY_CONFIG.INTERCEPTOR;
      e.radius = cfg.RADIUS;
      e.health = cfg.HEALTH;
      e.maxHealth = cfg.HEALTH;
      e.points = cfg.BASE_POINTS + this.currentStage * cfg.POINTS_PER_STAGE;
      e.x = 40 + Math.random() * Math.max(100, this.screenWidth - 80);
      e.y = -30;
      e.vx = Math.random() > 0.5 ? 120 : -120;
      e.vy = cfg.BASE_SPEED + this.currentStage * cfg.SPEED_PER_STAGE;

      if (e.container && e.hullSprite && e.thrustSprite) {
        e.hullSprite.texture = this.zigzagHullTex;
        e.hullSprite.tint = Colors.PURPLE;
        e.thrustSprite.textures = this.enemyThrustFrames;
        e.thrustSprite.tint = Colors.MAGENTA;
        e.thrustSprite.play();
        e.container.scale.set(cfg.SCALE);
        e.container.rotation = Math.PI;
        e.container.visible = true;
      }
    } else {
      const cfg = ENEMY_CONFIG.SCOUT;
      e.radius = cfg.RADIUS;
      e.health = cfg.HEALTH;
      e.maxHealth = cfg.HEALTH;
      e.points = cfg.BASE_POINTS + this.currentStage * cfg.POINTS_PER_STAGE;
      e.x = 30 + Math.random() * Math.max(100, this.screenWidth - 60);
      e.y = -30;
      e.vx = 0;
      e.vy = cfg.BASE_SPEED + this.currentStage * cfg.SPEED_PER_STAGE;

      if (e.container && e.hullSprite && e.thrustSprite) {
        e.hullSprite.texture = this.basicHullTex;
        e.hullSprite.tint = Colors.ENEMY_BASIC;
        e.thrustSprite.textures = this.enemyThrustFrames;
        e.thrustSprite.tint = Colors.ORANGE;
        e.thrustSprite.play();
        e.container.scale.set(cfg.SCALE);
        e.container.rotation = Math.PI;
        e.container.visible = true;
      }
    }

    this.enemies.push(e);
  }

  private updateBanner(dtSeconds: number) {
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dtSeconds;
      if (this.bannerTimer <= 0) {
        this.bannerContainer.visible = false;
      } else {
        const elapsed = FX_CONFIG.BANNER_DURATION - this.bannerTimer;
        if (elapsed < 0.25) {
          this.bannerContainer.alpha = elapsed / 0.25;
        } else if (this.bannerTimer < 0.35) {
          this.bannerContainer.alpha = this.bannerTimer / 0.35;
        } else {
          this.bannerContainer.alpha = 1;
        }
      }
    }
  }

  private updateBullets(dtSeconds: number) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dtSeconds;
      b.y += b.vy * dtSeconds;

      if (b.sprite) {
        b.sprite.x = b.x;
        b.sprite.y = b.y;
      }

      if (
        b.y < -30 ||
        b.y > this.screenHeight + 30 ||
        b.x < -30 ||
        b.x > this.screenWidth + 30
      ) {
        b.isAlive = false;
        this.bulletPool.release(b);
        this.bullets.splice(i, 1);
      }
    }
  }

  private updateCameraShake(dtSeconds: number) {
    if (this.screenShake > 0) {
      const shake = this.screenShake * this.screenShake;
      const maxOffset = FX_CONFIG.MAX_SHAKE_OFFSET;
      const angle = Math.random() * Math.PI * 2;
      this.container.x = Math.cos(angle) * maxOffset * shake;
      this.container.y = Math.sin(angle) * maxOffset * shake;
      this.screenShake = Math.max(
        0,
        this.screenShake - dtSeconds * FX_CONFIG.SHAKE_DECAY,
      );
    } else {
      this.container.x = 0;
      this.container.y = 0;
    }
  }

  private updateEmpShockwave(dtSeconds: number) {
    if (!this.activeEmp) return;
    const emp = this.activeEmp;
    emp.radius += BOMB_CONFIG.SHOCKWAVE_SPEED * dtSeconds;
    emp.alpha = Math.max(0, 1 - emp.radius / emp.maxRadius);

    if (emp.radius >= emp.maxRadius) {
      this.activeEmp = null;
    }
  }

  private updateEnemies(dtSeconds: number) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.timeAlive += dtSeconds;

      if (e.type === EnemyType.BOSS) {
        if (e.y < BOSS_COMBAT_CONFIG.PATROL_Y) {
          e.y += e.vy * dtSeconds;
        } else {
          e.x += e.vx * dtSeconds;
          if (e.x < e.radius + 15 || e.x > this.screenWidth - e.radius - 15) {
            e.vx = -e.vx;
          }

          if (Math.sin(e.timeAlive * 3.5) > 0.95 && Math.random() < 0.25) {
            const eb = this.bulletPool.acquire();
            eb.x = e.x;
            eb.y = e.y + e.radius;
            eb.vx = (Math.random() - 0.5) * BOSS_COMBAT_CONFIG.BULLET_DRIFT;
            eb.vy = BOSS_COMBAT_CONFIG.BULLET_SPEED;
            eb.radius = BOSS_COMBAT_CONFIG.BULLET_RADIUS;
            eb.isAlive = true;
            eb.isEnemy = true;
            eb.damage = 1;
            eb.type = WeaponType.ENEMY;
            if (eb.sprite) {
              eb.sprite.texture = this.bossBulletTex;
              eb.sprite.rotation = Math.PI;
              eb.sprite.scale.set(1.2);
              eb.sprite.visible = true;
              eb.sprite.x = eb.x;
              eb.sprite.y = eb.y;
            }
            this.bullets.push(eb);
          }
        }
      } else if (e.type === EnemyType.ZIGZAG) {
        e.y += e.vy * dtSeconds;
        e.x +=
          Math.sin(e.timeAlive * ENEMY_CONFIG.INTERCEPTOR.FREQUENCY) *
          ENEMY_CONFIG.INTERCEPTOR.AMPLITUDE *
          dtSeconds;
        e.x = Math.max(e.radius, Math.min(this.screenWidth - e.radius, e.x));
      } else {
        e.y += e.vy * dtSeconds;
      }

      if (e.container) {
        e.container.x = e.x;
        e.container.y = e.y;
        if (e.type === EnemyType.ZIGZAG) {
          e.container.rotation = Math.PI - Math.sin(e.timeAlive * 4.5) * 0.15;
        }
      }

      if (e.y > this.screenHeight + 50) {
        e.isAlive = false;
        this.enemyPool.release(e);
        this.enemies.splice(i, 1);
        if (this.enemiesSpawnedThisStage > 0) {
          this.enemiesSpawnedThisStage--;
        }
      }
    }
  }

  private updatePowerUps(dtSeconds: number) {
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const p = this.powerUps[i];
      p.timeAlive += dtSeconds;
      p.y += p.vy * dtSeconds;

      if (p.container) {
        p.container.x = p.x;
        p.container.y = p.y + Math.sin(p.timeAlive * 5) * 3;
      }

      const dist = Math.hypot(p.x - this.ship.x, p.y - this.ship.y);
      if (dist < p.radius + this.ship.radius) {
        this.applyPowerUp(p.type);
        this.powerUpPool.release(p);
        this.powerUps.splice(i, 1);
        continue;
      }

      if (p.y > this.screenHeight + 30) {
        this.powerUpPool.release(p);
        this.powerUps.splice(i, 1);
      }
    }
  }

  private triggerScreenShake(amount: number) {
    this.screenShake = Math.min(1.0, this.screenShake + amount);
  }

  private applyPowerUp(type: PowerUpType) {
    if (type === PowerUpType.SPREAD) {
      this.hasSpread = true;
      this.spreadTimer = POWERUP_CONFIG.SPREAD_DURATION;
    } else if (type === PowerUpType.RAPID) {
      this.hasRapid = true;
      this.rapidTimer = POWERUP_CONFIG.RAPID_DURATION;
    } else if (type === PowerUpType.SHIELD) {
      this.hasShield = true;
    }

    this.score += POWERUP_CONFIG.SCORE_BONUS;
    this.ctx.gameState.setScore(this.score);
    this.ctx?.sound.playPowerUp();
    this.spawnHitParticles(this.ship.x, this.ship.y, Colors.BLUE, 18);
  }

  private updateParticles(dtSeconds: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dtSeconds;
      p.x += p.vx * dtSeconds;
      p.y += p.vy * dtSeconds;
      p.alpha = Math.max(0, 1 - p.life / p.maxLife);

      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  private handleCollisions() {
    for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
      const b = this.bullets[bi];
      if (!b.isAlive) continue;

      if (!b.isEnemy) {
        for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
          const e = this.enemies[ei];
          if (!e.isAlive) continue;

          const dist = Math.hypot(b.x - e.x, b.y - e.y);
          if (dist < b.radius + e.radius) {
            b.isAlive = false;
            this.bulletPool.release(b);
            this.bullets.splice(bi, 1);

            e.health -= b.damage;
            this.spawnHitParticles(b.x, b.y, Colors.YELLOW, 5);

            if (e.health <= 0) {
              this.destroyEnemy(e, ei);
            }
            break;
          }
        }
      } else {
        if (!this.ship.isInvincible) {
          const dist = Math.hypot(b.x - this.ship.x, b.y - this.ship.y);
          if (dist < b.radius + this.ship.radius) {
            b.isAlive = false;
            this.bulletPool.release(b);
            this.bullets.splice(bi, 1);
            this.handlePlayerHit();
            break;
          }
        }
      }
    }

    if (!this.ship.isInvincible) {
      for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
        const e = this.enemies[ei];
        if (!e.isAlive) continue;

        const dist = Math.hypot(e.x - this.ship.x, e.y - this.ship.y);
        if (dist < e.radius + this.ship.radius) {
          this.handlePlayerHit();
          this.destroyEnemy(e, ei);
          break;
        }
      }
    }
  }

  private handlePlayerHit() {
    if (this.hasShield) {
      this.hasShield = false;
      this.ship.setInvincible(PLAYER_CONFIG.SHIELD_BREAK_INVINCIBILITY);
      this.ctx?.sound.playShieldDeflect();
      this.triggerScreenShake(0.25);
      this.spawnHitParticles(this.ship.x, this.ship.y, Colors.BLUE, 20);
      return;
    }

    this.lives--;
    this.ctx.gameState.setLives(this.lives);
    this.ctx?.sound.playPlayerHit();
    this.triggerScreenShake(0.55);
    this.hitStopTimer = FX_CONFIG.HIT_STOP_DURATION;
    this.spawnHitParticles(this.ship.x, this.ship.y, Colors.RED, 30);

    if (this.lives <= 0) {
      this.isGameOver = true;
      this.ctx.gameState.setGameOver(true);
    } else {
      this.ship.setInvincible(PLAYER_CONFIG.HIT_INVINCIBILITY);
      this.ship.x = this.screenWidth / 2;
      this.ship.y = this.screenHeight - 80;
    }
  }

  private destroyEnemy(e: Enemy, index: number) {
    e.isAlive = false;
    this.enemyPool.release(e);
    this.enemies.splice(index, 1);

    this.score += e.points;
    this.ctx.gameState.setScore(this.score);

    this.enemiesClearedThisStage++;
    this.ctx?.gameState.setStageProgress(
      this.enemiesClearedThisStage,
      this.stageEnemyTarget,
    );

    const isFinalBossDefeated =
      e.type === EnemyType.BOSS &&
      this.currentStage === CAMPAIGN_CONFIG.FINAL_STAGE;
    this.spawnHitParticles(
      e.x,
      e.y,
      Colors.ORANGE,
      isFinalBossDefeated ? 90 : e.type === EnemyType.BOSS ? 45 : 16,
    );

    if (isFinalBossDefeated) {
      this.ctx?.sound.playVictory();
      this.triggerScreenShake(1.0);
      this.hitStopTimer = FX_CONFIG.FINAL_BOSS_HIT_STOP;
      this.spawnHitParticles(e.x, e.y, Colors.BLUE, 60);
      this.spawnHitParticles(e.x, e.y, Colors.YELLOW, 60);
      this.isVictory = true;
      this.isGameOver = true;
      this.ctx?.gameState.setVictory(true);
      return;
    }

    this.ctx?.sound.playExplosion(e.type === EnemyType.BOSS);
    this.triggerScreenShake(e.type === EnemyType.BOSS ? 0.8 : 0.12);
    if (e.type === EnemyType.BOSS) {
      this.hitStopTimer = FX_CONFIG.BOSS_HIT_STOP;
      this.ctx?.gameState.addBomb();
    }

    if (
      Math.random() < POWERUP_CONFIG.DROP_CHANCE ||
      e.type === EnemyType.BOSS
    ) {
      const types: PowerUpType[] = [
        PowerUpType.SPREAD,
        PowerUpType.SHIELD,
        PowerUpType.RAPID,
      ];
      const chosen = types[Math.floor(Math.random() * types.length)];
      const p = this.powerUpPool.acquire();
      p.type = chosen;
      p.x = e.x;
      p.y = e.y;
      p.vy = POWERUP_CONFIG.FALL_SPEED;
      p.radius = POWERUP_CONFIG.RADIUS;
      p.isAlive = true;
      p.timeAlive = 0;

      if (p.container && p.iconSprite && p.animSprite) {
        p.container.visible = true;
        p.container.x = p.x;
        p.container.y = p.y;

        if (chosen === PowerUpType.SHIELD) {
          p.animSprite.visible = true;
          p.iconSprite.visible = false;
          p.animSprite.textures = this.shieldItemFrames;
          p.animSprite.animationSpeed = 0.22;
          p.animSprite.scale.set(0.5);
          p.animSprite.play();
        } else if (chosen === PowerUpType.SPREAD) {
          p.animSprite.visible = true;
          p.iconSprite.visible = false;
          p.animSprite.textures = this.zapperItemFrames;
          p.animSprite.animationSpeed = 0.22;
          p.animSprite.scale.set(0.65);
          p.animSprite.play();
        } else {
          p.animSprite.visible = false;
          p.iconSprite.visible = true;
          p.iconSprite.texture = this.rapidItemTex;
          p.iconSprite.scale.set(0.65);
        }
      }
      this.powerUps.push(p);
    }
  }

  private detonateEmpShockwave(x: number, y: number) {
    if (this.activeRocket) {
      this.bulletContainer.removeChild(this.activeRocket.sprite);
      this.activeRocket.sprite.destroy();
      this.activeRocket = null;
    }

    this.activeEmp = {
      alpha: 1.0,
      maxRadius: BOMB_CONFIG.MAX_RADIUS,
      radius: 12,
      x,
      y,
    };

    this.ctx?.sound.playEmpBlast();
    this.triggerScreenShake(0.85);

    this.spawnHitParticles(x, y, Colors.BLUE, 35);
    this.spawnHitParticles(x, y, Colors.WHITE, 25);
    this.spawnHitParticles(x, y, Colors.YELLOW, 20);

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (b.isEnemy) {
        b.isAlive = false;
        this.bulletPool.release(b);
        this.bullets.splice(i, 1);
        this.spawnHitParticles(b.x, b.y, Colors.BLUE, 4);
      }
    }

    for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
      const e = this.enemies[ei];
      if (!e.isAlive) continue;
      e.health -= BOMB_CONFIG.DAMAGE;
      this.spawnHitParticles(e.x, e.y, Colors.BLUE, 14);
      if (e.health <= 0) {
        this.destroyEnemy(e, ei);
      }
    }
  }

  private spawnHitParticles(x: number, y: number, color: number, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 150;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        alpha: 1.0,
        size: 2 + Math.random() * 3,
        life: 0,
        maxLife: 0.25 + Math.random() * 0.35,
      });
    }
  }

  private launchTacticalRocket() {
    const sprite = new AnimatedSprite(this.rocketFrames);
    sprite.anchor.set(0.5);
    sprite.animationSpeed = 0.25;
    sprite.scale.set(1.4);
    sprite.play();
    sprite.x = this.ship.x;
    sprite.y = this.ship.y - 24;
    this.bulletContainer.addChild(sprite);

    this.activeRocket = {
      sprite,
      vx: 0,
      vy: BOMB_CONFIG.ROCKET_SPEED,
      x: this.ship.x,
      y: this.ship.y - 24,
    };

    this.ctx?.sound.playRocketLaunch();
    this.triggerScreenShake(0.3);
    this.spawnHitParticles(this.ship.x, this.ship.y - 12, Colors.ORANGE, 16);
  }

  private renderEntities() {
    this.entitiesGfx.clear();

    if (this.activeEmp) {
      const emp = this.activeEmp;
      this.entitiesGfx
        .circle(emp.x, emp.y, emp.radius)
        .stroke({alpha: emp.alpha, color: Colors.BLUE, width: 4})
        .circle(emp.x, emp.y, Math.max(0, emp.radius - 8))
        .stroke({alpha: emp.alpha * 0.8, color: Colors.WHITE, width: 2});
    }

    for (const e of this.enemies) {
      if (e.type === EnemyType.BOSS) {
        const barWidth = 84;
        const healthPercent = Math.max(0, e.health / e.maxHealth);
        this.entitiesGfx
          .rect(e.x - barWidth / 2, e.y - e.radius - 14, barWidth, 5)
          .fill(Colors.HEALTH_BAR_BG);
        this.entitiesGfx
          .rect(
            e.x - barWidth / 2,
            e.y - e.radius - 14,
            barWidth * healthPercent,
            5,
          )
          .fill(Colors.GREEN);
      }
    }

    for (const p of this.powerUps) {
      const auraColor =
        p.type === PowerUpType.SHIELD
          ? Colors.BLUE
          : p.type === PowerUpType.SPREAD
            ? Colors.GREEN
            : Colors.YELLOW;
      const pulse = 1 + Math.sin(p.timeAlive * 6) * 0.15;
      this.entitiesGfx
        .circle(p.x, p.y + Math.sin(p.timeAlive * 5) * 3, p.radius * pulse)
        .fill({color: auraColor, alpha: 0.22})
        .stroke({width: 1.5, color: auraColor, alpha: 0.7});
    }

    this.particlesGfx.clear();
    for (const p of this.particles) {
      this.particlesGfx
        .circle(p.x, p.y, p.size)
        .fill({color: p.color, alpha: p.alpha});
    }
  }

  async init(ctx: LevelContext) {
    this.ctx = ctx;
    this.screenWidth = ctx.app.screen.width || ENGINE_CONFIG.DEFAULT_WIDTH;
    this.screenHeight = ctx.app.screen.height || ENGINE_CONFIG.DEFAULT_HEIGHT;

    await loadAllAssets();

    this.autocannonBulletTex = getStripFrames(
      ASSET_PATHS.PROJ_AUTOCANNON,
      32,
      32,
      4,
    )[0];
    this.zapperBulletTex = getStripFrames(
      ASSET_PATHS.PROJ_ZAPPER,
      32,
      32,
      8,
    )[0];
    this.bossBulletTex = getStripFrames(ASSET_PATHS.PROJ_BIGGUN, 32, 32, 10)[0];
    this.rocketFrames = getStripFrames(ASSET_PATHS.PROJ_ROCKET, 32, 32, 3);

    this.basicHullTex = getTexture(ASSET_PATHS.SHIP_BASE_FULL);
    this.zigzagHullTex = getTexture(ASSET_PATHS.SHIP_BASE_SLIGHT);
    this.bossHullTex = getTexture(ASSET_PATHS.SHIP_BASE_VERY_DAMAGED);

    this.enemyThrustFrames = getStripFrames(
      ASSET_PATHS.THRUST_POWERING,
      48,
      48,
      4,
    );
    this.enemySuperchargedFrames = getStripFrames(
      ASSET_PATHS.THRUST_SUPERCHARGED,
      48,
      48,
      4,
    );

    this.shieldItemFrames = getStripFrames(
      ASSET_PATHS.SHIELD_ROUND,
      64,
      64,
      12,
    );
    this.zapperItemFrames = getStripFrames(
      ASSET_PATHS.WEAPON_ZAPPER,
      48,
      48,
      14,
    );
    this.rapidItemTex = getTexture(ASSET_PATHS.ENGINE_SUPERCHARGED);

    this.bannerText = new Text({
      text: '',
      style: new TextStyle({
        align: 'center',
        dropShadow: {
          alpha: 0.8,
          blur: 4,
          color: Colors.BACKGROUND,
          distance: 2,
        },
        fill: Colors.BLUE,
        fontFamily: TYPOGRAPHY_CONFIG.FONT_ARCADE,
        fontSize: 12,
      }),
    });
    this.bannerText.anchor.set(0.5);
    this.bannerContainer.addChild(this.bannerBg);
    this.bannerContainer.addChild(this.bannerText);
    this.bannerContainer.visible = false;

    this.container.addChild(this.starGfx);
    this.container.addChild(this.bulletContainer);
    this.container.addChild(this.enemyContainer);
    this.container.addChild(this.powerUpContainer);
    this.container.addChild(this.entitiesGfx);
    this.container.addChild(this.ship);
    this.container.addChild(this.particlesGfx);
    this.container.addChild(this.bannerContainer);

    this.initPools();
    this.ship.initSprites();
    this.initStars();
    this.initNebulas();
    this.restart();
  }

  restart() {
    this.score = 0;
    this.lives = PLAYER_CONFIG.INITIAL_LIVES;
    this.currentStage = 1;
    this.enemiesSpawnedThisStage = 0;
    this.enemiesClearedThisStage = 0;
    this.stageEnemyTarget = 6;
    this.fireCooldown = 0;
    this.spawnCooldown = 0.5;

    this.hasSpread = false;
    this.hasRapid = false;
    this.hasShield = false;

    this.isPaused = false;
    this.isGameOver = false;
    this.isVictory = false;
    this.screenShake = 0;
    this.hitStopTimer = 0;
    this.container.x = 0;
    this.container.y = 0;
    this.showStageBanner(1);

    if (this.activeRocket) {
      this.bulletContainer.removeChild(this.activeRocket.sprite);
      this.activeRocket.sprite.destroy();
      this.activeRocket = null;
    }
    this.activeEmp = null;

    if (this.bulletPool) {
      this.bullets.forEach(b => this.bulletPool.release(b));
    }
    if (this.enemyPool) {
      this.enemies.forEach(e => this.enemyPool.release(e));
    }
    if (this.powerUpPool) {
      this.powerUps.forEach(p => this.powerUpPool.release(p));
    }
    this.bullets = [];
    this.enemies = [];
    this.powerUps = [];
    this.particles = [];
    this.entitiesGfx.clear();
    this.particlesGfx.clear();

    this.ship.x = this.screenWidth / 2;
    this.ship.y = this.screenHeight - 80;
    this.ship.rotation = 0;
    this.ship.setInvincible(PLAYER_CONFIG.RESPAWN_INVINCIBILITY);

    const isMenu = this.ctx?.gameState.activeLevel() === 'menu';
    this.ship.visible = !isMenu;

    if (this.ctx) {
      this.ctx.gameState.setScore(0);
      this.ctx.gameState.setStage(1);
      this.ctx.gameState.setStageProgress(0, 6);
      this.ctx.gameState.setLives(PLAYER_CONFIG.INITIAL_LIVES);
      this.ctx.gameState.setBombs(BOMB_CONFIG.INITIAL_STOCK);
      this.ctx.gameState.setPaused(false);
      this.ctx.gameState.setGameOver(false);
    }
  }

  pauseGame() {
    if (this.isGameOver) return;
    this.isPaused = true;
    if (this.ctx) {
      this.ctx.gameState.setPaused(true);
    }
  }

  togglePause() {
    if (this.isGameOver) return;
    this.isPaused = !this.isPaused;
    if (this.ctx) {
      this.ctx.gameState.setPaused(this.isPaused);
    }
  }

  resumeGame() {
    this.isPaused = false;
    if (this.ctx) {
      this.ctx.gameState.setPaused(false);
    }
  }

  update(dtSeconds: number) {
    this.updateCameraShake(dtSeconds);
    this.updateBanner(dtSeconds);

    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dtSeconds;
      this.renderEntities();
      return;
    }

    this.updateStarsAndNebulas(dtSeconds);

    if (this.ctx?.gameState.activeLevel() === 'menu') {
      this.ship.visible = false;
      return;
    }

    this.ship.visible = true;

    if (this.ctx.input.isPausePressed()) {
      this.togglePause();
    }

    const isCurrentlyPaused =
      this.isPaused || Boolean(this.ctx?.gameState.isPaused());
    if (
      isCurrentlyPaused ||
      this.isGameOver ||
      Boolean(this.ctx?.gameState.isGameOver())
    ) {
      return;
    }

    if (this.hasSpread) {
      this.spreadTimer -= dtSeconds;
      if (this.spreadTimer <= 0) this.hasSpread = false;
    }
    if (this.hasRapid) {
      this.rapidTimer -= dtSeconds;
      if (this.rapidTimer <= 0) this.hasRapid = false;
    }

    const move = this.ctx.input.getMovementVector();
    const speed = PLAYER_CONFIG.SPEED * dtSeconds;
    this.ship.x += move.x * speed;
    this.ship.y += move.y * speed;

    const r = this.ship.radius;
    this.ship.x = Math.max(
      r + 8,
      Math.min(this.screenWidth - r - 8, this.ship.x),
    );
    this.ship.y = Math.max(
      r + 12,
      Math.min(this.screenHeight - r - 16, this.ship.y),
    );

    const isMoving = Math.abs(move.x) > 0.08 || Math.abs(move.y) > 0.08;
    this.ship.update(
      dtSeconds,
      this.hasShield,
      isMoving,
      this.lives,
      this.hasSpread,
      this.hasRapid,
      move.x,
    );

    this.fireCooldown -= dtSeconds;
    const baseRate = this.hasRapid
      ? WEAPON_CONFIG.RAPID_COOLDOWN
      : WEAPON_CONFIG.AUTOCANNON_COOLDOWN;
    if (
      (this.ctx.input.isActionHeld() || this.ctx.input.isActionPressed()) &&
      this.fireCooldown <= 0
    ) {
      this.fireCooldown = baseRate;
      this.shootPlayerBullets();
    }

    if (
      this.ctx.input.isBombPressed() &&
      !this.activeRocket &&
      !this.activeEmp
    ) {
      if (this.ctx.gameState.useBomb()) {
        this.launchTacticalRocket();
      }
    }

    this.updateTacticalRocket(dtSeconds);
    this.updateEmpShockwave(dtSeconds);
    this.updateEnemySpawns(dtSeconds);
    this.updateBullets(dtSeconds);
    this.updateEnemies(dtSeconds);
    this.updatePowerUps(dtSeconds);
    this.updateParticles(dtSeconds);

    this.handleCollisions();
    this.renderEntities();
  }

  resize(width: number, height: number) {
    const oldW = this.screenWidth;
    const oldH = this.screenHeight;
    this.screenWidth = width;
    this.screenHeight = height;

    if (oldW > 0 && oldH > 0) {
      this.ship.x = (this.ship.x / oldW) * width;
      this.ship.y = (this.ship.y / oldH) * height;
    }

    const r = this.ship.radius;
    this.ship.x = Math.max(r + 8, Math.min(width - r - 8, this.ship.x));
    this.ship.y = Math.max(r + 12, Math.min(height - r - 16, this.ship.y));

    this.initStars();
    this.initNebulas();

    if (this.bannerContainer) {
      this.bannerContainer.x = this.screenWidth / 2;
      this.bannerContainer.y = this.screenHeight * FX_CONFIG.BANNER_DISPLAY_Y;
    }
  }

  destroy(options?: DestroyOptions) {
    if (this.activeRocket) {
      this.bulletContainer.removeChild(this.activeRocket.sprite);
      this.activeRocket.sprite.destroy();
      this.activeRocket = null;
    }
    this.activeEmp = null;
    this.bulletPool?.clear();
    this.enemyPool?.clear();
    this.powerUpPool?.clear();
    this.container.destroy(options ?? {children: true});
  }
}
