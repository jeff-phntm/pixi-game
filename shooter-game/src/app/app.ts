import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { GameHostComponent } from '@app/components/game-host/game-host';
import { HudComponent } from '@app/components/hud/hud';
import { MainMenuComponent } from '@app/components/main-menu/main-menu';
import { PauseMenuComponent } from '@app/components/pause-menu/pause-menu';
import { ResultScreenComponent } from '@app/components/result-screen/result-screen';
import { VirtualControlsComponent } from '@app/components/virtual-controls/virtual-controls';
import { GameStateService } from '@app/services/game-state';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    GameHostComponent,
    HudComponent,
    MainMenuComponent,
    PauseMenuComponent,
    ResultScreenComponent,
    VirtualControlsComponent,
  ],
})
export class AppComponent {
  protected readonly gameStateService = inject(GameStateService);
  readonly gameHost = viewChild(GameHostComponent);

  onStartGame() {
    this.gameStateService.setLevel('game');
    this.gameHost()?.restartGame();
  }

  onPauseToggle() {
    this.gameStateService.setPaused(true);
    this.gameHost()?.pauseGame();
  }

  onResume() {
    this.gameStateService.setPaused(false);
    this.gameHost()?.resumeGame();
  }

  onRestart() {
    this.gameStateService.setLevel('game');
    this.gameHost()?.restartGame();
  }

  onReturnToMenu() {
    this.gameStateService.setLevel('menu');
    this.gameHost()?.restartGame();
  }

  onJoystickMove(e: { x: number; y: number; active: boolean }) {
    this.gameHost()?.handleJoystick(e.x, e.y, e.active);
  }

  onButtonAction(e: { name: string; isDown: boolean }) {
    if (e.name === 'pause' && e.isDown) {
      this.onPauseToggle();
    } else {
      this.gameHost()?.handleVirtualButton(e.name, e.isDown);
    }
  }
}
