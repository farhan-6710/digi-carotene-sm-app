import { Navigate } from "react-router";

import { FullPageSpinner } from "@/components/shared/FullPageSpinner";

// Sends the person to another page, with a spinner until that page is downloaded
export function Redirect({ to }) {
  return (
    <>
      <Navigate to={to} replace />
      <FullPageSpinner />
    </>
  );
}
