import { type FocusEvent, type KeyboardEvent, type ReactNode, useId, useMemo, useRef } from "react";
import { FocusScopeContext } from "../overlay/focus_scope_context";
import { Button } from "./button";
import { firstMemberControlOf } from "./first_member_control";
import { focusLeftGroup } from "./focus_left_group";
import { Icon } from "./icon";
import { QuietSaveMark } from "./quiet_save_mark";
import { SaveGroupBusyContext } from "./save_group_busy_context";
// (SAVE-LOCK) SaveGroup provides SaveGroupBusyContext = (save.kind === "saving") around its rows.
import { saveGroupStateOf, type SaveGroupState } from "./save_group_state";
import type { SaveState } from "./save_state";

// (0.4.0, SAVEGROUP) Jared 2026-12-29: "the dev needs to place the inputs intentionally together
// visually, they are grouped together in a way that says they will be saved together, Then when
// bluring that container it saves all three, and has errors come back and values say unsaved with
// feedback." The look is in .claude/plans/save-states-mock.html.
//
// A UI shell. It holds no values: the app's model (a presenter) holds the draft and the saved values,
// knows which fields bind, validates every member and does the ONE write. Stage UI stays dumb.
//   - Members are normal rows (FieldRow, SelectRow, Tick, Switch) with NO `save` prop. Each gets
//     `unsaved` (draft differs from saved) and its own `error` from the app.
//   - focusout from the root with focusLeftGroup(root, relatedTarget) true, while dirty and
//     invalidCount is 0: onCommit(). A move between members is not a leave. While invalidCount > 0
//     a leave does nothing: nothing is sent.
//   - Escape inside the root: onRevert(); the event stops there (a panel does not also close).
//     (rev 8) Only an Escape that nothing handled: React bubbles a key from a portaled popover to
//     the group, so a popover that closes on Escape calls preventDefault, and the group skips an
//     event with defaultPrevented true. Escape in a member's list closes the list only.
//   - (rev 8) The group provides SaveGroupContext { groupId: useId() }; Popover marks its root with
//     data-sgroup, and the leave test is focusLeftGroup(root, relatedTarget, groupId). So opening
//     a member's list, calendar or menu is not a leave.
//   - A refusal: the app sets each member's own error, keeps every typed value (so each changed row
//     still shows its unsaved bar) and sets save failed; Retry calls onRetry of the SaveState.
//   (rev 8) The head state is part of the group head strip, made for it, so it adds no gap next to
//   a value; its Retry is a real button there. Members draw no save overlay of their own; a member
//   with `unsaved` draws the left-edge bar overlay (save_mark.tsx).
//
// (rev 11, Jared: "I don't like it as a way of notifying unsaved ... we are using an accent color,
// I don't want that"; "yes, keep the Revert button") UNSAVED HAS NO COLOUR. Replaces the dirty
// colours of D14 (decision D28):
//   - a changed member: a neutral dot in the gutter left of its label (UnsavedMark, unsaved_mark.tsx).
//   - head state "dirty": <span class="state unsaved">Unsaved · {N} change|changes</span> in
//     var(--muted), weight 500, with a HOLLOW 8 px circle before it (::before: border 1.5px solid
//     currentColor, no fill); then <Button kind="ghost" size="sm" label="Revert" onClick=…/> (class
//     srevert, margin-left 8px). Revert shows only in the dirty state.
//   - Revert: calls onRevert(), then moves the focus to the first focusable member control in
//     .sbody (the button unmounts with the dirty state; the focus must not drop to body). It is
//     inside the group, so it is not a leave. Escape still reverts.
//   - .sgroup.dirty .scard keeps var(--line2): no dirty border colour. invalid and failed keep
//     their --bad mix (an error is a colour case).
//   - No rule for .sgroup, .shead, .state.unsaved or .smark.unsaved uses --ai.
//   - N comes from `changedCount` (the app model knows which fields differ). It REPLACES `dirty`:
//     dirty = changedCount > 0, so the two can never disagree. saveGroupStateOf takes changedCount,
//     and its "dirty" kind carries { count }. The live words of dirty stay "" (said on each key).
//   - (Jared: "drop it") NO hint: REMOVE <span class="hint">Saves together</span> and its CSS. No
//     hint prop, no default. The head is the link icon, the title, the state and (dirty) Revert.
// LOOK (not a FormGroup; a FormGroup is only layout and each of its rows saves alone):
//   a card with a 1 px var(--line2) border, radius 16; a head strip INSIDE the card, 40 px, a
//   var(--line) line under it: the link icon (15), the title (600), (rev 11: no hint)
//   (--faint), and the state at the right. (rev 8c, Jared: "soften the borders … it was a subtle border") The border stays SUBTLE in
//   every state: dirty color-mix(in srgb, var(--ai) 35%, var(--line2)); invalid or failed
//   color-mix(in srgb, var(--bad) 40%, var(--line2)). Never the full state color. The head words
//   carry the state. A line under the card for invalid and failed.
//   Head state: clean nothing | dirty a dot and "Unsaved" (--ai) | invalid "Fix N fields" (--bad) |
//   saving a spinner and "Saving" | saved a check and "Saved" (--ok) | failed "Not saved" + Retry.
//   Live words (aria-live polite, in the head): "", "Saving", "Saved", "Not saved",
//   "Not saved. Fix N fields".
// (review C-UI040-R2, CHANGE) A leave ALWAYS calls onCommit (when focusLeftGroup is true). The group
// does NOT read `dirty` or `invalidCount` to decide: a typed DateInput or TimeInput gives its value
// through onChange in the SAME focusout, and the group handler would see the props of the last
// render (a first typed change, then Tab out, would never commit). The app model decides: it is
// up to date at that moment, ignores a commit when it is clean, and refuses it when a member is
// invalid. `dirty` and `invalidCount` only draw the look.
// (review C-UI040-R1) The group provides FocusScopeContext (overlay/focus_scope_context.ts), not
// SaveGroupContext.
// Markup:
//   <div class="sgroup[ dirty| bad]" role="group" aria-labelledby={`${id}-title`}>
//     <div class="scard">
//       <div class="shead"><Icon name="link" size={15} /><span class="t" id={`${id}-title`}>{title}</span>
//         <span class="state[ unsaved| done| bad]">…</span>[<Button … label="Revert" class srevert/>]
//         <span class="sr" aria-live="polite">{words}</span></div>
//       {children}
//     </div>
//     <div class="smsg">{"" | "Nothing was sent. Fix the red field." |
//                         "The server did not save the group. Your values are still here."}</div>
//   </div>
// In an accordion: a closing accordion hides the focused input; the browser gives focusout with no
// relatedTarget, so the group commits.
// A panel that closes while dirty: focusout may not fire on unmount, so the APP's model commits on
// the panel's hide or dispose (when valid) or keeps the panel open with its leave bar (when invalid).
export interface SaveGroupProps {
  title: string;
  // (rev 11) REMOVE `dirty`: changedCount replaces it (dirty = changedCount > 0).
  // (rev 11) The number of members whose draft differs from the saved value. It becomes required
  // when `dirty` is removed.
  changedCount: number;
  invalidCount: number;
  save: SaveState;
  onCommit: () => void;
  onRevert: () => void;
  children: ReactNode;
}

