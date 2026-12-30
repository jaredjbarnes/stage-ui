import { type IBroadcast, type ISubscription, Signal, derive } from "@j13b/state/core";
import type { HistoryPort } from "../nav/history_port";
import { NavPresenter } from "../nav/nav_presenter";
import type { NavState } from "../nav/nav_state";
import type { RouteCodecPort } from "../nav/route_codec_port";
import type { Schedule } from "../time/schedule";
import { scheduleTimeout } from "../time/schedule_timeout";
import { drawnEntries } from "./drawn_entries";
import { HeaderAwayPresenter } from "./header_away_presenter";
import type { PanelEntry } from "./panel_entry";
import type { PanelFactory } from "./panel_factory";
import type { PanelPresenter } from "./panel_presenter";
import type { StackHeader } from "./stack_header";
import type { StackTransition } from "./stack_transition";
import { StuckHeadPresenter } from "./stuck_head_presenter";
import { ToastPresenter } from "./toast_presenter";

// What a stack needs: the history, the routes of the app, the panel factory,
// and the schedule of the toast (a real timer when not given).
export interface StackPresenterConfig<R> {
  history: HistoryPort;
  codec: RouteCodecPort<R>;
  createPanel: PanelFactory<R>;
  schedule?: Schedule;
}

// The root of a Stage UI app. It owns the navigation, the toast line, the place
// of the header, and one panel presenter for each panel in the stack. Panels
// report up through the options that it gives them; it commands them down
// (`handleShown`, `handleHome`, `dispose`).
export class StackPresenter<R> {
  private readonly _nav: NavPresenter<R>;
  private readonly _codec: RouteCodecPort<R>;
  private readonly _createPanel: PanelFactory<R>;
  private readonly _toast: ToastPresenter;
  private readonly _headerAway = new HeaderAwayPresenter();
  private readonly _entries = new Signal<PanelEntry<R>[]>([]);
  // Set with `_entries`, not derived: the stage must draw a panel in the same
  // render that starts its motion.
  private readonly _drawn = new Signal<PanelEntry<R>[]>([]);
  // Where each panel was scrolled when its DOM left the page, by panel key.
  private readonly _scroll = new Map<string, number>();
  // The stuck rule of each entry, by key (stuckHeadOf). Made with the entry, disposed with its
  // presenter.
  private readonly _stuckHeads = new Map<string, StuckHeadPresenter>();
  private readonly _transition = new Signal<StackTransition | null>(null);
  private readonly _header: Signal<StackHeader>;
  // For a Home panel that has no start of its own: always at its start.
  private readonly _alwaysAtStart = new Signal(true);
  // Held, not only made: a subscription with no strong reference is collected
  // and stops.
  private readonly _navSub: ISubscription<NavState<R>>;
  private _transitionSeq = 0;
  private _entrySeq = 0;

  constructor(config: StackPresenterConfig<R>) {
    this._codec = config.codec;
    this._createPanel = config.createPanel;
    this._toast = new ToastPresenter(config.schedule ?? scheduleTimeout);
    this._nav = new NavPresenter(config.history, config.codec);
    this._header = derive(this._nav.stateBroadcast, (s) => ({
      atHome: s.stack.length < 2,
      canForward: s.canForward,
    }));

    const initial = this._nav.stateBroadcast.get();

    this._setEntries(initial.stack.map((r, i) => this._newEntry(r, i)));
    this._topPresenter()?.handleShown?.();
    this._navSub = this._nav.stateBroadcast.subscribe((s) => this._reconcile(s));
  }

  get nav(): NavPresenter<R> {
    return this._nav;
  }

  get toast(): ToastPresenter {
    return this._toast;
  }

  get headerBroadcast(): IBroadcast<StackHeader> {
    return this._header.broadcast;
  }

  // The main header has scrolled away, to give the panel the whole height.
  get headerAwayBroadcast(): IBroadcast<boolean> {
    return this._headerAway.away;
  }

  get entriesBroadcast(): IBroadcast<PanelEntry<R>[]> {
    return this._entries.broadcast;
  }

  // The panels in the page: the top of the stack and any on their way out.
  get drawnBroadcast(): IBroadcast<PanelEntry<R>[]> {
    return this._drawn.broadcast;
  }

  get transitionBroadcast(): IBroadcast<StackTransition | null> {
    return this._transition.broadcast;
  }

  // Whether Home (the bottom panel, kept for the whole session) shows where it
  // starts. On Home, the Home button is on only when it does not.
  get homeAtStartBroadcast(): IBroadcast<boolean> {
    return this._entries.get()[0]?.presenter.atStart ?? this._alwaysAtStart.broadcast;
  }

  // The key of the panel on top (never one on its way out).
  get topKey(): string {
    return (
      this._entries
        .get()
        .filter((e) => !e.leaving)
        .at(-1)?.key ?? ""
    );
  }

  // The page is about to change its own layout (a setting shows or hides
  // lines): the header stays where it is until the reader scrolls.
  // (review-headerfix, F2/F3) It also disarms the stuck rule of the top panel:
  // stuckHeadOf(topKey).handlePageMove() (S-7).
  handleLayoutShift(): void {
    this._headerAway.handleHold();
    this._stuckHeads.get(this.topKey)?.handlePageMove();
  }

  // The reader started to scroll the top panel.
  handleScrollIntent(): void {
    this._headerAway.handleIntent();
  }

  // The panel on top scrolled.
  handlePanelScroll(top: number): void {
    this._headerAway.handleScroll(top);
  }

  handleBack(): void {
    this._nav.back();
  }

  handleForward(): void {
    this._nav.forward();
  }

