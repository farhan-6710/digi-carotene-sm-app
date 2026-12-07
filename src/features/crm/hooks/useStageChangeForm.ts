import { useEffect, useState } from "react";

/** Lost reason, note and expected value for a stage move. Cleared each time the dialog opens. */
export function useStageChangeForm(open: boolean, askLostReason: boolean, askExpectedValue: boolean) {
  const [lostReason, setLostReason] = useState("");
  const [lostNote, setLostNote] = useState("");
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start each move with an empty form
    setLostReason("");
    setLostNote("");
    setValue("");
  }, [open]);

  const amount = value.trim() === "" ? null : Number(value);
  const valueOk = !askExpectedValue || (amount !== null && Number.isFinite(amount) && amount >= 0);
  const reasonOk = !askLostReason || lostReason !== "";

  return {
    lostReason,
    setLostReason,
    lostNote,
    setLostNote,
    value,
    setValue,
    canMove: valueOk && reasonOk,
    result: () => ({
      lostReason: askLostReason ? lostReason : null,
      lostNote: lostNote.trim() || null,
      expectedValueMonthly: askExpectedValue ? amount : null,
    }),
  };
}
