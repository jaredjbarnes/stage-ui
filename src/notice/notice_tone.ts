// (0.5.0, NOTICE) The tone of a notice: its colour. Each tone has one token of tokens.css:
//   info      --agent   (teal)
//   attention --ai      (amber: a thing that asks for the person)
//   alert     --bad     (red: work stopped or failed)
//   reminder  --remind  (new token, violet: dark #b49cf2, light #6b4fc8)
// The colour rule of stage-ui (Q-COLOR-1) allows colour for a status; the tone of a notice is one.
// The colour is never the only signal: each notice also has its icon and, for a screen reader, the
// label of its type.
export type NoticeTone = "info" | "attention" | "alert" | "reminder";

// The aria-live politeness of a notice. "assertive" interrupts the screen reader; use it only for a
// notice that asks the person to act.
export type NoticeUrgency = "polite" | "assertive";
