import type { RenameInput } from "../model/input";
import { reorderInput } from "../model/reorderInput";
import { sortInput } from "../model/sortInput";
import type { InputChange } from "./types";

export function changeInput(
	input: RenameInput,
	change: InputChange,
): RenameInput {
	switch (change.type) {
		case "settings":
			return { ...input, settings: change.settings };
		case "output":
			return {
				...input,
				settings: { ...input.settings, outputDir: change.outputDir },
			};
		case "sort":
			return sortInput(input, change.sort);
		case "reorder":
			return reorderInput(input, {
				source: change.source,
				target: change.target,
			});
		case "remove":
			return {
				...input,
				entries: input.entries.filter((entry) => entry.path !== change.path),
			};
	}
}
