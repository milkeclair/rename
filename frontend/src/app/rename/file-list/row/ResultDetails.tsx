import { completed } from "../../execution/completed";
import type { ResultItem } from "../../model/types";
import styles from "./FileRow.module.css";

const STATUS_LABELS: Record<string, string> = {
	done: "完了",
	unchanged: "変更なし",
	pending: "未処理",
	failed: "失敗",
	partial: "元ファイルが残っています",
};

export function ResultDetails({ result }: { result: ResultItem }) {
	const label = STATUS_LABELS[result.status] ?? result.status;

	return (
		<>
			<div className={styles.resultStatus} data-status={result.status}>
				{label}
			</div>
			{!completed(result.status) && (
				<div className={styles.resultPath} title={result.currentPath}>
					現在：{result.currentPath}
				</div>
			)}
			{result.status === "partial" && (
				<div className={styles.resultPath}>出力先：{result.destination}</div>
			)}
		</>
	);
}