export function SaveGroup({
  title,
  changedCount,
  invalidCount,
  save,
  onCommit,
  onRevert,
  children,
}: SaveGroupProps): JSX.Element {
  const id = useId();
  const state = saveGroupStateOf(changedCount, invalidCount, save);
  const body = useRef<HTMLDivElement>(null);
  const look = LOOK_OF[state.kind];
  // (R1) The members' popovers carry this id (data-focus-scope), so they are part of the group.
  const scope = useMemo(() => ({ scopeId: id }), [id]);

  // (R2) A leave always reports; the app model decides (it is up to date now, the props may not
  // be: a typed member gives its value in this same focusout). A move between members, or into a
  // member's popover, is not a leave.
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget instanceof Element ? event.relatedTarget : null;

    if (focusLeftGroup(event.currentTarget, next, id)) onCommit();
  };
  // Escape reverts the group and stops there, so a panel around it does not also close. An Escape
  // that a member already used (a popover closed: defaultPrevented) only did that.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.stopPropagation();
    onRevert();
  };

  return (
    <FocusScopeContext.Provider value={scope}>
      <div
        className={`sgroup${look.group}`}
        role="group"
        aria-labelledby={`${id}-title`}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
      >
        <div className="scard">
          <div className="shead">
            <Icon name="link" size={15} />
            <span className="t" id={`${id}-title`}>
              {title}
            </span>
            <HeadState state={state} focusBody={() => firstMemberControlOf(body.current)?.focus()} />
            {state.kind === "dirty" ? (
              // (D28) Revert, then the focus goes to the first member control: the button goes
              // away with the dirty state, and the focus must not drop to the body.
              <span className="srevert">
                <Button
                  label="Revert"
                  kind="ghost"
                  size="sm"
                  onClick={() => {
                    onRevert();
                    firstMemberControlOf(body.current)?.focus();
                  }}
                />
              </span>
            ) : null}
            <span className="sr" aria-live="polite">
              {wordsOf(state)}
            </span>
          </div>
          {/* (rev 9, R4) ONE quiet save overlay over the rows: the head words already speak. */}
          <div className="sbody" ref={body}>
            {/* (D25) Every member is locked while the group saves. */}
            <SaveGroupBusyContext.Provider value={save.kind === "saving"}>{children}</SaveGroupBusyContext.Provider>
            <QuietSaveMark save={save} />
          </div>
        </div>
        <div className="smsg">{look.message}</div>
      </div>
    </FocusScopeContext.Provider>
  );
}

