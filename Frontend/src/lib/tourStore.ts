/**
 * Tiny external store for the guided demo walkthrough.
 *
 * The tour navigates between routes, and every route mounts its own AppShell,
 * so the open-state must live outside the route tree — otherwise the tour
 * unmounts on the first step change.
 */
import { useSyncExternalStore } from "react";

let open = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const tourStore = {
  start() {
    open = true;
    emit();
  },
  stop() {
    open = false;
    emit();
  },
};

export function useTourOpen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false,
  );
}
