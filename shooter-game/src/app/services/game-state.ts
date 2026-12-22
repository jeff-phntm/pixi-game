import {inject, Injectable, signal} from '@angular/core';

import {BOMB_CONFIG} from '@game/core/constants';
import {StorageService} from '@app/services/storage';

export type GameLevelType = 'menu' | 'game';

@Injectable({
  providedIn: 'root',
})
export class GameStateService {
  private readonly storageService = inject(StorageService);

  readonly activeLevel = signal<GameLevelType>('menu');
  readonly currentBombs = signal<number>(BOMB_CONFIG.INITIAL_STOCK);
  readonly currentLives = signal(3);
  readonly currentScore = signal(0);
  readonly currentStage = signal(1);
  readonly enemiesCleared = signal(0);
  readonly highScore = signal(this.storageService.getHighScore());
  readonly highestStage = signal(this.storageService.getHighestStage());
  readonly isGameOver = signal(false);
  readonly isNewHighScore = signal(false);
  readonly isPaused = signal(false);
  readonly isVictory = signal(false);
  readonly stageEnemyTarget = signal(6);

  setLevel(level: GameLevelType) {
    this.activeLevel.set(level);
    this.isPaused.set(false);
    this.isGameOver.set(false);
    this.isNewHighScore.set(false);
    this.isVictory.set(false);
    this.enemiesCleared.set(0);
    this.stageEnemyTarget.set(6);
    this.currentBombs.set(BOMB_CONFIG.INITIAL_STOCK);
  }

  setPaused(paused: boolean) {
    this.isPaused.set(paused);
  }

  setGameOver(isOver: boolean) {
    this.isGameOver.set(isOver);
    if (isOver) {
      const isNew = this.storageService.recordGame(
        this.currentScore(),
        this.currentStage(),
      );
      this.isNewHighScore.set(isNew);
      this.highScore.set(this.storageService.getHighScore());
      this.highestStage.set(this.storageService.getHighestStage());
    }
  }

  setVictory(isWon: boolean) {
    this.isVictory.set(isWon);
    if (isWon) {
      this.isGameOver.set(true);
      const isNew = this.storageService.recordGame(this.currentScore(), 25);
      this.isNewHighScore.set(isNew);
      this.highScore.set(this.storageService.getHighScore());
      this.highestStage.set(this.storageService.getHighestStage());
    }
  }

  setScore(score: number) {
    this.currentScore.set(score);
    if (score > this.highScore()) {
      this.highScore.set(score);
    }
  }

  setStage(stage: number) {
    const clamped = Math.min(25, stage);
    this.currentStage.set(clamped);
    if (clamped > this.highestStage()) {
      this.highestStage.set(clamped);
    }
  }

  setStageProgress(cleared: number, target: number) {
    this.enemiesCleared.set(cleared);
    this.stageEnemyTarget.set(target);
  }

  setLives(lives: number) {
    this.currentLives.set(lives);
  }

  addBomb() {
    this.currentBombs.update(n => Math.min(BOMB_CONFIG.MAX_STOCK, n + 1));
  }

  useBomb(): boolean {
    if (this.currentBombs() > 0) {
      this.currentBombs.update(n => Math.max(0, n - 1));
      return true;
    }
    return false;
  }

  setBombs(count: number) {
    this.currentBombs.set(Math.min(BOMB_CONFIG.MAX_STOCK, Math.max(0, count)));
  }
}