  // Back to Home, from any depth or from Home itself. Home also goes back to
  // where it starts, not to the tab it showed last.
  handleHome(): void {
    this._nav.home();
    this._entries
      .get()
      .find((e) => !e.leaving)
      ?.presenter.handleHome?.();
  }

  handleOpen(route: R): void {
    this._nav.go(route);
  }

  // Show a route over its own parents, in one history entry.
  handleOpenAt(route: R): void {
    this._nav.openAt(route);
  }

  // The exit motion of a panel has ended: drop it and dispose its presenter.
  handleExitDone(key: string): void {
    const gone = this._entries.get().find((e) => e.key === key && e.leaving);

    if (gone == null) return;

    this._disposeEntry(gone);
    this._scroll.delete(key);
    this._setEntries(this._entries.get().filter((e) => e !== gone));
  }

  // The DOM of a panel leaves the page (it went too deep in the stack): keep
  // where it was scrolled, to set again when it is drawn again.
  saveScroll(key: string, top: number): void {
    this._scroll.set(key, top);
  }

  savedScroll(key: string): number {
    return this._scroll.get(key) ?? 0;
  }

  // (0.5.1, BUG-HEADER-SHAKE review, D34) The stuck rule of the panel with this key. The stack owns
  // one StuckHeadPresenter for each entry, as it owns the scroll memory of each entry: it makes it
  // with the entry and disposes it with the entry presenter (a gone exit, a replace, dispose).
  // PanelStack gets it with this method and gives it the scroll and the intents of the element; it
  // never makes or disposes one. A remount of the same entry keeps it. A new entry (a new key) gets
  // a new one, so S-5 needs no reset command.
  stuckHeadOf(key: string): StuckHeadPresenter {
    const stuckHead = this._stuckHeads.get(key);

    if (stuckHead == null) {
      throw new Error(`StackPresenter.stuckHeadOf: no entry with key "${key}" is drawn`);
    }

    return stuckHead;
  }

  // The end of an entry: its presenter and its stuck rule.
  private _disposeEntry(entry: PanelEntry<R>): void {
    entry.presenter.dispose();
    this._stuckHeads.get(entry.key)?.dispose();
    this._stuckHeads.delete(entry.key);
  }

  private _slot(route: R, index: number): string {
    return `${index}:${this._codec.toAddress(route)}`;
  }

  private _setEntries(entries: PanelEntry<R>[]): void {
    this._entries.set(entries);
    this._drawn.set(drawnEntries(entries));
  }

  private _newEntry(route: R, index: number): PanelEntry<R> {
    const key = `${++this._entrySeq}`;

    this._stuckHeads.set(key, new StuckHeadPresenter());

    return {
      key,
      slot: this._slot(route, index),
      route,
      presenter: this._make(route, key),
      leaving: false,
    };
  }

  // A panel moves the stack only while it is on top. A panel below it (or one
  // that is leaving) can finish slow work late, such as a save; its open, its
  // replace and its back then do nothing, so it cannot close a different panel.
  private _make(route: R, key: string): PanelPresenter {
    const onTop = (): boolean => {
      const live = this._entries.get().filter((e) => !e.leaving);

      return live[live.length - 1]?.key === key;
    };

    return this._createPanel(route, {
      onOpen: (r) => {
        if (onTop()) this._nav.go(r);
      },
      onReplace: (r) => {
        if (onTop()) this._nav.replaceTop(r);
      },
      onBack: () => {
        if (onTop()) this._nav.back();
      },
      onToast: (text, bad) => this._toast.show(text, bad),
    });
  }

  private _topPresenter(): PanelPresenter | null {
    const live = this._entries.get().filter((e) => !e.leaving);

    return live[live.length - 1]?.presenter ?? null;
  }

  // Bring the drawn panels in line with the new stack. A panel still in its
  // place keeps its entry (and so its state); a new one gets a new entry. Of the
  // panels that left, only the old top stays drawn, marked leaving, for its exit
  // motion. The others are disposed at once: they were covered, and nothing
  // would end a motion for them. A panel still on its way out from an earlier
  // change goes too, because the new motion replaces its motion.
  private _reconcile(state: NavState<R>): void {
    const prev = this._entries.get();
    const live = prev.filter((e) => !e.leaving);
    const prevTop = live.at(-1) ?? null;
    const bySlot = new Map(live.map((e) => [e.slot, e]));
    const next: PanelEntry<R>[] = state.stack.map(
      (r, i) => bySlot.get(this._slot(r, i)) ?? this._newEntry(r, i)
    );
    const kept = new Set(next);
    const leaving: PanelEntry<R>[] = [];

    for (const e of prev) {
      if (kept.has(e)) continue;

      this._scroll.delete(e.key);

      if (e === prevTop) leaving.push({ ...e, leaving: true });
      else this._disposeEntry(e);
    }

    this._setEntries([...next, ...leaving]);
    const top = next[next.length - 1];

    if (top.key !== prevTop?.key) {
      this._transition.set({
        id: ++this._transitionSeq,
        motion: state.motion,
        fromKey: prevTop?.key ?? null,
        toKey: top.key,
      });
      top.presenter.handleShown?.();
      this._headerAway.handleReset();
    }
  }

  dispose(): void {
    this._navSub.unsubscribe();

    for (const e of this._entries.get()) this._disposeEntry(e);

    this._entries.dispose();
    this._drawn.dispose();
    this._transition.dispose();
    this._header.dispose();
    this._alwaysAtStart.dispose();
    this._toast.dispose();
    this._headerAway.dispose();
    this._nav.dispose();
  }
}
