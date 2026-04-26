import type { Meta, StoryObj } from "@storybook/react";
import { SyncScreen } from "../components/organisms/SyncScreen";
import { initState } from "../lib/game-logic";
import { JOBS } from "../lib/jobs";
import { MKT } from "../lib/game-data";
import type { ActiveJob, GameState } from "../lib/types";

const meta = {
  title: "Organisms/SyncScreen",
  component: SyncScreen,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "End-of-block sync audit overlay. Left column reports dock-job performance, deck overhead vs. budget, and any narrative events applied this sync; right column hosts the sync shop (budget cushions, card purchases, upgrades, board mods). Stories below freeze realistic pre-resolve states so each branch of the UI is reachable in isolation.",
      },
    },
  },
  tags: ["autodocs"],
  args: {
    onResolve: () => {},
    onTakeShopItem: () => {},
    onRefundShopItem: () => {},
  },
} satisfies Meta<typeof SyncScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

interface SyncStateInput extends Partial<GameState> {
  /** Names go to jobsDiscard tail so the screen reads them as "completed this block". */
  completedJobs?: ActiveJob[] | typeof JOBS;
  /** Stay in `activeJobs`; rendered with ✗. */
  inProgressJobs?: ActiveJob[];
}

function syncState(input: SyncStateInput = {}): GameState {
  const base = initState("survival");
  const {
    completedJobs = JOBS.slice(0, 2),
    inProgressJobs = [],
    ...overrides
  } = input;
  return {
    ...base,
    phase: "sync",
    cycle: 5,
    syncNumber: 1,
    activeJobs: inProgressJobs,
    jobsDiscard: [...base.jobsDiscard, ...completedJobs],
    jobsCompletedThisBlock: completedJobs.length,
    syncJobTarget: 2,
    credits: 12,
    req: 0,
    deckBudget: 10,
    collection: [...base.collection, ...MKT.slice(0, 3)],
    ...overrides,
  };
}

export const DockPassedHealthy: Story = {
  args: {
    state: syncState(),
  },
  parameters: {
    docs: {
      description: {
        story:
          "Dock target met (2/2), overhead within budget. The continue button is enabled and the shop offers all four item kinds.",
      },
    },
  },
};

export const DockMissedOverBudget: Story = {
  args: {
    state: syncState({
      completedJobs: JOBS.slice(0, 1),
      inProgressJobs: JOBS.slice(1, 3).map((j) => ({
        ...j,
        progress: Math.floor(j.target / 2),
      })),
      syncJobTarget: 3,
      collection: [
        ...initState("survival").collection,
        ...MKT, // pile on overhead
      ],
      credits: 4,
      strikes: 1,
    }),
  },
  parameters: {
    docs: {
      description: {
        story:
          "Dock missed (1/3), deck cost exceeds budget, only 4 Money on hand — the audit penalties row will show the overhead shortfall and the dock-miss strike.",
      },
    },
  },
};

export const WithBudgetBonus: Story = {
  args: {
    state: syncState({
      syncBudgetBonus: 6,
    }),
  },
  parameters: {
    docs: {
      description: {
        story:
          "+6 sync budget bonus from the Sponsorship slot. The effective budget chip shows the bonus stacked onto the base budget.",
      },
    },
  },
};

export const Cycle10SecondAudit: Story = {
  args: {
    state: syncState({
      cycle: 10,
      syncNumber: 2,
      completedJobs: JOBS.slice(0, 4),
      syncJobTarget: 4,
    }),
  },
};

export const SurvivalLateGame: Story = {
  args: {
    state: syncState({
      mode: "survival",
      cycle: 25,
      syncNumber: 5,
      syncJobTarget: 6,
      completedJobs: JOBS.slice(0, 5),
      inProgressJobs: JOBS.slice(5, 6).map((j) => ({
        ...j,
        progress: Math.floor(j.target / 3),
      })),
      strikes: 2,
      credits: 28,
      deckBudget: 14,
    }),
  },
  parameters: {
    docs: {
      description: {
        story:
          "Late survival: dock barely missed (5/6), two strikes already. Highlights the warning treatment when the player is one strike from termination.",
      },
    },
  },
};
