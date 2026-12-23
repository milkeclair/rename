import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

export function mount() {
	const container = document.getElementById("root");

	if (!container) {
		throw new Error("アプリの表示先がありません");
	}

	createRoot(container).render(
		<React.StrictMode>
			<App />
		</React.StrictMode>,
	);
}
