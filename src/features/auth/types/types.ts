export type AuthRedirectInput = {
  requestedPath: string | null | undefined;
  homePath: string;
  isTeam: boolean;
  isClient: boolean;
};

/** `location.state` set by route guards when they bounce to `/auth`. */
export type AuthLocationState = {
  from?: { pathname?: string; search?: string };
} | null;
