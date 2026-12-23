import { initialInput } from "../model/initialInput";
import type { RenameState } from "./types";

export function initialState(): RenameState {
	return {
		input: initialInput(),
		preview: { items: [], issue: "" },
		execution: { status: "editing" },
		activity: { imports: 0, revision: 0 },
		message: "",
	};
}
