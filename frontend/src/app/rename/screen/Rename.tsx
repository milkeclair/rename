import { ExecutionFooter } from "../execution-footer/ExecutionFooter";
import { executionFeedback } from "../execution-footer/executionFeedback";
import { FileList } from "../file-list/FileList";
import { ClearOptions } from "../settings/ClearOptions";
import { RenameSettings } from "../settings/RenameSettings";
import { ThemeToggle } from "../settings/ThemeToggle";
import styles from "./Rename.module.css";
import { useRename } from "./useRename";

export function Rename() {
	const rename = useRename();
	const { workflow } = rename;
	const locked = workflow.execution.status !== "editing";
	const canClear =
		workflow.execution.status !== "running" && workflow.activity.imports === 0;

	return (
		<main className={styles.main}>
			<ThemeToggle />
			<FileList
				entries={workflow.input.entries}
				locked={locked}
				output={{
					plan: workflow.preview ?? { items: [], issue: "" },
					result:
						workflow.execution.status === "result"
							? workflow.execution.result
							: undefined,
				}}
				toolbar={{
					sort: workflow.input.sort,
					canClear,
					canImport: !locked && workflow.activity.imports === 0,
					clearOptions: (
						<ClearOptions
							settings={rename.reset.settings}
							onChange={rename.reset.update}
							message={rename.reset.message}
							disabled={!canClear}
						/>
					),
				}}
				actions={{
					onChooseParent: rename.folders.chooseParent,
					onSort: rename.edits.setSort,
					onReorder: rename.edits.reorder,
					onRemove: rename.edits.remove,
					onClear: rename.edits.clear,
				}}
			/>
			<RenameSettings
				settings={workflow.input.settings}
				disabled={locked}
				onChange={rename.edits.setSettings}
				onChooseOutput={rename.folders.chooseOutput}
			/>
			<ExecutionFooter
				feedback={executionFeedback(workflow)}
				progress={
					workflow.execution.status === "running"
						? workflow.execution.progress
						: undefined
				}
				canExecute={rename.run.canExecute}
				onExecute={rename.run.execute}
			/>
		</main>
	);
}
