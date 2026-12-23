import { Events } from "@wailsio/runtime";
import type { Progress } from "../model/types";

import { parseProgress } from "./parseProgress";

export function subscribeToProgress(
	onProgress: (progress: Progress) => void,
): () => void {
	return Events.On("rename:progress", (event) => {
		const progress = parseProgress(event.data);

		if (progress) {
			onProgress(progress);
		}
	});
}
