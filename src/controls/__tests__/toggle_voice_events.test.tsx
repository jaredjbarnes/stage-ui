// @vitest-environment happy-dom
import type { ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { mount, one, unmountAll } from "../../testing/dom_mount";
import type { SaveState } from "../save_state";
import { Switch } from "../switch";
import { Tick } from "../tick";

// (stage-ui 0.4.0, review part c, BUG-C01 and BUG-C02, D23) The voice of a Switch and a Tick row: a
// failed save is said once and is in the description; the name is the label words only. In
// happy-dom. Nothing waits on time.

afterEach(unmountAll);

const none = () => {};
const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: none };

const inOverlay = (element: ReactElement) => mount(<OverlayContext.Provider value={new OverlayStack()}>{element}</OverlayContext.Provider>);

// The input of a Switch or Tick row.
const inputOf = (container: HTMLElement) => one<HTMLInputElement>(container, "input");

describe("The voice of Switch and Tick (stage-ui 0.4.0, D23)", () => {
  it("STAGE-SAVE-23: a failed Switch or Tick is said once", () => {
    const rows = [
      inOverlay(<Switch label="Alerts" on={false} onToggle={none} save={failed} />),
      inOverlay(<Tick label="Mute" checked={false} onToggle={none} save={failed} />),
    ];
    const looks = rows.map((row) => {
      const voices = [...row.querySelectorAll("[aria-live]")].filter(
        (element) => element.textContent?.trim() === "Not saved: Offline"
      );
      const describedBy = (inputOf(row).getAttribute("aria-describedby") ?? "").split(/\s+/);

      return { voices: voices.length, described: voices.length === 1 && describedBy.includes(voices[0]?.id ?? "") };
    });

    expect(looks).toEqual([
      { voices: 1, described: true },
      { voices: 1, described: true },
    ]);
  });

  it("STAGE-SAVE-24: the toggle name is the label words only", () => {
    const rows = [
      inOverlay(<Switch label="Alerts" on={false} onToggle={none} save={{ kind: "saved" }} />),
      inOverlay(<Switch label="Alerts" on={false} onToggle={none} save={failed} />),
      inOverlay(<Tick label="Mute" checked={false} onToggle={none} unsaved />),
    ];
    const names = rows.map((row) => {
      const labelledBy = inputOf(row).getAttribute("aria-labelledby");

      return labelledBy == null ? null : (document.getElementById(labelledBy)?.textContent ?? null);
    });

    expect(names).toEqual(["Alerts", "Alerts", "Mute"]);
  });
});
