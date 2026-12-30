// (design system 0.3.0, STAGE-FOCUS) A fake Element.animate for the PanelStack tests. Each call
// records the element and gives an animation whose `finished` promise the test releases. No time is
// used: a motion ends only when the test says so.
//
//   const animations = new HeldAnimations();
//   animations.install();      // in the test, before the motion
//   animations.releaseOn(el);  // ends each held motion of one element
//   animations.uninstall();    // in afterEach
// A cancel of a held motion rejects its `finished` with an AbortError, as a browser does.

interface HeldAnimation {
  element: Element;
  release: () => void;
  released: boolean;
}

type Animate = typeof Element.prototype.animate;

export class HeldAnimations {
  private readonly _held: HeldAnimation[] = [];
  private _original: Animate | null = null;

  install(): void {
    if (this._original != null) throw new Error("HeldAnimations: already installed");
    this._original = Element.prototype.animate;
    const held = this._held;

    Element.prototype.animate = function animate(this: Element): Animation {
      let release = (): void => {};
      let abort = (): void => {};
      const finished = new Promise<void>((resolve, reject) => {
        release = resolve;
        abort = () => reject(new DOMException("The animation was cancelled.", "AbortError"));
      });
      const one: HeldAnimation = { element: this, release, released: false };

      held.push(one);

      // (review-toastmotion F2) cancel rejects `finished` with an AbortError, as a browser does. A
      // motion that ended (released or cancelled) does not change again.
      const cancel = (): void => {
        if (one.released) return;
        one.released = true;
        abort();
      };

      return { finished, cancel } as unknown as Animation;
    } as Animate;
  }

  uninstall(): void {
    if (this._original == null) return;
    Element.prototype.animate = this._original;
    this._original = null;
    this._held.splice(0);
  }

  // The elements of the motions that still wait, in call order.
  get waiting(): readonly Element[] {
    return this._held.filter((one) => !one.released).map((one) => one.element);
  }

  // Ends each held motion of `element`. It gives the number of motions that it ended.
  releaseOn(element: Element): number {
    const mine = this._held.filter((one) => !one.released && one.element === element);

    for (const one of mine) {
      one.released = true;
      one.release();
    }

    return mine.length;
  }
}
