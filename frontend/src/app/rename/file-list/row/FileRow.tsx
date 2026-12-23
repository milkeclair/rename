import { useSortable } from "@dnd-kit/react/sortable";
import { Button } from "../../Button";
import type { Entry, Item, ResultItem } from "../../model/types";
import styles from "./FileRow.module.css";
import { ResultDetails } from "./ResultDetails";

const dateFormat = new Intl.DateTimeFormat("ja-JP", {
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
});
type RowProps = {
	entry: Entry;
	index: number;
	output?: { plan?: Item; result?: ResultItem };
	disabled: boolean;
	onRemove: (path: string) => void;
};

export function FileRow({
	entry,
	index,
	output: { plan, result } = {},
	disabled,
	onRemove,
}: RowProps) {
	const { ref, handleRef, isDragging } = useSortable({
		id: entry.path,
		index,
		disabled,
	});
	const issue = result?.issue || plan?.issue;

	return (
		<tr ref={ref} className={styles.row} data-dragging={isDragging}>
			<td className={styles.handleCell}>
				<Button
					className={styles.handle}
					variant="plain"
					disabled={disabled}
					aria-label={`${entry.name}を並べ替え`}
					ref={handleRef}
				>
					⠿
				</Button>
			</td>
			<td className={styles.number}>{String(index + 1).padStart(2, "0")}</td>
			<td>
				<div className={styles.filename} title={entry.name}>
					{entry.name}
				</div>
				<div className={styles.directory} title={entry.path}>
					{entry.directory}
				</div>
			</td>
			<td className={styles.created}>{dateFormat.format(entry.createdAt)}</td>
			<td>
				<div
					className={`${styles.filename} ${issue ? styles.invalid : styles.outputName}`}
					title={plan?.name}
				>
					{plan?.name || "—"}
				</div>
				{issue && <div className={styles.issue}>{issue}</div>}
				{result && <ResultDetails result={result} />}
			</td>
			<td className={styles.removeCell}>
				<Button
					className={styles.remove}
					variant="plain"
					disabled={disabled}
					onClick={() => onRemove(entry.path)}
					aria-label={`${entry.name}を一覧から除外`}
				>
					×
				</Button>
			</td>
		</tr>
	);
}
