import type {AfterViewInit, ElementRef, OnDestroy} from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  NgZone,
  viewChild,
} from '@angular/core';

import {Game} from '@game/core/game';
import {GameStateService} from '@app/services/game-state';
import {SoundService} from '@app/services/sound';
import {StorageService} from '@app/services/storage';

@Component({
  selector: 'app-game-host',
  standalone: true,
  templateUrl: './game-host.html',
  styleUrls: ['./game-host.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameHostComponent implements AfterViewInit, OnDestroy {
  private readonly gameStateService = inject(GameStateService);
  private readonly ngZone = inject(NgZone);
  private readonly soundService = inject(SoundService);
  private readonly storageService = inject(StorageService);

  readonly canvasContainer =
    viewChild<ElementRef<HTMLDivElement>>('canvasContainer');

  private game?: Game;
  private resizeObserver?: ResizeObserver;

  ngAfterViewInit() {
    const container = this.canvasContainer()?.nativeElement;
    if (!container) return;

    void this.ngZone.runOutsideAngular(async () => {
      this.game = new Game(
        this.gameStateService,
        this.soundService,
        this.storageService,
      );
      await this.game.init(container);

      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        this.game.resize(rect.width, rect.height);
      }

      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(entries => {
          for (const entry of entries) {
            const {width, height} = entry.contentRect;
            if (width > 0 && height > 0) {
              this.game?.resize(width, height);
            }
          }
        });
        this.resizeObserver.observe(container);
      }
    });
  }

  handleJoystick(x: number, y: number, active: boolean) {
    this.game?.inputManager.setJoystick(x, y, active);
  }

  handleVirtualButton(name: string, isDown: boolean) {
    this.game?.inputManager.setVirtualButton(name, isDown);
  }

  pauseGame() {
    this.game?.pauseGame();
  }

  resumeGame() {
    this.game?.resumeGame();
  }

  restartGame() {
    this.game?.restartGame();
  }

  ngOnDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.game) {
      this.game.destroy();
    }
  }
}
