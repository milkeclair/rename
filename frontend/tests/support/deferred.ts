export function deferred<T>() {
	const callbacks: {
		resolve?: (value: T) => void;
		reject?: (reason: unknown) => void;
	} = {};
	const promise = new Promise<T>((resolve, reject) => {
		callbacks.resolve = resolve;
		callbacks.reject = reject;
	});

	return {
		promise,
		resolve: (value: T) => callbacks.resolve?.(value),
		reject: (reason: unknown) => callbacks.reject?.(reason),
	};
}
