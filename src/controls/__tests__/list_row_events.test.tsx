// @vitest-environment happy-dom
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it } from "vitest";
import { click, mount, one, unmountAll } from "../../testing/dom_mount";
import { Button } from "../button";
import { ListRow } from "../list_row";

// (0.5.3, LIST-HIT) A click anywhere on a ListRow that is not on a control opens the row. In
// happy-dom: each click goes in inside act, and each handler records into one array. Nothing waits
// on time. happy-dom has no layout, so the test clicks the elements that the strip above and below
// the trailing buttons hit in a browser: div.litem and div.trail. LIST-HIT-04 (the CSS half) is in
// control_css.test.ts.

afterEach(unmountAll);

describe("ListRow hit area (0.5.3)", () => {
  it("LIST-HIT-01: a click on the row outside each control opens the row", () => {
    const seen: string[] = [];
    const container = mount(
      <ListRow
        title="ada"
        detail="Writes the code"
        trailing={
          <>
            <span className="badge-sample">2</span>
            <Button label="Retire" kind="danger" size="sm" onClick={() => seen.push("retire")} />
          </>
        }
        onOpen={() => seen.push("open")}
      />
    );

    click(one(container, "div.litem"));
    click(one(container, "div.trail"));
    click(one(container, ".badge-sample"));

    expect(seen).toEqual(["open", "open", "open"]);
  });

  it("LIST-HIT-02: a control in the row does only its own action", () => {
    const seen: string[] = [];
    const container = mount(
      <ListRow
        title="ada"
        trailing={
          <>
            <Button label="Retire" kind="danger" size="sm" onClick={() => seen.push("retire")} />
            <input type="checkbox" aria-label="Pick" onChange={() => seen.push("pick")} />
            <a href="#ada" onClick={(e) => { e.preventDefault(); seen.push("link"); }}>
              Log
            </a>
          </>
        }
        onOpen={() => seen.push("open")}
      />
    );
    const retire = Array.from(container.querySelectorAll<HTMLButtonElement>("button")).find((button) =>
      button.textContent?.includes("Retire")
    );

    if (retire == null) throw new Error("no trailing button");
    click(retire);
    click(one(container, 'input[type="checkbox"]'));
    click(one(container, "a"));
    // The row button opens the row one time, not two times.
    click(one(container, "button.lrow"));

    expect(seen).toEqual(["retire", "pick", "link", "open"]);
  });

  it("LIST-HIT-03: a disabled row and a click from a portal do not open the row", () => {
    const seen: string[] = [];
    const layer = document.createElement("div");

    document.body.append(layer);
    const container = mount(
      <>
        <div id="off">
          <ListRow title="off" trailing={<span>2</span>} disabled onOpen={() => seen.push("off")} />
        </div>
        <div id="on">
          <ListRow
            title="on"
            trailing={createPortal(<span className="pop-free">menu</span>, layer)}
            onOpen={() => seen.push("on")}
          />
        </div>
      </>
    );

    click(one(container, "#off div.litem"));
    click(one(container, "#off div.trail"));
    click(one(layer, ".pop-free"));
    // A later point: a press on the row button of the open row records.
    click(one(container, "#on button.lrow"));
    layer.remove();

    expect(seen).toEqual(["on"]);
  });

});
