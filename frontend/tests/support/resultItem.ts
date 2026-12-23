import type { ResultItem } from "../../src/app/rename/model/types";

import { item } from "./item";

export const resultItem = (status = "done"): ResultItem => ({
	...item(),
	currentPath: "C:/out/0001.txt",
	status,
});
