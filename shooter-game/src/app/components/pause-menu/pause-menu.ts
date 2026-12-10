import {ChangeDetectionStrategy, Component, output} from '@angular/core';

@Component({
  selector: 'app-pause-menu',
  standalone: true,
  templateUrl: './pause-menu.html',
  styleUrls: ['./pause-menu.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PauseMenuComponent {
  readonly quitToMenu = output();
  readonly restart = output();
  readonly resumeFlight = output();
}
