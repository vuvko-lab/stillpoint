import type { Preview } from "@storybook/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { GlobalStyles } from "../src/components/atoms/GlobalStyles";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "todo",
    },
  },
  decorators: [
    (Story) => (
      <Tooltip.Provider>
        <GlobalStyles />
        <div style={{ padding: "24px", background: "var(--c-bg)", minHeight: "100vh" }}>
          <Story />
        </div>
      </Tooltip.Provider>
    ),
  ],
};

export default preview;
