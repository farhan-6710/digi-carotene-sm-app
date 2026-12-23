import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPath, useLocation, useNavigate } from "react-router";

import {
  PageTransitionAnimationContext,
  PageTransitionContext,
} from "@/providers/pageTransitionContext";
import { routePath } from "@/utils/layout/routePath";

function isSameRoute(pathname, search, to) {
  const current = routePath(createPath({ pathname, search }));
  return routePath(to) === current;
}

// Lets the old page leave before the next one opens
export function PageTransitionProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);
  const [activePath, setActivePath] = useState(location.pathname);
  const pendingTo = useRef(null);

  const finishTransition = useCallback(
    (to) => {
      pendingTo.current = null;
      navigate(to);
      setIsVisible(true);
    },
    [navigate],
  );

  const navigateWithTransition = useCallback(
    (to) => {
      if (isSameRoute(location.pathname, location.search, to)) return;

      setActivePath(routePath(to));
      pendingTo.current = to;

      if (!isVisible) {
        finishTransition(to);
        return;
      }

      setIsVisible(false);
    },
    [finishTransition, isVisible, location.pathname, location.search],
  );

  const onExitComplete = useCallback(() => {
    if (!pendingTo.current) return;
    finishTransition(pendingTo.current);
  }, [finishTransition]);

  useEffect(() => {
    if (!pendingTo.current) {
      setIsVisible(true);
      setActivePath(location.pathname);
    }
  }, [location.pathname]);

  const navValue = useMemo(
    () => ({ navigateWithTransition, activePath }),
    [navigateWithTransition, activePath],
  );

  const animationValue = useMemo(
    () => ({ isVisible, onExitComplete }),
    [isVisible, onExitComplete],
  );

  return (
    <PageTransitionContext.Provider value={navValue}>
      <PageTransitionAnimationContext.Provider value={animationValue}>
        {children}
      </PageTransitionAnimationContext.Provider>
    </PageTransitionContext.Provider>
  );
}
