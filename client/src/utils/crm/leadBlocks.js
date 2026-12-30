import { LOST_STAGES } from "@/constants/leads/leadStages";

const BLOCKS = 5;

// The blocks of a lead in StatusLabel: its win chance, 20% for each block. So 15% fills three quarters of the first one.
// Lost and junk leads have no blocks
export function getLeadBlocks(stages, stage) {
  if (LOST_STAGES.includes(stage)) return {};
  const winChance = stages.find((item) => item.key === stage)?.probability ?? 0;
  return { steps: BLOCKS, done: (winChance / 100) * BLOCKS };
}
