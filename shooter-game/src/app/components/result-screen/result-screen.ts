import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
} from '@angular/core';

import {GameStateService} from '@app/services/game-state';

@Component({
  selector: 'app-result-screen',
  standalone: true,
  templateUrl: './result-screen.html',
  styleUrls: ['./result-screen.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultScreenComponent {
  protected readonly gameStateService = inject(GameStateService);
  readonly restartGame = output();
  readonly returnToMenu = output();
}
