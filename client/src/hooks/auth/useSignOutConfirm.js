import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";

// Asks before signing out, and signs out. For the account menu and the account page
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
