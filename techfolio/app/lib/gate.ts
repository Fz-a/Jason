/** Shared password gate for private spaces (/graduate, /studio, /Introduce, /py). */

/** Change your password here. */
export const GATE_PASSWORD = "1029";

const KEY = "corner-gate-unlocked-v1";

let memoryUnlocked = false;
const listeners = new Set<() => void>();

function notifyGateListeners() {
	listeners.forEach((listener) => listener());
}

/** Subscribe to lock / unlock changes across components in the same tab. */
export function subscribeGate(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

/** Whether the visitor has entered the password this browser session. */
export function isGateUnlocked(): boolean {
	if (memoryUnlocked) return true;
	if (typeof sessionStorage === "undefined") return false;
	try {
		return sessionStorage.getItem(KEY) === "1";
	} catch {
		return false;
	}
}

/** Check a candidate password. On success, remember it for the session. */
export function tryUnlockGate(candidate: string): boolean {
	if (candidate === GATE_PASSWORD) {
		memoryUnlocked = true;
		try {
			sessionStorage.setItem(KEY, "1");
		} catch {
			// ignore storage failures (e.g. private mode) — memoryUnlocked still holds state
		}
		notifyGateListeners();
		return true;
	}
	return false;
}

/** Immediately re-lock all private spaces for the current session. */
export function lockGate(): void {
	memoryUnlocked = false;
	try {
		sessionStorage.removeItem(KEY);
	} catch {
		// ignore storage failures
	}
	notifyGateListeners();
}
