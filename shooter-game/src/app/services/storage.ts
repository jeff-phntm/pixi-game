import {Injectable} from '@angular/core';

import {STORAGE_KEYS} from '@game/core/constants';

export interface ShooterStats {
  highScore: number;
  highestStage: number;
  totalGames: number;
}

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private stats: ShooterStats = {
    highScore: 0,
    highestStage: 1,
    totalGames: 0,
  };

  constructor() {
    this.loadStats();
  }

  private loadStats() {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const data = window.localStorage.getItem(STORAGE_KEYS.STATS);
      if (data) {
        const parsed = JSON.parse(data);
        const savedStage =
          typeof parsed.highestStage === 'number'
            ? parsed.highestStage
            : typeof parsed.highestWave === 'number'
              ? parsed.highestWave
              : 1;

        this.stats = {
          highScore:
            typeof parsed.highScore === 'number' ? parsed.highScore : 0,
          highestStage: Math.min(25, Math.max(1, savedStage)),
          totalGames:
            typeof parsed.totalGames === 'number' ? parsed.totalGames : 0,
        };
      }
    } catch (e) {
      console.warn('Unable to load stats from localStorage', e);
    }
  }

  getHighScore() {
    return this.stats.highScore;
  }

  getHighestStage() {
    return this.stats.highestStage;
  }

  getTotalGames() {
    return this.stats.totalGames;
  }

  recordGame(score: number, stage: number): boolean {
    let isNewHigh = false;
    this.stats.totalGames += 1;

    if (score > this.stats.highScore) {
      this.stats.highScore = score;
      isNewHigh = true;
    }

    if (stage > this.stats.highestStage) {
      this.stats.highestStage = Math.min(25, stage);
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(
          STORAGE_KEYS.STATS,
          JSON.stringify(this.stats),
        );
      } catch (e) {
        console.warn('Unable to persist stats to localStorage', e);
      }
    }

    return isNewHigh;
  }
}
