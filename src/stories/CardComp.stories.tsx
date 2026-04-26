import type { Meta, StoryObj } from "@storybook/react";
import { CardComp } from "../components/molecules/CardComp";
import { CREW, MKT, OPP } from "../lib/game-data";
import { auditorMarsh, forewomanRieke, scoutTavi } from "../lib/data-crew";

const meta = {
  title: "Molecules/CardComp",
  component: CardComp,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof CardComp>;

export default meta;
type Story = StoryObj<typeof meta>;

const voss = CREW.find((c) => c.id === "voss");
const chen = CREW.find((c) => c.id === "chen");
const oppCard = OPP[0];

export const CrewCard: Story = {
  args: {
    card: voss!,
    selected: false,
    peek: false,
  },
};

export const OppCard: Story = {
  args: {
    card: oppCard!,
    selected: false,
    peek: false,
  },
};

export const SelectedCard: Story = {
  args: {
    card: chen!,
    selected: true,
    peek: false,
  },
};

export const PeekMode: Story = {
  args: {
    card: voss!,
    selected: false,
    peek: true,
  },
};

// ── New content showcase ──────────────────────────────────────────────────

const byId = (id: string) => MKT.find((c) => c.id === id)!;

export const ComboNameAutomation: Story = {
  name: "Combo: Automation Module",
  args: { card: byId("m_auto_module"), selected: false, peek: false },
};

export const ComboNameSettlement: Story = {
  name: "Combo: Settlement Outpost",
  args: { card: byId("m_settle_outpost"), selected: false, peek: false },
};

export const ComboNameSector: Story = {
  name: "Combo: Sector Beacon",
  args: { card: byId("m_survey_beacon"), selected: false, peek: false },
};

export const InfluenceGated: Story = {
  name: "Influence-gated: Local Townhall",
  args: { card: byId("m_local_townhall"), selected: false, peek: false },
};

export const InfluenceScaling: Story = {
  name: "Influence-scaling: Corporate Payroll",
  args: { card: byId("m_corp_payroll"), selected: false, peek: false },
};

export const FactionRecruitCorp: Story = {
  name: "Recruit: Corporate",
  args: { card: byId("m_recruit_corp"), selected: false, peek: false },
};

export const FactionRecruitLocal: Story = {
  name: "Recruit: Local",
  args: { card: byId("m_recruit_local"), selected: false, peek: false },
};

export const FactionRecruitExplorer: Story = {
  name: "Recruit: Explorer",
  args: { card: byId("m_recruit_explore"), selected: false, peek: false },
};

export const CrewProspectAuditor: Story = {
  name: "Crew prospect: Auditor Marsh",
  args: { card: auditorMarsh, selected: false, peek: false },
};

export const CrewProspectForeman: Story = {
  name: "Crew prospect: Forewoman Rieke",
  args: { card: forewomanRieke, selected: false, peek: false },
};

export const CrewProspectScout: Story = {
  name: "Crew prospect: Scout Tavi",
  args: { card: scoutTavi, selected: false, peek: false },
};
