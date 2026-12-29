// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { mount, one, unmountAll } from "../../testing/dom_mount";
import { BareField } from "../bare_field";
import { FieldRow } from "../field_row";
import { SaveMark } from "../save_mark";
import type { SaveState } from "../save_state";
import { SelectInput } from "../select_input";
import { TextInput } from "../text_input";
import { Tick } from "../tick";

// (stage-ui 0.4.0, rev 7, SAVE) The SaveMark of each state, and its place in a row and a bare frame,
// drawn in happy-dom. Nothing waits on time.

afterEach(unmountAll);

const none = () => {};
const CHECK_PATH = "M5 12l5 5 9-10";
const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: none };

// The mark of a SaveMark: its classes, the live words, and what it holds.
function markOf(save: SaveState) {
  const container = mount(<SaveMark save={save} />);
  const mark = one(container, "span.smark");
  const live = mark.querySelector('[aria-live="polite"]');
  const retry = mark.querySelector("button");

  return {
    classes: [...mark.classList],
    live: live?.textContent ?? null,
    spin: mark.querySelector("span.spin") != null,
    check: mark.querySelector("svg path")?.getAttribute("d") === CHECK_PATH,
    retry: retry == null ? null : { label: retry.getAttribute("aria-label"), text: retry.textContent?.trim() },
    shown: [...mark.children].filter((child) => child !== live).length,
  };
}

describe("SaveMark (stage-ui 0.4.0)", () => {
  it("STAGE-SAVE-01: the mark of each state", () => {
    const idle = markOf({ kind: "idle" });
    const saving = markOf({ kind: "saving" });
    const saved = markOf({ kind: "saved" });
    const bad = markOf(failed);

    expect(idle).toMatchObject({ classes: ["smark"], live: "", shown: 0 });
    expect(saving).toMatchObject({ classes: ["smark", "busy"], live: "Saving", spin: true });
    expect(saved).toMatchObject({ classes: ["smark", "done"], live: "Saved", check: true });
    expect(bad).toMatchObject({
      classes: ["smark", "bad"],
      live: "Not saved: Offline",
      retry: { label: "Not saved: Offline. Retry", text: "Retry" },
    });
  });

  it("STAGE-SAVE-02: a row and a bare frame put the mark last", () => {
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <div id="name">
          <FieldRow label="Name" save={{ kind: "saving" }}>
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
          </FieldRow>
        </div>
        <div id="model">
          <BareField label="Model" size="sm" save={{ kind: "saved" }}>
            {(id, describedBy) => (
              <SelectInput
                id={id}
                describedBy={describedBy}
                value="a"
                options={[
                  { key: "a", label: "A" },
                  { key: "b", label: "B" },
                ]}
                onChange={none}
              />
            )}
          </BareField>
        </div>
        <div id="tick">
          <Tick label="Mute" checked={false} onToggle={none} save={failed} />
        </div>
        <div id="plain">
          <FieldRow label="Plain">
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="" onChange={none} />}
          </FieldRow>
        </div>
      </OverlayContext.Provider>
    );
    const lastOf = (holder: string) => {
      const root = one(container, `#${holder}`).firstElementChild;
      const last = root?.lastElementChild;

      return last == null ? null : `${last.tagName.toLowerCase()}.${[...last.classList].join(".")}`;
    };

    expect(lastOf("name")).toBe("span.smark.busy");
    expect(lastOf("model")).toBe("span.smark.done");
    expect(lastOf("tick")).toBe("span.smark.bad");
    expect(one(container, "#plain").querySelector("span.smark")).toBeNull();
  });
});
