import type {Ticker} from 'pixi.js';
import {Application} from 'pixi.js';

import {Colors, ENGINE_CONFIG} from '@game/core/constants';
import {InputManager} from '@game/core/input-manager';
import type {LevelContext} from '@game/core/level.interface';
import {ShooterLevel} from '@game/shooter/shooter.level';
import type {GameStateService} from '@app/services/game-state';
import type {SoundService} from '@app/services/sound';
import type {StorageService} from '@app/services/storage';

export class Game {
  readonly inputManager = new InputManager();
  readonly shooterLevel = new ShooterLevel();

  private accumulator = 0;
  private isDestroyed = false;
  private isInitComplete = false;
  private readonly tickerCallback: (ticker: Ticker) => void;

  app!: Application;

  constructor(
    private readonly gameStateService: GameStateService,
    private readonly soundService: SoundService,
    private readonly storageService: StorageService,
  ) {
    this.tickerCallback = (ticker: Ticker) => this.onTick(ticker);
  }

  private onTick(ticker: Ticker) {
    const fixedDt = ENGINE_CONFIG.FIXED_DELTA;
    const frameDelta = Math.min(
      ticker.deltaMS / 1000,
      ENGINE_CONFIG.MAX_FRAME_DELTA,
    );

    this.accumulator += frameDelta;
    while (this.accumulator >= fixedDt) {
      this.step(fixedDt);
      this.accumulator -= fixedDt;
    }

    this.inputManager.endFrame();
  }

  private step(fixedDt: number) {
    this.shooterLevel.update(fixedDt);
  }

  async init(containerElement: HTMLElement) {
    this.app = new Application();

    const initialWidth =
      containerElement.clientWidth ||
      window.innerWidth ||
      ENGINE_CONFIG.DEFAULT_WIDTH;
    const initialHeight =
      containerElement.clientHeight ||
      window.innerHeight ||
      ENGINE_CONFIG.DEFAULT_HEIGHT;

    await this.app.init({
      width: initialWidth,
      height: initialHeight,
      backgroundColor: Colors.BACKGROUND,
      resolution:
        typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
      autoDensity: true,
      antialias: true,
    });

    this.isInitComplete = true;

    if (this.isDestroyed) {
      try {
        this.app.destroy(true, {children: true});
      } catch {
        // Ignore destruction errors
      }
      return;
    }

    this.app.canvas.style.display = 'block';
    this.app.canvas.style.width = '100%';
    this.app.canvas.style.height = '100%';
    containerElement.appendChild(this.app.canvas);

    const ctx: LevelContext = {
      app: this.app,
      gameState: this.gameStateService,
      input: this.inputManager,
      sound: this.soundService,
      storage: this.storageService,
    };

    await this.shooterLevel.init(ctx);
    this.app.stage.addChild(this.shooterLevel.container);

    this.soundService.startBgm();
    this.app.ticker.add(this.tickerCallback);
  }

  resize(width: number, height: number) {
    if (!this.app?.renderer || !this.app.canvas) return;
    if (width <= 0 || height <= 0) return;

    this.app.renderer.resize(width, height);
    this.shooterLevel.resize(width, height);
  }

  restartGame() {
    if (this.isInitComplete) {
      this.shooterLevel.restart();
    }
  }

  pauseGame() {
    if (this.isInitComplete) {
      this.shooterLevel.pauseGame();
    }
  }

  resumeGame() {
    if (this.isInitComplete) {
      this.shooterLevel.resumeGame();
    }
  }

  destroy() {
    this.isDestroyed = true;
    this.soundService.stopBgm();
    if (this.app) {
      if (this.app.ticker) {
        this.app.ticker.remove(this.tickerCallback);
        this.app.ticker.stop();
      }
      if (this.isInitComplete) {
        try {
          this.shooterLevel.destroy();
          this.app.destroy(true, {children: true});
        } catch {
          // Ignore destruction errors
        }
      }
    }
    this.inputManager.destroy();
  }
}
