import type { Meta, StoryObj } from "@storybook/react";
import { LoggedRow } from "../components/molecules/LoggedRow";
import { CREW, OPP } from "../lib/game-data";

const meta = {
  title: "Molecules/LoggedRow",
  component: LoggedRow,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof LoggedRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  args: { logged: [] },
};

export const SingleCard: Story = {
  args: { logged: [CREW[0]] },
};

export const Many: Story = {
  args: { logged: [CREW[0], CREW[1], OPP[0], OPP[1] ?? OPP[0]] },
};
