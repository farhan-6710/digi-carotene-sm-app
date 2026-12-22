import { vi } from "vitest";

// The parts of a browser that the login uses: storage, events, the address and locks between tabs
export function fakeBrowser(href = "http://localhost:5173/") {
  const saved = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, String(value)),
    removeItem: (key) => saved.delete(key),
  });

  const page = new EventTarget();
  page.location = { href, origin: new URL(href).origin };
  page.history = {
    state: null,
    replaceState: (_state, _title, address) => {
      page.location.href = String(address);
    },
  };
  vi.stubGlobal("window", page);

  // One at a time, as navigator.locks does for all tabs of a site
  let queue = Promise.resolve();
  vi.stubGlobal("navigator", {
    locks: {
      request: (_name, work) => {
        const result = queue.then(work);
        queue = result.catch(() => {});
        return result;
      },
    },
  });
}

export function makeSession(name, expiresInSeconds) {
  return {
    access_token: `${name}-token`,
    refresh_token: `${name}-refresh`,
    expires_in: expiresInSeconds,
    user: { id: "user-1", email: "a@b.co" },
  };
}
