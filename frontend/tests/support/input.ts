import { entry } from "./entry";

export const input = () => ({
	entries: [entry()],
	sort: { field: "name" as const, descending: false },
	settings: { pattern: "{番号:0000}", start: "1", outputDir: "C:/out" },
});
