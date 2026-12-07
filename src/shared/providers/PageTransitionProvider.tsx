import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPath, useLocation, useNavigate, type To } from "react-router";

import {
  PageTransitionAnimationContext,
  PageTransitionContext,
  type PageTransitionAnimationValue,
  type PageTransitionContextValue,
} from "@/shared/providers/pageTransitionContext";
import { routePath } from "@/shared/utils/routePath";

function isSameRoute(pathname: string, search: string, to: To) {
  const current = routePath(createPath({ pathname, search }));
  return routePath(to) === current;
}

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);
  const [activePath, setActivePath] = useState(location.pathname);
  const pendingTo = useRef<To | null>(null);

  const finishTransition = useCallback(
    (to: To) => {
      pendingTo.current = null;
      navigate(to);
      setIsVisible(true);
    },
    [navigate],
  );

  const navigateWithTransition = useCallback(
    (to: To) => {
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

  const navValue = useMemo<PageTransitionContextValue>(
    () => ({ navigateWithTransition, activePath }),
    [navigateWithTransition, activePath],
  );

  const animationValue = useMemo<PageTransitionAnimationValue>(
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
