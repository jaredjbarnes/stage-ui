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

- 0.5.4: Additive. No export is removed or renamed.
  - New: `ConfirmPopover`, a card of one question at an anchor. It shows a dot, a title, a muted body that wraps, then Cancel and a primary confirm at the right. The title is also the label of the dialog. The focus starts on the confirm button. Escape and a press outside call `onCancel` (or `onClose`, when you give it). `tone` is `"warn"` (default) or `"neutral"`: the colour of the dot.
  - New: Popover `focus="last"` focuses the last enabled control in the box.
  - New: Popover writes the CSS variable `--pop-anchor-x` to the box: the center of the anchor, from the left edge of the box. The confirm card uses it for its arrow.
  - CSS: the new class is `.pop.confirm-card`. The older `.confirm` band does not change.
- 0.4.0: It has everything of 0.3.0 (below), because 0.3.0 was not published alone. No export is removed or renamed.
  - New: controls that stand alone, with no row. `BareField` is the frame: a hidden label (`label` is required and names the control), an error circle at the start, `disabled`, `size` and `kind`. It holds `TextInput`, `DateInput`, `Swatches` and three new controls: `SelectInput`, `TextAreaInput` and `CheckInput`. A bare control looks like a Button (a chooser) or a SearchField (a text control). `SelectRow`, `TextArea` and `Tick` now use the new controls inside; their props and row markup do not change.
  - New: one control size scale in `tokens.css`: md 44 px, sm 36 px, xs 32 px (`--h-*`, `--ctl-r-*`, `--ctl-px-*`, `--ctl-t-*`). Button gets size `"xs"`. BareField takes `"md"`, `"sm"` or `"xs"`.
  - New: BareField `kind="ghost"` (`BareFieldKind`), the surface of Button ghost. The error border still shows.
  - Changes that you can see:
    - Button md is 44 px high (was 48). Button sm is 36 px (was 40).
    - Secondary Button (the default) side padding follows the control scale: md 18 px, sm 14 px.
      Primary and ghost keep their padding.
    - Chip small is 32 px high (was 30).
    - MoreMenu `bare`: the trigger has the class `ib flat` (was `ib bare`). The prop does not change.
      `.ib.bare` still works and is deprecated: use `.ib.flat`.
    - Tick: its hidden checkbox now has an id.
- 0.3.0: Additive. No export is removed or renamed.
  - New: `Swatches` (a choice of one color, in a FieldRow) and `rovingIndexOf`.
  - New props: TextInput `panelFocus`, `autoFocus`, `autoComplete` (default `"off"`). TextArea `panelFocus`, `autoFocus`.
  - New props: FormGroup `error` (it needs `title`; the error shows as the red disc left of the caption). List `showLabel` (the label shows as an h2 above the list).
  - DateInput: `typed` gives a text box for MM/DD/YYYY with a calendar button. `onTyped(outcome)` gets each commit result, so the app sets and clears the row error. A commit with no edit calls no callback. New rules: `parseTypedDay`, `formatDayNumeric`, `yearChoicesOf`, `DAY_TEXT_WORDS`.
  - PanelStack: `replaceFocusOf` and the replace focus rule.
  - Changes that a 0.2.0 call can see:
    - Each FieldRow, SelectRow and TextArea has an empty live region `#<rowId>-error` (`aria-live="polite"`). A new or changed error is read by a screen reader. `describedByOf` does not change.
    - The label of each row has `id="<rowId>-label"`.
    - The open calendar has a year select. The title shows the month name only; its text still says the month and the year.
    - A replace keeps a person who types: when the focus was in a text field of the old panel, the `[data-panel-focus]` field of the new panel gets the focus before the crossfade.
    - At the end of each motion (push, pop, replace, reset), the stack does not move the focus when it is already in the arriving panel (an autoFocus field, or a click during the motion). In 0.2.0 the h1 or the marked field took it.
  - Known: in a real browser, Escape with the native year list open can close the whole calendar. The value does not change.
- 0.1.1: `NavPresenter.openAt` and `StackPresenter.handleOpenAt` show a route over its parents in one history entry. A panel that is not on top can no longer open, replace or close a panel.
