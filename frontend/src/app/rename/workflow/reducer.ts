import { inputAfterExecution } from "../execution/result";
import { addDirectoryEntries } from "../model/addDirectoryEntries";
import { addEntries } from "../model/addEntries";
import { changeInput } from "./changeInput";
import type {
	Action,
	ExecutionAction,
	ImportAction,
	RenameState,
} from "./types";

export function reducer(workflow: RenameState, action: Action): RenameState {
	switch (action.type) {
		case "input":
			return workflow.execution.status === "editing"
				? {
						...workflow,
						input: changeInput(workflow.input, action.change),
						preview: null,
						activity: { ...workflow.activity, revision: action.revision },
					}
				: workflow;
		case "import-started":
		case "imported":
		case "directories-imported":
		case "import-cancelled":
		case "import-failed":
			return reduceImport(workflow, action);
		case "preview":
			return action.revision === workflow.activity.revision &&
				workflow.execution.status === "editing"
				? { ...workflow, preview: action.plan }
				: workflow;
		case "started":
		case "progress":
		case "finished":
		case "execution-failed":
			return reduceExecution(workflow, action);
		case "message":
			return { ...workflow, message: action.message };
		case "clear":
			return {
				...workflow,
				input: {
					...workflow.input,
					entries: [],
					settings: {
						...workflow.input.settings,
						start: action.reset.start ? "1" : workflow.input.settings.start,
						outputDir: action.reset.outputDir
							? ""
							: workflow.input.settings.outputDir,
					},
				},
				execution: { status: "editing" },
				preview: { items: [], issue: "" },
				message: "",
				activity: { ...workflow.activity, revision: action.revision },
			};
	}
}

function reduceImport(
	workflow: RenameState,
	action: ImportAction,
): RenameState {
	switch (action.type) {
		case "import-started":
			return {
				...workflow,
				activity: {
					imports: workflow.activity.imports + 1,
					revision: action.revision,
				},
				preview: null,
				message: "",
			};
		case "imported":
		case "directories-imported":
			return {
				...workflow,
				input:
					action.type === "directories-imported"
						? addDirectoryEntries(workflow.input, action.entries)
						: addEntries(workflow.input, action.entries),
				activity: {
					imports: workflow.activity.imports - 1,
					revision: action.revision,
				},
				preview: null,

				message: importMessage(action),
			};
		case "import-cancelled":
			return {
				...workflow,
				activity: {
					imports: workflow.activity.imports - 1,
					revision: action.revision,
				},
			};
		case "import-failed":
			return {
				...workflow,
				activity: {
					imports: workflow.activity.imports - 1,
					revision: action.revision,
				},
				message: action.message,
			};
	}
}

function reduceExecution(
	workflow: RenameState,
	action: ExecutionAction,
): RenameState {
	switch (action.type) {
		case "started":
			return {
				...workflow,
				message: "",
				execution: {
					status: "running",
					progress: {
						completed: 0,
						total: action.request.paths.length,
						name: "",
					},
				},
			};
		case "progress":
			return workflow.execution.status === "running"
				? {
						...workflow,
						execution: { status: "running", progress: action.progress },
					}
				: workflow;
		case "finished":
			return {
				...workflow,
				input: inputAfterExecution(workflow.input, action),
				execution: { status: "result", result: action.result },
			};
		case "execution-failed":
			return {
				...workflow,
				execution: { status: "editing" },
				preview: null,
				message: action.message,
				activity: { ...workflow.activity, revision: action.revision },
			};
	}
}

function importMessage(
	action: Extract<Action, { type: "imported" | "directories-imported" }>,
) {
	if (action.entries.length) {
		return "";
	}

	return action.type === "directories-imported"
		? "子フォルダの直下に追加できるファイルがありません。"
		: "追加できるファイルがありません。フォルダの直下だけが対象です。";
}
