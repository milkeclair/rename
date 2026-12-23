import type { Entry } from "../../src/app/rename/model/types";

export const entry = (
	name = "a.txt",
	{ directory = "C:/in", createdAt = 1 } = {},
): Entry => ({
	path: `${directory}/${name}`,
	name,
	directory,
	createdAt,
});
