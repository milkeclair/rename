import { PointerActivationConstraints } from "@dnd-kit/dom";
import type { DragEndEvent } from "@dnd-kit/react";
import {
	DragDropProvider,
	KeyboardSensor,
	PointerSensor,
} from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import type { Entry, Plan, Result } from "../model/types";
import styles from "./FileList.module.css";
import { FileRow } from "./row/FileRow";
import {
	FileToolbar,
	type ToolbarActions,
	type ToolbarOptions,
} from "./toolbar/FileToolbar";

const sensors = [
	PointerSensor.configure({
		activationConstraints: [
			new PointerActivationConstraints.Distance({ value: 6 }),
		],
	}),
	KeyboardSensor,
];

type Props = {
	entries: Entry[];
	output: { plan: Plan; result?: Result };
	locked: boolean;
	toolbar: ToolbarOptions;
	actions: ToolbarActions & {
		onReorder: (source: string, target: string) => void;
		onRemove: (path: string) => void;
	};
};
export function FileList({
	entries,
	output: { plan, result },
	locked,
	toolbar,
	actions,
}: Props) {
	function handleDragEnd({ operation, canceled }: DragEndEvent) {
		const { source } = operation;

		if (!locked && !canceled && isSortable(source)) {
			const target = entries[source.index];

			if (
				target &&
				source.initialIndex !== source.index &&
				typeof source.id === "string"
			) {
				actions.onReorder(source.id, target.path);
			}
		}
	}

	return (
		<section
			className={styles.workspace}
			data-locked={locked}
			data-file-drop-target={locked ? undefined : ""}
		>
			<FileToolbar
				count={entries.length}
				disabled={locked}
				toolbar={toolbar}
				actions={actions}
			/>
			<div className={styles.scroll}>
				<DragDropProvider sensors={sensors} onDragEnd={handleDragEnd}>
					<table className={styles.table}>
						<FileHeading />
						<tbody>
							{entries.map((entry, index) => (
								<FileRow
									key={entry.path}
									entry={entry}
									index={index}
									output={{
										plan: plan.items[index],
										result: result?.items[index],
									}}
									disabled={locked}
									onRemove={actions.onRemove}
								/>
							))}
						</tbody>
					</table>
				</DragDropProvider>
			</div>
		</section>
	);
}

function FileHeading() {
	return (
		<thead>
			<tr>
				<th colSpan={2} className={styles.orderHeading}>
					順序
				</th>
				<th>元のファイル名</th>
				<th className={styles.createdHeading}>作成日時</th>
				<th>変更後のファイル名</th>
				<th aria-label="除外" />
			</tr>
		</thead>
	);
}
