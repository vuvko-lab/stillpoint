import type { Meta, StoryObj } from "@storybook/react";
import type { ReactNode } from "react";
import { KitFonts } from "../../components/variants/KitFonts";
import { MotionBuy } from "../../components/variants/MotionBuy";
import { MotionHale } from "../../components/variants/MotionHale";
import { MotionLog } from "../../components/variants/MotionLog";
import { MotionRepair } from "../../components/variants/MotionRepair";
import { MotionSend } from "../../components/variants/MotionSend";

const meta = { title: "Variants/Animations", decorators: [(Story) => (<><KitFonts /><Story /></>)] } satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const side = (...scenes: ReactNode[]) => <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>{scenes}</div>;

export const SendACard: Story = { render: () => side(<MotionSend key="a" motion="now" />, <MotionSend key="b" motion="dock" />, <MotionSend key="c" motion="slam" />) };
export const RepairLands: Story = { render: () => side(<MotionRepair key="a" motion="now" />, <MotionRepair key="b" motion="weld" />, <MotionRepair key="c" motion="crane" />) };
export const HaleStrikes: Story = { render: () => side(<MotionHale key="a" motion="now" />, <MotionHale key="b" motion="shutter" />, <MotionHale key="c" motion="tape" />) };
export const LogTheHand: Story = { render: () => side(<MotionLog key="a" motion="now" />, <MotionLog key="b" motion="count" />, <MotionLog key="c" motion="sweep" />) };
export const BuyACard: Story = { render: () => side(<MotionBuy key="a" motion="now" />, <MotionBuy key="b" motion="pull" />, <MotionBuy key="c" motion="stamp" />) };
