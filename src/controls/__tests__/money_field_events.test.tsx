// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { mount, one, unmountAll } from "../../testing/dom_mount";
import { BareField } from "../bare_field";
import { FieldRow } from "../field_row";
import { TextInput } from "../text_input";

// (stage-ui 0.4.0, D30, Jared: "I don't want start adornments yet") A money TextInput draws no "$".
// The kind stays and gives the decimal keypad. In happy-dom. Nothing waits on time.

afterEach(unmountAll);

const none = () => {};

describe("A money field (stage-ui 0.4.0, D30)", () => {
  it("STAGE-MONEY-03: a money field draws no prefix", () => {
    const container = mount(
      <>
        <div id="row">
          <FieldRow label="Daily limit (USD)">
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} kind="money" value="12.50" onChange={none} />}
          </FieldRow>
        </div>
        <div id="bare">
          <BareField label="Limit" size="sm">
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} kind="money" value="12.50" onChange={none} />}
          </BareField>
        </div>
      </>
    );
    const looks = ["row", "bare"].map((holder) => {
      const scope = one(container, `#${holder}`);
      const input = one<HTMLInputElement>(scope, "input");

      return {
        prefix: scope.querySelector("span.pre") != null,
        type: input.getAttribute("type") ?? "text",
        inputMode: input.getAttribute("inputmode"),
      };
    });

    expect(looks).toEqual([
      { prefix: false, type: "text", inputMode: "decimal" },
      { prefix: false, type: "text", inputMode: "decimal" },
    ]);
  });
});
