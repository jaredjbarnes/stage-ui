// (0.4.1 rev b, BUG-01) Pure. True for a key that an input method (IME) still composes: the key
// belongs to the IME, so an input ignores it. Safari gives isComposing false on the Enter that
// ends a composition but keyCode 229, so both are checked.
export interface ImeKey {
  isComposing: boolean;
  keyCode: number;
}

export function isImeKey(event: ImeKey): boolean {
  return event.isComposing || event.keyCode === IME_KEY_CODE;
}

// The keyCode that a browser gives to each key that goes to an IME.
const IME_KEY_CODE = 229;
