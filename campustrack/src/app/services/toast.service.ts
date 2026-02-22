import { Injectable, signal } from '@angular/core';

export interface Toast {
  icon: string;
  message: string;
  color: string;
  visible: boolean;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  toast = signal<Toast>({ icon: '', message: '', color: '', visible: false });

  private timer: any;

  show(icon: string, message: string, color: string = 'var(--resolved)'): void {
    clearTimeout(this.timer);
    this.toast.set({ icon, message, color, visible: true });
    this.timer = setTimeout(() => {
      this.toast.update(t => ({ ...t, visible: false }));
    }, 3000);
  }
}
