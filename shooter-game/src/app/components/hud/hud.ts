import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
} from '@angular/core';

import {GameStateService} from '@app/services/game-state';
import {SoundService} from '@app/services/sound';

@Component({
  selector: 'app-hud',
  standalone: true,
  templateUrl: './hud.html',
  styleUrls: ['./hud.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HudComponent {
  protected readonly gameStateService = inject(GameStateService);
  protected readonly soundService = inject(SoundService);

  readonly pauseClick = output();
}
