import type { RenameState } from "../../src/app/rename/workflow/types";
import { input } from "./input";
import { item } from "./item";

export const workflow = (): RenameState => ({
	input: input(),
	preview: { items: [item()], issue: "" },
	execution: { status: "editing" },
	activity: { imports: 0, revision: 0 },
	message: "",
});
