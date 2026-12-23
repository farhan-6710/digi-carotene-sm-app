import { Navigate, useLocation } from "react-router";

import { NotFoundPage } from "@/pages/NotFoundPage";
import { findNewAddress } from "@/utils/layout/oldAddresses";

// Any address without a page. An old address goes to the new one, everything else is "not found"
export function OldAddressRedirect() {
  const newAddress = findNewAddress(useLocation());
  return newAddress ? <Navigate to={newAddress} replace /> : <NotFoundPage />;
}
