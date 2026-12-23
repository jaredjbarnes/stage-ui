import { afterEach, describe, expect, it } from "vitest";
import { DEMO_ROUTES, type DemoRoute } from "../../testing/demo_routes";
import { MemoryHistory } from "../memory_history";
import { NavPresenter } from "../nav_presenter";

const made: NavPresenter<DemoRoute>[] = [];

function make(hash: string): { nav: NavPresenter<DemoRoute>; history: MemoryHistory } {
  const history = new MemoryHistory(hash);
  const nav = new NavPresenter(history, DEMO_ROUTES);

  made.push(nav);

  return { nav, history };
}

const addresses = (nav: NavPresenter<DemoRoute>): string[] =>
  nav.stateBroadcast.get().stack.map((r) => DEMO_ROUTES.toAddress(r));

afterEach(() => {
  for (const n of made.splice(0)) n.dispose();
});

describe("NavPresenter", () => {
  it("UI-NAV-01: a first load of a deep address rebuilds its parents from the codec", () => {
    const { nav } = make("#/item/7");

    expect(addresses(nav)).toEqual(["#/", "#/list", "#/item/7"]);
    expect(nav.stateBroadcast.get().motion).toBe("none");
  });

  it("a push, a back and a forward follow the history, with their motions", () => {
    const { nav, history } = make("#/");
    const motions: string[] = [];
    const sub = nav.stateBroadcast.subscribe((s) => motions.push(s.motion));

    nav.go({ kind: "list" });
    nav.go({ kind: "item", id: "7" });
    history.back();
    history.forward();
    sub.unsubscribe();

    expect(addresses(nav)).toEqual(["#/", "#/list", "#/item/7"]);
    expect(motions).toEqual(["push", "push", "pop", "push"]);
  });

  it("Back from a deep link goes up one level and stays in the app", () => {
    const { nav, history } = make("#/item/7");

    nav.back();

    expect(addresses(nav)).toEqual(["#/", "#/list"]);
    expect(history.currentHash()).toBe("#/list");
    expect(history.length).toBe(1);
  });

  it("replaceTop swaps the top panel with no new history entry", () => {
    const { nav, history } = make("#/list");

    nav.replaceTop({ kind: "item", id: "new" });

    expect(addresses(nav)).toEqual(["#/", "#/item/new"]);
    expect(nav.stateBroadcast.get().motion).toBe("replace");
    expect(history.length).toBe(1);
  });

  it("UI-NAV-03: openAt shows a route over its parents in one history entry", () => {
    const { nav, history } = make("#/");
    const stacks: string[][] = [addresses(nav)];

    nav.openAt({ kind: "item", id: "7" });
    stacks.push(addresses(nav));

    const entries = history.length;

    nav.back();
    stacks.push(addresses(nav));

    expect(stacks).toEqual([["#/"], ["#/", "#/list", "#/item/7"], ["#/", "#/list"]]);
    expect(entries).toBe(2);
  });

  it("openAt over the parents of the route is a push, so Back is the browser's back", () => {
    const { nav, history } = make("#/list");

    nav.openAt({ kind: "item", id: "7" });
    nav.back();

    expect(addresses(nav)).toEqual(["#/", "#/list"]);
    expect(history.currentHash()).toBe("#/list");
  });

  it("openAt does nothing when the route is on top", () => {
    const { nav, history } = make("#/item/7");

    nav.openAt({ kind: "item", id: "7" });

    expect(history.length).toBe(1);
  });
});
