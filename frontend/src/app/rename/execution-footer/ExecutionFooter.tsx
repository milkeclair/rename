import { Button } from "../Button";
import type { Progress } from "../model/types";
import styles from "./ExecutionFooter.module.css";
import type { Feedback } from "./feedback";

export function ExecutionFooter({
	feedback,
	progress,
	canExecute,
	onExecute,
}: {
	feedback: Feedback;
	progress?: Progress;
	canExecute: boolean;
	onExecute: () => Promise<void>;
}) {
	return (
		<footer className={styles.footer}>
			<div className={styles.feedback} aria-live="polite">
				{progress ? (
					<>
						<progress value={progress.completed} max={progress.total || 1} />
						<span>
							{progress.completed} / {progress.total} 件
						</span>
					</>
				) : (
					<span className={feedback.tone ? styles[feedback.tone] : undefined}>
						{feedback.text}
					</span>
				)}
			</div>
			<Button
				variant="primary"
				disabled={!canExecute}
				onClick={() => {
					void onExecute();
				}}
			>
				{progress ? "実行中…" : "リネーム実行"}
			</Button>
		</footer>
	);
}
