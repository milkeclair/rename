import { Events } from "@wailsio/runtime";

export function subscribeToFiles(
	onDrop: (paths: string[]) => void,
): () => void {
	return Events.On("rename:files-dropped", (event) => {
		const paths: unknown = event.data;

		if (
			Array.isArray(paths) &&
			paths.every((path: unknown) => typeof path === "string")
		) {
			onDrop(paths);
		}
	});
}
