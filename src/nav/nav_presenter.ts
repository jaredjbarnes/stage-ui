import { type IBroadcast, Signal } from "@j13b/state/core";
import type { HistoryPort, NavEntryState } from "./history_port";
import { motionBetween } from "./motion_between";
import type { NavMotion } from "./nav_motion";
import type { NavState } from "./nav_state";
import type { RouteCodecPort } from "./route_codec_port";
import { stackFor } from "./stack_for";

// The panel stack, kept in step with the browser history.
//
// Each stack change is one history entry that stores the WHOLE stack. So the
// browser's own back and forward buttons restore exact stacks, and the motion
// comes from a compare of the stack before and after, never from a guess about
// which button the person pressed. A first load of a deep address rebuilds the
// parents of its route (`RouteCodecPort.parent`), so Back from it goes up one
// level and not out of the app.
export class NavPresenter<R> {
  private readonly _state: Signal<NavState<R>>;
  private readonly _unlisten: () => void;
  // The depth of the deepest entry ahead of (or at) this one. A push cuts the
  // history there, as the browser does; a back leaves it where it was.
  private _reach: number;
  // The depth of the entry shown last (a typed address lands one past it).
  private _lastDepth = 0;

  constructor(
    private readonly _history: HistoryPort,
    private readonly _codec: RouteCodecPort<R>
  ) {
    const restored = this._readStack();

    // Stamp the first entry with the stack, so Back from a later push lands on
    // a known stack.
    if (this._history.currentState() == null) {
      this._history.replace(this._entry(restored, 0), this._address(this._top(restored)));
    }

    const depth = this._depth();

    this._reach = Math.max(depth, this._history.readReach() ?? depth);
    this._history.writeReach(this._reach);
    this._state = new Signal<NavState<R>>({
      stack: restored,
      motion: "none",
      canForward: depth < this._reach,
    });

    this._lastDepth = depth;
    this._unlisten = this._history.onPop(() => {
      this._onPop();
      this._lastDepth = this._depth();
    });
  }

  get stateBroadcast(): IBroadcast<NavState<R>> {
    return this._state.broadcast;
  }

  get top(): R {
    return this._top(this._state.get().stack);
  }

  // Open a panel on top of the current one.
  go(route: R): void {
    const stack = this._state.get().stack;

    if (this._address(route) === this._address(this._top(stack))) return;

    this._commit([...stack, route], "push");
  }

  // Show a route over its own parents (`RouteCodecPort.parent`), in one new
  // history entry: a link from one place of the app to a deep place of another.
  // The entry counts as pushed (so Back is the browser's back) only when the
  // old stack is exactly the parents of the route. Nothing happens when the
  // route is already on top.
  openAt(route: R): void {
    const stack = this._state.get().stack;

    if (this._address(route) === this._address(this._top(stack))) return;

    const next = stackFor(this._codec, route);
    const pushed = sameKeys(this._keys(stack), this._keys(next.slice(0, -1)));

    this._commit(next, motionBetween(this._keys(stack), this._keys(next)), false, pushed);
  }

  // Back one level. When this entry was pushed by the open of a panel, that is
  // the browser's own back, so the history and the stack never disagree. On a
  // deep link or a typed address the entry behind shows something else, so the
  // parent stack replaces this entry.
  back(): void {
    const stack = this._state.get().stack;

    if (stack.length < 2) return;

    if (this._history.currentState()?.pushed === true) {
      this._history.back();

      return;
    }

    this._commit(stack.slice(0, -1), "pop", true);
  }

  // Forward one level, to the entry that the person came back from.
  forward(): void {
    if (this._state.get().canForward) this._history.forward();
  }

  // Straight back to Home. A new history entry, so the browser's back button
  // returns to where the person was.
  home(): void {
    const stack = this._state.get().stack;

    if (stack.length < 2) return;

    this._commit([this._codec.home], "pop");
  }

  // Swap the top panel for another with no new history entry, such as a new
  // chat that just got its id.
  replaceTop(route: R): void {
    const stack = this._state.get().stack;

    this._commit([...stack.slice(0, -1), route], "replace", true);
  }

  private _commit(stack: R[], motion: NavMotion, replace = false, pushed = true): void {
    const depth = this._depth();
    const hash = this._address(this._top(stack));

    if (replace) {
      this._history.replace(
        this._entry(stack, depth, this._history.currentState()?.pushed === true),
        hash
      );
    } else {
      this._history.push(this._entry(stack, depth + 1, pushed), hash);
      this._setReach(depth + 1);
    }

    this._lastDepth = this._depth();
    this._state.set({ stack, motion, canForward: this._lastDepth < this._reach });
  }

  private _onPop(): void {
    const next = this._readStack();
    const prev = this._state.get().stack;

    if (this._history.currentState() == null) {
      // A typed or pasted address: a new entry, which cuts off what lay ahead.
      // Stamp it so Back and Forward know where it sits.
      const depth = this._lastDepth + 1;

      this._history.replace(this._entry(next, depth), this._history.currentHash());
      this._setReach(depth);
    } else {
      this._setReach(Math.max(this._reach, this._depth()));
    }

    const canForward = this._depth() < this._reach;
    const prevKeys = this._keys(prev);
    const nextKeys = this._keys(next);

    if (sameKeys(prevKeys, nextKeys)) {
      if (canForward !== this._state.get().canForward) {
        this._state.set({ ...this._state.get(), motion: "none", canForward });
      }

      return;
    }

    this._state.set({ stack: next, motion: motionBetween(prevKeys, nextKeys), canForward });
  }

  // The depth of the entry that the browser shows.
  private _depth(): number {
    return this._history.currentState()?.depth ?? 0;
  }

  private _setReach(depth: number): void {
    this._reach = depth;
    this._history.writeReach(depth);
  }

  // The stack that the current entry describes: its own stack if it has one,
  // else rebuilt from its address (a typed or bookmarked address).
  private _readStack(): R[] {
    const state = this._history.currentState();

    if (state != null && state.stack.length > 0) {
      return state.stack.map((h) => this._codec.fromAddress(h));
    }

    return stackFor(this._codec, this._codec.fromAddress(this._history.currentHash()));
  }

  private _entry(stack: readonly R[], depth: number, pushed = false): NavEntryState {
    return { stack: this._keys(stack), depth, pushed };
  }

  private _address(route: R): string {
    return this._codec.toAddress(route);
  }

  private _keys(stack: readonly R[]): string[] {
    return stack.map((r) => this._codec.toAddress(r));
  }

  private _top(stack: readonly R[]): R {
    return stack[stack.length - 1] ?? this._codec.home;
  }

  dispose(): void {
    this._unlisten();
    this._state.dispose();
  }
}

function sameKeys(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((k, i) => k === b[i]);
}
