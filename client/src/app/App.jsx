import { domMax, LazyMotion, MotionConfig } from "framer-motion";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router";

import { queryClient } from "@/lib/queryClient";
import { AuthProvider } from "@/providers/AuthProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import { router } from "@/app/router";

// What every page needs around it. Each part has one job:
// MotionConfig: people who ask for less motion get less. LazyMotion: the animations of the small `m` elements.
// QueryClientProvider: the data from the server. AuthProvider: who is signed in. ThemeProvider: light or dark
function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domMax} strict>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ThemeProvider>
              <RouterProvider router={router} />
              <Toaster position="top-center" />
            </ThemeProvider>
          </AuthProvider>
        </QueryClientProvider>
      </LazyMotion>
    </MotionConfig>
  );
}

export default App;
