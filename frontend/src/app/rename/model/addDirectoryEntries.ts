import type { RenameInput } from "./input";
import { mergeEntries } from "./mergeEntries";
import { sortInput } from "./sortInput";
import type { Entry } from "./types";

export function addDirectoryEntries(
	input: RenameInput,
	added: Entry[],
): RenameInput {
	if (added.length === 0) {
		return input;
	}

	return sortInput(
		{ ...input, entries: mergeEntries(input.entries, added) },
		{ field: "directory", descending: false },
	);
}
