import type { Meta, StoryObj } from "@storybook/react";
import { ZoneColorPicker } from "../components/molecules/ZoneColorPicker";

const meta = {
  title: "Molecules/ZoneColorPicker",
  component: ZoneColorPicker,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof ZoneColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Corp: Story = {
  args: {
    zoneId: "corp",
    currentColor: "#d7ac61",
    onChange: () => {},
  },
};

export const Locals: Story = {
  args: {
    zoneId: "local",
    currentColor: "#47d5a6",
    onChange: () => {},
  },
};

export const Docks: Story = {
  args: {
    zoneId: "docks",
    currentColor: "#d45b5b",
    onChange: () => {},
  },
};
