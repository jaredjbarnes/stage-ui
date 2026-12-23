import type { RouteCodecPort } from "../nav/route_codec_port";

// The routes of a small app for the tests: Home, a list, and one item of it.
export type DemoRoute = { kind: "home" } | { kind: "list" } | { kind: "item"; id: string };

export const DEMO_ROUTES: RouteCodecPort<DemoRoute> = {
  home: { kind: "home" },
  toAddress: (r) =>
    r.kind === "item"
      ? `#/item/${encodeURIComponent(r.id)}`
      : `#/${r.kind === "home" ? "" : r.kind}`,
  fromAddress: (address) => {
    const [a, b] = address.replace(/^#\/?/, "").split("/");

    if (a === "list") return { kind: "list" };
    if (a === "item" && b != null) return { kind: "item", id: decodeURIComponent(b) };

    return { kind: "home" };
  },
  parent: (r) =>
    r.kind === "item" ? { kind: "list" } : r.kind === "list" ? { kind: "home" } : null,
};
