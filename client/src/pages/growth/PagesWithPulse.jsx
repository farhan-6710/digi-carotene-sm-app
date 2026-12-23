import { Outlet } from "react-router";

import { AssistantLauncher } from "@/components/assistant/AssistantLauncher";

// The social media and ads pages, the client report and the connected accounts, with the button that opens Pulse
export function PagesWithPulse() {
  return (
    <>
      {/* Space for the button of Pulse, so it never hides the end of a page */}
      <div className="pb-20 md:pb-16">
        <Outlet />
      </div>
      <AssistantLauncher />
    </>
  );
}
