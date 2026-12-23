import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BrowserHistory } from "../browser_history";

// A small stand-in for the browser globals that BrowserHistory reads.
class FakeWindowHistory {
  state: unknown = null;

  pushState(state: unknown): void {
    this.state = state;
  }

  replaceState(state: unknown): void {
    this.state = state;
  }
}

const g = globalThis as Record<string, unknown>;
let saved: Record<string, unknown>;

beforeEach(() => {
  saved = { history: g.history, location: g.location, sessionStorage: g.sessionStorage };
  const store = new Map<string, string>();

  g.history = new FakeWindowHistory();
  g.location = { hash: "#/list" };
  g.sessionStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  };
});

afterEach(() => {
  Object.assign(g, saved);
});

describe("BrowserHistory", () => {
  it("UI-NAV-02: an entry of another app is not read as a stack", () => {
    const squad = new BrowserHistory("squad");
    const hive = new BrowserHistory("hive");

    squad.replace({ stack: ["#/", "#/list"], depth: 0 }, "#/list");

    expect(squad.currentState()).toEqual({ stack: ["#/", "#/list"], depth: 0 });
    expect(hive.currentState()).toBeNull();
  });

  it("each app keeps its own reach", () => {
    const squad = new BrowserHistory("squad");
    const hive = new BrowserHistory("hive");

    squad.writeReach(3);

    expect(squad.readReach()).toBe(3);
    expect(hive.readReach()).toBeNull();
  });
});
