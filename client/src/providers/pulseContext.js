import { createContext } from "react";

// { isBusy, open } for AskPulseButton on the pages with numbers. Everywhere else null: Pulse cannot be asked there
export const PulseContext = createContext(null);
