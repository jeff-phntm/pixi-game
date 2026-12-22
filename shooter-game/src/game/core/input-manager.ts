export interface JoystickState {
  active: boolean;
  x: number;
  y: number;
}

export class InputManager {
  private joystick: JoystickState = {active: false, x: 0, y: 0};
  private readonly keysHeld = new Set<string>();
  private readonly keysJustPressed = new Set<string>();
  private readonly onKeyDownBound: (e: KeyboardEvent) => void;
  private readonly onKeyUpBound: (e: KeyboardEvent) => void;
  private virtualActionHeld = false;
  private virtualActionJustPressed = false;
  private virtualBombJustPressed = false;
  private virtualPauseJustPressed = false;

  constructor() {
    this.onKeyDownBound = (e: KeyboardEvent) => this.onKeyDown(e);
    this.onKeyUpBound = (e: KeyboardEvent) => this.onKeyUp(e);
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.onKeyDownBound);
      window.addEventListener('keyup', this.onKeyUpBound);
    }
  }

  private onKeyDown(e: KeyboardEvent) {
    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
        'KeyB',
        'ShiftLeft',
        'ShiftRight',
      ].includes(e.code)
    ) {
      e.preventDefault();
    }

    if (!this.keysHeld.has(e.code)) {
      this.keysJustPressed.add(e.code);
    }
    this.keysHeld.add(e.code);
  }

  private onKeyUp(e: KeyboardEvent) {
    this.keysHeld.delete(e.code);
  }

  setJoystick(x: number, y: number, active: boolean) {
    this.joystick = {active, x, y};
  }

  setVirtualButton(name: string, isDown: boolean) {
    if (name === 'fire') {
      if (isDown && !this.virtualActionHeld) {
        this.virtualActionJustPressed = true;
      }
      this.virtualActionHeld = isDown;
    } else if (name === 'bomb') {
      if (isDown) {
        this.virtualBombJustPressed = true;
      }
    } else if (name === 'pause' && isDown) {
      this.virtualPauseJustPressed = true;
    }
  }

  getMovementVector() {
    let dx = 0;
    let dy = 0;

    if (this.keysHeld.has('ArrowLeft') || this.keysHeld.has('KeyA')) dx -= 1;
    if (this.keysHeld.has('ArrowRight') || this.keysHeld.has('KeyD')) dx += 1;
    if (this.keysHeld.has('ArrowUp') || this.keysHeld.has('KeyW')) dy -= 1;
    if (this.keysHeld.has('ArrowDown') || this.keysHeld.has('KeyS')) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const invLen = 1 / Math.SQRT2;
      dx *= invLen;
      dy *= invLen;
    }

    if (this.joystick.active) {
      dx = this.joystick.x;
      dy = this.joystick.y;
    }

    return {x: dx, y: dy};
  }

  isActionHeld() {
    return (
      this.virtualActionHeld ||
      this.keysHeld.has('Space') ||
      this.keysHeld.has('KeyX') ||
      this.keysHeld.has('KeyJ')
    );
  }

  isActionPressed() {
    return (
      this.virtualActionJustPressed ||
      this.keysJustPressed.has('Space') ||
      this.keysJustPressed.has('KeyX') ||
      this.keysJustPressed.has('KeyJ')
    );
  }

  isBombPressed() {
    return (
      this.virtualBombJustPressed ||
      this.keysJustPressed.has('KeyB') ||
      this.keysJustPressed.has('ShiftLeft') ||
      this.keysJustPressed.has('ShiftRight')
    );
  }

  isPausePressed() {
    return (
      this.virtualPauseJustPressed ||
      this.keysJustPressed.has('Escape') ||
      this.keysJustPressed.has('KeyP')
    );
  }

  endFrame() {
    this.keysJustPressed.clear();
    this.virtualActionJustPressed = false;
    this.virtualBombJustPressed = false;
    this.virtualPauseJustPressed = false;
  }

  destroy() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.onKeyDownBound);
      window.removeEventListener('keyup', this.onKeyUpBound);
    }
    this.keysHeld.clear();
    this.keysJustPressed.clear();
  }
}
