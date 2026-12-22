import type {ElementRef} from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';

import {GameStateService} from '@app/services/game-state';

@Component({
  selector: 'app-virtual-controls',
  standalone: true,
  templateUrl: './virtual-controls.html',
  styleUrls: ['./virtual-controls.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VirtualControlsComponent {
  private readonly maxRadius = 45;
  protected readonly gameStateService = inject(GameStateService);

  readonly buttonAction = output<{isDown: boolean; name: string}>();
  readonly joystickBaseRef =
    viewChild<ElementRef<HTMLDivElement>>('joystickBase');

  readonly joystickMove = output<{active: boolean; x: number; y: number}>();
  readonly knobX = signal(0);
  readonly knobY = signal(0);
  readonly knobTransform = computed(
    () => `translate3d(${this.knobX()}px, ${this.knobY()}px, 0)`,
  );

  private pointerId: number | null = null;

  private updatePosition(clientX: number, clientY: number) {
    const baseEl = this.joystickBaseRef()?.nativeElement;
    if (!baseEl) return;

    const rect = baseEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    let kx = dx;
    let ky = dy;
    if (dist > this.maxRadius) {
      kx = (dx / dist) * this.maxRadius;
      ky = (dy / dist) * this.maxRadius;
    }

    this.knobX.set(kx);
    this.knobY.set(ky);

    this.joystickMove.emit({
      active: true,
      x: kx / this.maxRadius,
      y: ky / this.maxRadius,
    });
  }

  onPointerDown(event: PointerEvent) {
    if (this.pointerId !== null) return;
    this.pointerId = event.pointerId;
    const baseEl = this.joystickBaseRef()?.nativeElement;
    baseEl?.setPointerCapture(event.pointerId);
    this.updatePosition(event.clientX, event.clientY);
  }

  onPointerMove(event: PointerEvent) {
    if (this.pointerId !== event.pointerId) return;
    this.updatePosition(event.clientX, event.clientY);
  }

  onPointerUp(event: PointerEvent) {
    if (this.pointerId !== event.pointerId) return;
    this.pointerId = null;
    this.knobX.set(0);
    this.knobY.set(0);
    this.joystickMove.emit({active: false, x: 0, y: 0});
  }

  triggerButton(name: string, isDown: boolean) {
    this.buttonAction.emit({isDown, name});
  }
}
