"use client";
import { useSyncExternalStore } from "react";
import { type Framework, frameworkNames, frameworkStorageKey } from "./framework";

const listeners = new Set<() => void>();
let memory: Framework | undefined;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

function read(): Framework {
  if (memory) return memory;
  for (const store of ["sessionStorage", "localStorage"] as const) {
    try {
      const value = window[store].getItem(frameworkStorageKey);
      const match = frameworkNames.find(
        (name) => name === value || name.toLowerCase().replace(/\s+/g, "-") === value,
      );
      if (match) return match;
    } catch {}
  }
  return "React";
}

function set(name: Framework) {
  memory = name;
  for (const store of ["sessionStorage", "localStorage"] as const) {
    try {
      window[store].setItem(frameworkStorageKey, name);
    } catch {}
  }
  for (const listener of listeners) listener();
}

/** The site's framework choice, shared with the docs tabs. Blocked storage keeps it in memory. */
export function useFramework(): [Framework, (name: Framework) => void] {
  return [useSyncExternalStore(subscribe, read, () => "React"), set];
}
