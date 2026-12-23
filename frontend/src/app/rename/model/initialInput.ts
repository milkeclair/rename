import type { RenameInput } from "./input";

export function initialInput(): RenameInput {
	return {
		entries: [],
		sort: { field: "name", descending: false },
		settings: { pattern: "{番号:0000}", start: "1", outputDir: "" },
	};
}
