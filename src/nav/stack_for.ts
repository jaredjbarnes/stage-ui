import type { RouteCodecPort } from "./route_codec_port";

// The full stack for a route: Home first, the route itself last.
export function stackFor<R>(codec: RouteCodecPort<R>, route: R): R[] {
  const out: R[] = [];

  for (let cur: R | null = route; cur != null; cur = codec.parent(cur)) out.unshift(cur);

  return out;
}
