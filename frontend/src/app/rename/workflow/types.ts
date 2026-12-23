import type { RenameInput } from "../model/input";
import type {
	Entry,
	Plan,
	Progress,
	Request,
	Result,
	Settings,
	Sort,
} from "../model/types";
import type { ResetSettings } from "../settings/useResetSettings";

type Execution =
	| { status: "editing" }
	| { status: "running"; progress: Progress }
	| { status: "result"; result: Result };

export type RenameState = {
	input: RenameInput;
	preview: Plan | null;
	execution: Execution;
	activity: { imports: number; revision: number };
	message: string;
};

export type InputChange =
	| { type: "settings"; settings: Settings }
	| { type: "output"; outputDir: string }
	| { type: "sort"; sort: Sort }
	| { type: "reorder"; source: string; target: string }
	| { type: "remove"; path: string };

export type ImportAction =
	| { type: "import-started"; revision: number }
	| {
			type: "imported" | "directories-imported";
			entries: Entry[];
			revision: number;
	  }
	| { type: "import-cancelled"; revision: number }
	| { type: "import-failed"; message: string; revision: number };

export type ExecutionAction =
	| { type: "started"; request: Request }
	| { type: "progress"; progress: Progress }
	| { type: "finished"; request: Request; result: Result }
	| { type: "execution-failed"; message: string; revision: number };

export type Action =
	| { type: "input"; change: InputChange; revision: number }
	| ImportAction
	| { type: "preview"; plan: Plan; revision: number }
	| ExecutionAction
	| { type: "message"; message: string }
	| { type: "clear"; reset: ResetSettings; revision: number };
