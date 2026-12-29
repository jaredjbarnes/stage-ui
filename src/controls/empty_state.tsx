import { Button } from "./button";

// (0.4.0, S9) The text that a list or a section shows when it has nothing, with an optional action.
//   <div class="empty[ dashed]"><p>{text}</p>[<Button label={action.label} kind="ghost" size="sm"
//     onClick={action.onClick} />]</div>
// dashed: the dashed border of a place that the person fills ("No direct chat yet. Start one with
// New message."). Without it: the quiet line of a list with no match. It takes the squad's two
// hand-written forms ("empty dashed" and "empty") as they look today; the CSS does not change.
export interface EmptyStateAction {
  label: string;
  onClick: () => void;
}

export interface EmptyStateProps {
  text: string;
  dashed?: boolean;
  action?: EmptyStateAction;
}

export function EmptyState({ text, dashed = false, action }: EmptyStateProps): JSX.Element {
  return (
    <div className={dashed ? "empty dashed" : "empty"}>
      <p>{text}</p>
      {action != null ? <Button label={action.label} kind="ghost" size="sm" onClick={action.onClick} /> : null}
    </div>
  );
}
