import type { Meta, StoryObj } from "@storybook/react";
import { CoverPreview } from "../components/molecules/CoverPreview";

const meta = {
  title: "Molecules/CoverPreview",
  component: CoverPreview,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof CoverPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "DS-4 STILLPOINT",
    subtitle: "Saturn orbit. Helene moon.",
    titleFontSize: 96,
    subtitleFontSize: 28,
    titleColor: "#dcf2ff",
    subtitleColor: "#ade2ff",
    titleTop: 120,
    titleLeft: 40,
    subtitleTop: 240,
    subtitleLeft: 40,
    titleFontWeight: 800,
    subtitleFontWeight: 500,
    titleLetterSpacing: 0.04,
    subtitleLetterSpacing: 0.06,
  },
  argTypes: {
    title: {
      control: "text",
      description: "Main title text",
    },
    subtitle: {
      control: "text",
      description: "Subtitle text (displayed in uppercase)",
    },
    titleFontSize: {
      control: { type: "range", min: 32, max: 200, step: 4 },
      description: "Title font size in pixels",
    },
    subtitleFontSize: {
      control: { type: "range", min: 12, max: 64, step: 2 },
      description: "Subtitle font size in pixels",
    },
    titleColor: {
      control: "color",
      description: "Title text color (hex)",
    },
    subtitleColor: {
      control: "color",
      description: "Subtitle text color (hex)",
    },
    titleTop: {
      control: { type: "range", min: 0, max: 350, step: 10 },
      description: "Title vertical position from top (px)",
    },
    titleLeft: {
      control: { type: "range", min: 0, max: 550, step: 10 },
      description: "Title horizontal position from left (px)",
    },
    subtitleTop: {
      control: { type: "range", min: 0, max: 350, step: 10 },
      description: "Subtitle vertical position from top (px)",
    },
    subtitleLeft: {
      control: { type: "range", min: 0, max: 550, step: 10 },
      description: "Subtitle horizontal position from left (px)",
    },
    titleFontWeight: {
      control: { type: "radio", options: [400, 500, 600, 700, 800, 900] },
      description: "Title font weight",
    },
    subtitleFontWeight: {
      control: { type: "radio", options: [400, 500, 600, 700, 800] },
      description: "Subtitle font weight",
    },
    titleLetterSpacing: {
      control: { type: "range", min: -0.1, max: 0.2, step: 0.01 },
      description: "Title letter spacing (em units)",
    },
    subtitleLetterSpacing: {
      control: { type: "range", min: -0.1, max: 0.3, step: 0.01 },
      description: "Subtitle letter spacing (em units)",
    },
  },
};

export const Centered: Story = {
  args: {
    title: "DS-4 STILLPOINT",
    subtitle: "A Deck-Building Game",
    titleFontSize: 72,
    subtitleFontSize: 24,
    titleColor: "#dcf2ff",
    subtitleColor: "#ade2ff",
    titleTop: 150,
    titleLeft: 40,
    subtitleTop: 240,
    subtitleLeft: 60,
    titleFontWeight: 800,
    subtitleFontWeight: 500,
    titleLetterSpacing: 0.05,
    subtitleLetterSpacing: 0.08,
  },
};

export const BottomRight: Story = {
  args: {
    title: "STILLPOINT",
    subtitle: "Gamedev.js Jam 2026",
    titleFontSize: 60,
    subtitleFontSize: 18,
    titleColor: "#ade2ff",
    subtitleColor: "#a3d5ff",
    titleTop: 340,
    titleLeft: 250,
    subtitleTop: 410,
    subtitleLeft: 270,
    titleFontWeight: 700,
    subtitleFontWeight: 400,
    titleLetterSpacing: 0.06,
    subtitleLetterSpacing: 0.1,
  },
};
