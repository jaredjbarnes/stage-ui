// What the header of the stage shows.
export interface StackHeader {
  // Home is the only panel: the app's mark shows in place of Back.
  atHome: boolean;
  // The person went back, and Forward can return them.
  canForward: boolean;
}
