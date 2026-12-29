// @vitest-environment happy-dom
import { type DependencyList, StrictMode, useEffect } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { useOwnedPresenter } from "../use_owned_presenter";

// (stage-ui 0.4.0, D33) useOwnedPresenter: a presenter that a view makes stays alive under
// StrictMode, and each instance is disposed exactly once. A fake presenter records each instance
// made, each start() and each dispose. In happy-dom. Nothing waits on time.
// STAGE-OWN-01 is retired (D33b, C-UI040-09: its count missed the copies that React drops in the
// StrictMode double render; such a copy is never claimed and never disposed). STAGE-OWN-04 replaces it.

afterEach(unmountRedrawable);

class FakePresenter {
  starts = 0;
  disposes = 0;

  constructor(readonly id: number) {}

  // The command. A command after dispose does not throw (use_owned_presenter.ts, C-UI040-09).
  start(): void {
    this.starts += 1;
  }

  dispose(): void {
    this.disposes += 1;
  }
}

// What the probe saw: each instance made, and the instance of the last render.
interface Seen {
  made: FakePresenter[];
  inUse: FakePresenter | null;
}

function Probe({ seen, deps }: { seen: Seen; deps?: DependencyList }) {
  const presenter = useOwnedPresenter(() => {
    const made = new FakePresenter(seen.made.length + 1);

    seen.made.push(made);

    return made;
  }, deps);

  seen.inUse = presenter;

  return <span data-presenter={presenter.id} />;
}

// The probe of OWN-04: it gives the presenter the command start() in an effect, as a view does.
function StartingProbe({ seen }: { seen: Seen }) {
  const presenter = useOwnedPresenter(() => {
    const made = new FakePresenter(seen.made.length + 1);

    seen.made.push(made);

    return made;
  });

  seen.inUse = presenter;
  useEffect(() => {
    presenter.start();
  }, [presenter]);

  return <span data-presenter={presenter.id} />;
}

describe("useOwnedPresenter (stage-ui 0.4.0, D33)", () => {
  it("STAGE-OWN-04: every presenter made under StrictMode is disposed once or never started", () => {
    const seen: Seen = { made: [], inUse: null };
    let thrown: unknown = null;

    try {
      mountRedrawable(
        <StrictMode>
          <StartingProbe seen={seen} />
        </StrictMode>
      );
    } catch (error) {
      thrown = error;
    }
    const inUse = seen.inUse;
    const afterMount = inUse?.disposes;

    try {
      unmountRedrawable();
    } catch (error) {
      thrown = thrown ?? error;
    }
    const started = seen.made.filter((made) => made.starts > 0);
    const dropped = seen.made.filter((made) => made.starts === 0);

    expect(thrown).toBeNull();
    expect(inUse).not.toBeNull();
    expect(inUse?.starts).toBeGreaterThan(0);
    expect(afterMount).toBe(0);
    expect(started.map((made) => made.disposes)).toEqual(started.map(() => 1));
    expect(dropped.map((made) => made.disposes)).toEqual(dropped.map(() => 0));
  });

  it("STAGE-OWN-02: a change of deps gives a new presenter", () => {
    const seen: Seen = { made: [], inUse: null };
    const { redraw } = mountRedrawable(<Probe seen={seen} deps={[1]} />);
    const first = seen.inUse;

    redraw(<Probe seen={seen} deps={[1]} />);
    const second = seen.inUse;

    redraw(<Probe seen={seen} deps={[2]} />);
    const third = seen.inUse;
    const oldDisposes = first?.disposes;

    unmountRedrawable();

    expect(first).not.toBeNull();
    expect(second).toBe(first);
    expect(third).not.toBe(first);
    expect(oldDisposes).toBe(1);
    expect(seen.made.map((made) => made.disposes)).toEqual(seen.made.map(() => 1));
  });
});
