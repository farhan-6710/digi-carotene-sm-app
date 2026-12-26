import { createContext } from "react";

// { isBusy, open } for AskPulseButton on the pages with numbers. Null where Pulse cannot be asked
export const PulseContext = createContext(null);
