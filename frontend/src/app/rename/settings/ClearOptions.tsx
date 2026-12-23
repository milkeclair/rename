import { useId } from "react";
import { Button } from "../Button";
import styles from "./ClearOptions.module.css";
import type { ResetSettings } from "./useResetSettings";

export function ClearOptions({
	settings,
	onChange,
	message,
	disabled,
}: {
	settings: ResetSettings;
	onChange: (settings: ResetSettings) => void;
	message: string;
	disabled: boolean;
}) {
	const panelId = useId();

	return (
		<>
			<Button
				className={styles.trigger}
				aria-label="クリアのオプション"
				popoverTarget={panelId}
				disabled={disabled}
			>
				<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
					<path
						d="m4 6 4 4 4-4"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</Button>
			<fieldset
				id={panelId}
				popover="auto"
				className={styles.panel}
				aria-label="リセット項目"
			>
				<label className={styles.option}>
					<input
						type="checkbox"
						checked={settings.start}
						disabled={disabled}
						onChange={(event) =>
							onChange({ ...settings, start: event.target.checked })
						}
					/>
					開始番号を1に戻す
				</label>
				<label className={styles.option}>
					<input
						type="checkbox"
						checked={settings.outputDir}
						disabled={disabled}
						onChange={(event) =>
							onChange({ ...settings, outputDir: event.target.checked })
						}
					/>
					出力先の指定を解除する
				</label>
				{message && (
					<p className={styles.message} role="status">
						{message}
					</p>
				)}
			</fieldset>
		</>
	);
}
