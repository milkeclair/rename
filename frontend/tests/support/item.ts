import type { Item } from "../../src/app/rename/model/types";

export const item = (issue = ""): Item => ({
	source: "C:/in/a.txt",
	destination: "C:/out/0001.txt",
	name: "0001.txt",
	issue,
});
