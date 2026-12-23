import type { RenameInput } from "./input";
import { mergeEntries } from "./mergeEntries";
import { sorted } from "./sorted";
import type { Entry } from "./types";

export function addEntries(input: RenameInput, added: Entry[]): RenameInput {
	const entries = sorted(mergeEntries(input.entries, added), input.sort);
	const settings =
		input.settings.outputDir === "" && added[0]
			? { ...input.settings, outputDir: added[0].directory }
			: input.settings;

	return { ...input, entries, settings };
}
