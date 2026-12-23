import type { Dispatch } from "react";
import { useRef } from "react";
import { chooseParent } from "../backend/chooseParent";
import { inspectChildren } from "../backend/inspectChildren";

import type { Action } from "../workflow/types";
import type { Interaction } from "../workflow/useInteraction";

export function useDirectoryImport(
	dispatch: Dispatch<Action>,
	interaction: Interaction,
) {
	const choosing = useRef(false);

	return async () => {
		if (interaction.locked.current || choosing.current) {
			return;
		}

		choosing.current = true;
		const signal = interaction.lifetime.current?.signal;
		dispatch({ type: "import-started", revision: interaction.invalidate() });

		try {
			await importChildren(signal, {
				dispatch,
				invalidate: interaction.invalidate,
			});
		} catch (error) {
			if (!signal?.aborted) {
				dispatch({
					type: "import-failed",
					message: error instanceof Error ? error.message : String(error),
					revision: interaction.invalidate(),
				});
			}
		} finally {
			choosing.current = false;
		}
	};
}

async function importChildren(
	signal: AbortSignal | undefined,
	{
		dispatch,
		invalidate,
	}: { dispatch: Dispatch<Action>; invalidate: Interaction["invalidate"] },
) {
	const parent = await chooseParent();

	if (signal?.aborted) {
		return;
	}

	if (!parent) {
		dispatch({
			type: "import-cancelled",
			revision: invalidate(),
		});

		return;
	}

	const entries = await inspectChildren(parent);

	if (!signal?.aborted) {
		dispatch({
			type: "directories-imported",
			entries,
			revision: invalidate(),
		});
	}
}
