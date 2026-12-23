import type { Dispatch } from "react";
import { useEffect } from "react";
import { execute } from "../backend/execute";
import { subscribeToProgress } from "../backend/subscribeToProgress";

import type { Action, RenameState } from "../workflow/types";
import type { Interaction } from "../workflow/useInteraction";
import { canExecute } from "./canExecute";
import { requestFor } from "./request";

export function useExecution(
	workflow: RenameState,
	{
		dispatch,
		interaction,
	}: { dispatch: Dispatch<Action>; interaction: Interaction },
) {
	useEffect(
		() =>
			subscribeToProgress((progress) =>
				dispatch({ type: "progress", progress }),
			),
		[dispatch],
	);

	return async () => {
		const current = workflow.activity.revision === interaction.revision.current;

		if (!canExecute(workflow) || !current || interaction.locked.current) {
			return;
		}

		interaction.locked.current = true;
		const signal = interaction.lifetime.current?.signal;
		const request = requestFor(workflow.input);
		dispatch({ type: "started", request });

		try {
			const result = await execute(request);

			if (!signal?.aborted) {
				dispatch({ type: "finished", request, result });
			}
		} catch (error) {
			if (!signal?.aborted) {
				interaction.locked.current = false;
				dispatch({
					type: "execution-failed",
					message: error instanceof Error ? error.message : String(error),
					revision: interaction.invalidate(),
				});
			}
		}
	};
}
