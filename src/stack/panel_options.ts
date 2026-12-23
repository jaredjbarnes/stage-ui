// How a panel reports up (command down, event up). It never touches the
// navigation or the toast itself. All are optional.
export interface PanelOptions<R> {
  // Push another panel.
  onOpen?: (route: R) => void;
  // Swap this panel for another, in place (no new history entry).
  onReplace?: (route: R) => void;
  // Go back one level.
  onBack?: () => void;
  // A short status line at the bottom of the screen.
  onToast?: (text: string, bad?: boolean) => void;
}
