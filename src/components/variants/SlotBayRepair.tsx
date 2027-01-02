/** The card bay with the repair bonus beside the reward, since you get both at once. */

import { SlotBay } from "./SlotBay";
import type { SlotVariantProps } from "./slot-look";

export function SlotBayRepair(props: SlotVariantProps) {
  return <SlotBay {...props} repairInside />;
}
