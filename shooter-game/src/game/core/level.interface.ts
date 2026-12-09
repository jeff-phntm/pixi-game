import type { Application, Container, DestroyOptions } from 'pixi.js';
import { GameStateService } from '@app/services/game-state';
import { StorageService } from '@app/services/storage';
import { InputManager } from '@game/core/input-manager';

export interface LevelContext {
  app: Application;
  input: InputManager;
  gameState: GameStateService;
  storage: StorageService;
}

export interface GameLevel {
  container: Container;
  init(ctx: LevelContext): Promise<void>;
  update(dtSeconds: number): void;
  resize(width: number, height: number): void;
  destroy(options?: DestroyOptions): void;
}
