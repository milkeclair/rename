import type { ReactNode } from "react";
import { Button } from "../../Button";
import type { Sort } from "../../model/types";
import styles from "./FileToolbar.module.css";

export type ToolbarOptions = {
	sort: Sort;
	canClear: boolean;
	canImport: boolean;
	clearOptions?: ReactNode;
};
export type ToolbarActions = {
	onChooseParent: () => Promise<void>;
	onSort: (sort: Sort) => void;
	onClear: () => void;
};
export function FileToolbar({
	count,
	disabled,
	toolbar: { sort, canClear, canImport, clearOptions },
	actions: { onSort, onClear, onChooseParent },
}: {
	count: number;
	disabled: boolean;
	toolbar: ToolbarOptions;
	actions: ToolbarActions;
}) {
	function handleSort(value: string) {
		switch (value) {
			case "name":
			case "created":
			case "directory":
			case "manual":
				onSort({ ...sort, field: value });
		}
	}

	return (
		<div className={styles.toolbar}>
			<span className={styles.count}>
				{count}
				<small>ファイル</small>
			</span>
			<Button
				disabled={disabled || !canImport}
				onClick={() => {
					void onChooseParent();
				}}
			>
				親フォルダから追加
			</Button>
			<div className={styles.sort}>
				<label htmlFor="sort">並び順</label>
				<select
					id="sort"
					value={sort.field}
					disabled={disabled}
					onChange={(event) => handleSort(event.target.value)}
				>
					<option value="name">ファイル名</option>
					<option value="directory">フォルダ順</option>
					<option value="created">作成日時</option>
					<option value="manual">手動順</option>
				</select>
				<Button
					disabled={disabled || sort.field === "manual"}
					onClick={() => onSort({ ...sort, descending: !sort.descending })}
				>
					{sort.descending ? "↓ 降順" : "↑ 昇順"}
				</Button>
			</div>
			<div className={styles.clearActions}>
				<Button variant="danger" disabled={!canClear} onClick={onClear}>
					クリア
				</Button>
				{clearOptions}
			</div>
		</div>
	);
}
