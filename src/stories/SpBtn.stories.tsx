import type { Meta, StoryObj } from "@storybook/react";
import { SpBtn } from "../components/molecules/SpBtn";

const meta = {
  title: "Molecules/SpBtn",
  component: SpBtn,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div style={{ width: 240 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SpBtn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Affordable: Story = {
  args: {
    label: "Buy scrap",
    cost: 2,
    ok: true,
    fn: () => {},
    tip: "Pay 2 Req for 1 Scrap",
  },
};

export const Unaffordable: Story = {
  args: {
    label: "Buy parts",
    cost: 4,
    ok: false,
    fn: () => {},
  },
};
