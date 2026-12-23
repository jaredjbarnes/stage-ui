// How an app names its places. Stage UI knows nothing of the routes of an app:
// the app gives this codec, and the navigation uses only it.
//
//   - `home` — the bottom of every stack.
//   - `toAddress` — the address of a route, such as "#/chat/41". It is also the
//     identity of a route: two routes are one place when their addresses match.
//   - `fromAddress` — the route of an address. An unknown address gives `home`,
//     so an old bookmark still opens the app.
//   - `parent` — the panel that a route sits on, or null for `home`. A first
//     load of a deep address rebuilds the stack from it, so Back goes up one
//     level and not out of the app.
export interface RouteCodecPort<R> {
  readonly home: R;
  toAddress(route: R): string;
  fromAddress(address: string): R;
  parent(route: R): R | null;
}
