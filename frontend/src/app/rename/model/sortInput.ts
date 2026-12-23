import type { RenameInput } from "./input";
import { sorted } from "./sorted";
import type { Sort } from "./types";

export function sortInput(input: RenameInput, sort: Sort): RenameInput {
	return { ...input, sort, entries: sorted(input.entries, sort) };
}
