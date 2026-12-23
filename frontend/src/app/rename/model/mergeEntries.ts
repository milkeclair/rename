import type { Entry } from "./types";

export function mergeEntries(current: Entry[], added: Entry[]): Entry[] {
	const entries = new Map(
		current.map((entry) => [entry.path.toLowerCase(), entry]),
	);

	for (const entry of added) {
		const key = entry.path.toLowerCase();

		if (!entries.has(key)) {
			entries.set(key, entry);
		}
	}

	return [...entries.values()];
}
