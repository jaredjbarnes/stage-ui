# Stage UI

Stage UI (`@j13b/stage-ui`) is a design system for apps that move through full-screen panels.

It has three rules:

1. Each panel uses as much of the screen as it can.
2. Each screen has as few actions as possible.
3. Navigation is quick, so a click and a new panel do not feel bad.

## Parts

- `StackPresenter<R>`: the root of an app. It owns the panel stack, the history, the toast and the place of the header.
- `NavPresenter<R>`: it keeps the stack in step with the browser history. `openAt(route)` shows a route over its parents in one history entry.
- `RouteCodecPort<R>`: the app gives it. It names the places of the app: `home`, `toAddress`, `fromAddress` and `parent`.
- `PanelStack`: the stage. It draws the panels and plays the push, pop and swap motions.
- Controls: `Icon`, `Segmented`, `PopoverMenu`, `MoreMenu`, `SearchField` and `SkeletonRows`.
- CSS: `tokens.css` and `base.css`.

## Rules for the code

- A presenter keeps private signals. It shows read-only broadcasts, takes `handle*` calls and reports up through optional `on*` options.
- A view only draws and calls presenter methods. A hook stays only where the DOM needs it, such as the panel motion.
- No presenter reads the clock or starts a timer. It takes a `Schedule`, so a test runs each step by hand.

## Use

```ts
import "@j13b/stage-ui/tokens.css";
import "@j13b/stage-ui/base.css";
import "./app.css";

const stack = new StackPresenter({
  history: new BrowserHistory("my-app"),
  codec: MY_ROUTES,
  createPanel: (route, options) => makePanel(route, options),
});
```

The package ships its TypeScript and CSS source. The app compiles it with its own Vite build.

## Changes

- 0.1.1: `NavPresenter.openAt` and `StackPresenter.handleOpenAt` show a route over its parents in one history entry. A panel that is not on top can no longer open, replace or close a panel.
