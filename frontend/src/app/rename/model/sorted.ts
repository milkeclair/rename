import type { Entry, Sort } from "./types";

const collator = new Intl.Collator("ja", {
	numeric: true,
	sensitivity: "base",
});

export function sorted(entries: Entry[], sort: Sort): Entry[] {
	if (sort.field === "manual") {
		return entries;
	}

	return [...entries].sort((left, right) => {
		const directoryOrder =
			sort.field === "directory" && left.directory !== right.directory
				? collator.compare(left.directory, right.directory) ||
					(left.directory < right.directory ? -1 : 1)
				: 0;
		const comparison =
			directoryOrder ||
			(sort.field === "created"
				? left.createdAt - right.createdAt
				: collator.compare(left.name, right.name));
		const order =
			comparison === 0 ? collator.compare(left.path, right.path) : comparison;

		return sort.descending ? -order : order;
	});
}
