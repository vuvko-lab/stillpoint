import type { Meta, StoryObj } from "@storybook/react";
import { BoardViewToggle } from "../components/molecules/BoardViewToggle";

const meta = {
  title: "Molecules/BoardViewToggle",
  component: BoardViewToggle,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div style={{ position: "relative", width: 240, height: 80 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BoardViewToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MapActive: Story = {
  args: { value: "map", onChange: () => {} },
};

export const ListActive: Story = {
  args: { value: "list", onChange: () => {} },
};
