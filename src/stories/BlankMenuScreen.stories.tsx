import type { Meta, StoryObj } from "@storybook/react";
import { BlankMenuScreen } from "../components/organisms/BlankMenuScreen";

const meta = {
  title: "Organisms/BlankMenuScreen",
  component: BlankMenuScreen,
  tags: ["autodocs"],
} satisfies Meta<typeof BlankMenuScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
