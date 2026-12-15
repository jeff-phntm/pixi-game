import type {Application, Container, DestroyOptions} from 'pixi.js';

import type {InputManager} from '@game/core/input-manager';
import type {GameStateService} from '@app/services/game-state';
import type {SoundService} from '@app/services/sound';
import type {StorageService} from '@app/services/storage';

export interface LevelContext {
  app: Application;
  gameState: GameStateService;
  input: InputManager;
  sound: SoundService;
  storage: StorageService;
}

export interface GameLevel {
  container: Container;
  destroy(options?: DestroyOptions): void;
  init(ctx: LevelContext): Promise<void>;
  resize(width: number, height: number): void;
  update(dtSeconds: number): void;
}
