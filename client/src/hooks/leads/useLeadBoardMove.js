import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateLeadStage } from "@/services/leads/leadsService";
import { withMovedCards } from "@/utils/leads/leadsBoard";
import { canLeaveStage, missingStageFields } from "@/utils/leads/leadStageRules";
import { showToast } from "@/utils/shared/showToast";

// Moves cards on the board. A card moves at once, and goes back when the user cancels or saving fails.
// The moves are kept apart from the loaded leads, so a reload can't put a card back too early
export function useLeadBoardMove(leads) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [moves, setMoves] = useState([]); // { leadId, name, stage, movedAt }
  const [askingMove, setAskingMove] = useState(null); // the move that needs a reason or a value first
  const movedLeads = useMemo(() => withMovedCards(leads, moves), [leads, moves]);

  const forgetMove = (move) => {
    setMoves((current) => current.filter((item) => item !== move));
    setAskingMove((current) => (current?.move === move ? null : current));
  };

  // Save the stage using the leads API.
  // scope: moves are saved one after the other, so the last move of a card wins
  const moveMutation = useMutation({
    scope: { id: "lead-moves" },
    mutationFn: ({ move, extras }) => updateLeadStage(move.leadId, { stage: move.stage, ...extras }),
    onSuccess: (savedLead, { move }) => {
      queryClient.setQueryData(QUERY_KEYS.LEADS_LIST, (current) =>
        current?.map((lead) => (lead.id === savedLead.id ? savedLead : lead)),
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      if (move.stage === "won") {
        showToast("success", `${move.name} moved to Won.`, {
          action: { label: "Convert to client", onClick: () => navigate(buildLeadDetailPath(move.leadId)) },
        });
      } else {
        showToast("success", `${move.name} moved.`);
      }
    },
    onError: (error) => showToast("error", error.message),
    onSettled: (_savedLead, _error, { move }) => forgetMove(move),
  });

  function moveLead(leadId, stage) {
    const lead = movedLeads.find((item) => item.id === leadId);
    if (!lead || lead.stage === stage) return;
    if (!canLeaveStage(lead)) {
      showToast("info", "A converted lead stays Won.");
      return;
    }

    const move = { leadId, name: lead.name, stage, movedAt: new Date().toISOString() };
    setMoves((current) => [...current, move]);
    const missing = missingStageFields(lead, stage);
    if (missing.lostReason || missing.expectedValue) setAskingMove({ move, missing });
    else moveMutation.mutate({ move });
  }

  return {
    movedLeads,
    moveLead,
    stageDialog: {
      open: askingMove !== null,
      stage: askingMove?.move.stage ?? null,
      count: 1,
      askLostReason: askingMove?.missing.lostReason ?? false,
      askExpectedValue: askingMove?.missing.expectedValue ?? false,
      isSaving: moveMutation.isPending,
      onCancel: () => forgetMove(askingMove.move),
      onConfirm: (extras) => moveMutation.mutate({ move: askingMove.move, extras }),
    },
  };
}
