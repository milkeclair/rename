import type { RenameInput } from "./input";

export function reorderInput(
	input: RenameInput,
	{ source, target }: { source: string; target: string },
): RenameInput {
	const from = input.entries.findIndex((entry) => entry.path === source);
	const to = input.entries.findIndex((entry) => entry.path === target);

	if (from < 0 || to < 0 || from === to) {
		return input;
	}

	const entries = [...input.entries];
	const [entry] = entries.splice(from, 1);
	entries.splice(to, 0, entry);

	return { ...input, entries, sort: { ...input.sort, field: "manual" } };
}
