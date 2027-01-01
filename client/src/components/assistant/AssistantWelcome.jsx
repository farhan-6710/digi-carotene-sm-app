import { ArrowUpRight } from "lucide-react";

import { AssistantLogo } from "@/components/assistant/AssistantLogo";
import { ASSISTANT_NAME } from "@/constants/assistant/assistantChat";

// Before the first question: what Pulse does, and questions that fit the open page
export function AssistantWelcome({ topic, onAsk }) {
  return (
    <div className="space-y-section p-card">
      <div className="space-y-2">
        <AssistantLogo className="size-9 text-primary" />
        <h3 className="section-title">What do you want to know?</h3>
        <p className="text-muted-foreground">
          Ask about {topic.about} in your own words. {ASSISTANT_NAME} looks up the numbers and explains them.
        </p>
      </div>
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">For example</p>
        <ul className="space-y-2">
          {topic.questions.map((question) => (
            <li key={question}>
              <button
                type="button"
                onClick={() => onAsk(question)}
                className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-md border bg-card px-3.5 py-2 text-left transition-colors outline-none hover:bg-secondary hover:text-secondary-foreground focus-visible:ring-2 focus-visible:ring-primary"
              >
                {question}
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
