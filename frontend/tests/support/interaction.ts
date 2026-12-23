import { vi } from "vitest";

export const interaction = () => ({
	revision: { current: 0 },
	locked: { current: false },
	lifetime: { current: new AbortController() },
	invalidate: vi.fn(() => 1),
});