// The class of the root and the line under the card, for each head state.
const LOOK_OF: Record<SaveGroupState["kind"], { group: string; message: string }> = {
  invalid: { group: " bad", message: "Nothing was sent. Fix the red field." },
  failed: { group: " bad", message: "The server did not save the group. Your values are still here." },
  saving: { group: "", message: "" },
  dirty: { group: " dirty", message: "" },
  saved: { group: "", message: "" },
  clean: { group: "", message: "" },
};

function changesText(count: number): string {
  return count === 1 ? "1 change" : `${count} changes`;
}

function fieldsText(count: number): string {
  return count === 1 ? "1 field" : `${count} fields`;
}

// The live words of the head (aria-live polite). "Unsaved" is not said: it is the state of each
// typed key, and a screen reader would say it on every key.
function wordsOf(state: SaveGroupState): string {
  switch (state.kind) {
    case "invalid":
      return `Not saved. Fix ${fieldsText(state.count)}`;
    case "failed":
      return "Not saved";
    case "saving":
      return "Saving";
    case "saved":
      return "Saved";
    case "dirty":
    case "clean":
      return "";
  }
}

// `focusBody` moves the focus to the first member control (used by Retry, D29).
function HeadState({ state, focusBody }: { state: SaveGroupState; focusBody: () => void }): JSX.Element {
  switch (state.kind) {
    case "clean":
      return <span className="state" />;
    case "dirty":
      return <span className="state unsaved">Unsaved · {changesText(state.count)}</span>;
    case "invalid":
      return (
        <span className="state bad">
          <Icon name="alert" size={14} /> Fix {fieldsText(state.count)}
        </span>
      );
    case "saving":
      return (
        <span className="state">
          <span className="spin xs" aria-hidden="true" /> Saving
        </span>
      );
    case "saved":
      return (
        <span className="state done">
          <Icon name="check" size={14} /> Saved
        </span>
      );
    case "failed":
      return (
        <span className="state bad">
          Not saved{" "}
          <button
            type="button"
            // (review part d, BUG-D04, CHANGE) Retry unmounts with the failed state. Its onClick FIRST
            // focuses firstMemberControlOf(body), THEN calls onRetry, so the focus stays in the group
            // and no leave (and no second onCommit) comes.
            className="smark-retry ring-in"
            aria-label="Not saved. Retry"
            onClick={() => {
              focusBody();
              state.onRetry();
            }}
          >
            <Icon name="alert" size={14} /> Retry
          </button>
        </span>
      );
  }
}
