import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
} from '@angular/core';

import {GameStateService} from '@app/services/game-state';

@Component({
  selector: 'app-main-menu',
  standalone: true,
  templateUrl: './main-menu.html',
  styleUrls: ['./main-menu.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainMenuComponent {
  protected readonly gameStateService = inject(GameStateService);
  readonly startGame = output();
}
