import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";

/** Open state + confirm handler for `SignOutConfirmationModal`. */
export function useSignOutConfirm() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function confirmSignOut() {
    setIsSigningOut(true);
    try {
      await signOut();
      setIsOpen(false);
      navigate("/auth", { replace: true });
    } finally {
      setIsSigningOut(false);
    }
  }

  return { isOpen, setIsOpen, isSigningOut, confirmSignOut };
}
