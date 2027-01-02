/** Loads the fonts of every style kit. Only the study's stories need it. */

import { KIT_FONTS } from "./kits";

export function KitFonts() {
  return <link rel="stylesheet" href={KIT_FONTS} />;
}
