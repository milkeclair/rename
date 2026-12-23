import type { Dispatch } from "react";
import { useEffect } from "react";
import type { Action, RenameState } from "../../workflow/types";
import { previewInput } from "./previewInput";

export function usePreview(workflow: RenameState, dispatch: Dispatch<Action>) {
	const {
		input,
		activity: { imports, revision },
	} = workflow;
	const editing = workflow.execution.status === "editing";

	useEffect(() => {
		if (!editing || imports > 0 || input.entries.length === 0) {
			return;
		}

		const controller = new AbortController();

		void previewInput(input).then((plan) => {
			if (!controller.signal.aborted) {
				dispatch({ type: "preview", plan, revision });
			}
		});

		return () => controller.abort();
	}, [input, imports, revision, editing, dispatch]);
}
