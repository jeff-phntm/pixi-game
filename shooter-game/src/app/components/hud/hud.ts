import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
} from '@angular/core';

import {GameStateService} from '@app/services/game-state';

@Component({
  selector: 'app-hud',
  standalone: true,
  templateUrl: './hud.html',
  styleUrls: ['./hud.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HudComponent {
  protected readonly gameStateService = inject(GameStateService);
  readonly pauseClick = output();
}
