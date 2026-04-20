import type { Meta, StoryObj } from "@storybook/react";
import { Tip } from "../components/atoms/Tip";

const meta = {
  title: "Atoms/Tip",
  component: Tip,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Tip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShortTip: Story = {
  args: {
    tip: "This is a short tooltip",
    children: <button>Hover me</button>,
  },
};

export const LongTip: Story = {
  args: {
    tip: "This is a much longer tooltip that contains multiple lines of text to demonstrate how the tooltip handles word wrapping and longer content.",
    children: <button>Long tooltip</button>,
    wide: true,
  },
};

export const NoTip: Story = {
  args: {
    children: <button>No tooltip on this one</button>,
  },
};

export const WithBlockChild: Story = {
  args: {
    tip: "Block element tooltip",
    children: <div style={{ padding: "12px", border: "1px solid #ccc" }}>Block element</div>,
    block: true,
  },
};
