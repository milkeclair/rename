import { useReducer } from "react";
import { canExecute } from "../execution/canExecute";
import { useExecution } from "../execution/useExecution";
import { usePreview } from "../file-list/preview/usePreview";
import { useDirectoryImport } from "../file-list/useDirectoryImport";
import { useFileImport } from "../file-list/useFileImport";
import type { Settings, Sort } from "../model/types";
import { useOutputDirectory } from "../settings/useOutputDirectory";
import { useResetSettings } from "../settings/useResetSettings";
import { initialState } from "../workflow/initialState";
import { reducer } from "../workflow/reducer";
import type { InputChange } from "../workflow/types";
import { useInteraction } from "../workflow/useInteraction";

export function useRename() {
	const [workflow, dispatch] = useReducer(reducer, undefined, initialState);
	const interaction = useInteraction();
	const reset = useResetSettings();
	const execute = useExecution(workflow, {
		dispatch,
		interaction: interaction,
	});
	const chooseOutput = useOutputDirectory(dispatch, interaction);

	const chooseParent = useDirectoryImport(dispatch, interaction);

	useFileImport(dispatch, interaction);
	usePreview(workflow, dispatch);

	function edit(change: InputChange) {
		if (!interaction.locked.current) {
			dispatch({ type: "input", change, revision: interaction.invalidate() });
		}
	}

	function clear() {
		const executing =
			interaction.locked.current && workflow.execution.status !== "result";

		if (!executing && workflow.activity.imports === 0) {
			interaction.locked.current = false;
			dispatch({
				type: "clear",
				reset: reset.settings,
				revision: interaction.invalidate(),
			});
		}
	}

	return {
		workflow,
		reset,
		run: { canExecute: canExecute(workflow), execute },
		folders: { chooseOutput, chooseParent },
		edits: {
			clear,
			setSettings: (settings: Settings) => edit({ type: "settings", settings }),
			setSort: (sort: Sort) => edit({ type: "sort", sort }),
			reorder: (source: string, target: string) =>
				edit({ type: "reorder", source, target }),
			remove: (path: string) => edit({ type: "remove", path }),
		},
	};
}
