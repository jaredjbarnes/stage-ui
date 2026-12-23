import { type IBroadcast, Signal } from "@j13b/state/core";
import type { Schedule } from "../time/schedule";
import { scheduleTimeout } from "../time/schedule_timeout";
import type { Toast } from "./toast";

// How long a toast shows.
export const TOAST_MS = 2200;

// A short status line at the bottom of the screen ("Help text copied"). One at a
// time: a new toast replaces the one that shows. The hide runs on the given
// `Schedule`, so a test runs it when it chooses, with no real wait.
export class ToastPresenter {
  private readonly _toast = new Signal<Toast | null>(null);
  private _cancel: (() => void) | null = null;
  private _seq = 0;

  constructor(private readonly _schedule: Schedule = scheduleTimeout) {}

  get toastBroadcast(): IBroadcast<Toast | null> {
    return this._toast.broadcast;
  }

  show(text: string, bad = false): void {
    const id = ++this._seq;

    this._toast.set({ id, text, bad });
    this._cancel?.();
    this._cancel = this._schedule(() => {
      if (this._toast.get()?.id === id) this._toast.set(null);
    }, TOAST_MS);
  }

  dismiss(): void {
    this._toast.set(null);
  }

  dispose(): void {
    this._cancel?.();
    this._toast.dispose();
  }
}
