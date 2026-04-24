import type { Meta, StoryObj } from "@storybook/react";
import { TitlePanel } from "../components/organisms/TitlePanel";

const meta = {
  title: "Organisms/TitlePanel",
  component: TitlePanel,
  tags: ["autodocs"],
  argTypes: {
    title: { control: "text" },
    subtitle: { control: "text" },
  },
} satisfies Meta<typeof TitlePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MainMenu: Story = {
  args: {
    title: "DS-4 STILLPOINT",
    subtitle: "Saturn orbit. Helene moon.",
  },
};

export const TitleOnly: Story = {
  args: {
    title: "Game Over",
  },
};

export const WithSubtitle: Story = {
  args: {
    title: "CYCLE COMPLETE",
    subtitle: "You have successfully completed this cycle.",
  },
};

export const LongSubtitle: Story = {
  args: {
    title: "SYNC AUDIT",
    subtitle: "Your deck budget has exceeded the allocated requisition.",
  },
};
