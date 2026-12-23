import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/app/App";
import { chooseOutput } from "../../src/app/rename/backend/chooseOutput";
import { execute } from "../../src/app/rename/backend/execute";
import { inspect } from "../../src/app/rename/backend/inspect";
import { preview } from "../../src/app/rename/backend/preview";
import { subscribeToFiles } from "../../src/app/rename/backend/subscribeToFiles";

import { entry } from "../support/entry";

vi.mock("../../src/app/rename/backend/inspect", () => ({ inspect: vi.fn() }));
vi.mock("../../src/app/rename/backend/inspectChildren", () => ({
	inspectChildren: vi.fn(),
}));
vi.mock("../../src/app/rename/backend/chooseParent", () => ({
	chooseParent: vi.fn(),
}));
vi.mock("../../src/app/rename/backend/preview", () => ({ preview: vi.fn() }));
vi.mock("../../src/app/rename/backend/execute", () => ({ execute: vi.fn() }));
vi.mock("../../src/app/rename/backend/chooseOutput", () => ({
	chooseOutput: vi.fn(),
}));
vi.mock("../../src/app/rename/backend/subscribeToFiles", () => ({
	subscribeToFiles: vi.fn(() => vi.fn()),
}));
vi.mock("../../src/app/rename/backend/subscribeToProgress", () => ({
	subscribeToProgress: vi.fn(() => vi.fn()),
}));
const rowCount = 3;
beforeEach(() => localStorage.clear());
afterEach(() => localStorage.clear());

function setupFiles() {
	const digits = 4;
	vi.mocked(chooseOutput).mockResolvedValue("D:/out");
	vi.mocked(inspect).mockResolvedValue([
		entry("b.txt", { directory: "C:/in", createdAt: 1 }),
		entry("a.txt", { directory: "C:/in", createdAt: 2 }),
	]);
	vi.mocked(preview).mockImplementation(async (request) => ({
		items: request.paths.map((source, index) => ({
			source,
			destination: `${request.outputDir}/${String(request.start + index).padStart(digits, "0")}.txt`,
			name: `${String(request.start + index).padStart(digits, "0")}.txt`,
			issue: "",
		})),
		issue: "",
	}));
	vi.mocked(execute).mockImplementation(async (request) => ({
		items: request.paths.map((source, index) => ({
			source,
			destination: `${request.outputDir}/${index + 1}.txt`,
			currentPath: `${request.outputDir}/${index + 1}.txt`,
			status: "done",
			issue: "",
		})),
		issue: "",
	}));
}

describe("入力から実行と次番号まで", () => {
	it.each(["選択", "直接入力"])(
		"%sした出力先・指定順・実行結果を保持して次番号へ進む",
		async (method) => {
			setupFiles();
			render(<App />);

			await setOutput(method);
			await dropFiles();
			fireEvent.change(screen.getByRole("combobox"), {
				target: { value: "created" },
			});
			await waitFor(() =>
				expect(
					screen
						.getByRole("button", { name: "リネーム実行" })
						.hasAttribute("disabled"),
				).toBe(false),
			);
			fireEvent.click(screen.getByRole("button", { name: "リネーム実行" }));
			await screen.findByText("2件のリネームが完了しました");
			expect(execute).toHaveBeenCalledWith({
				paths: ["C:/in/b.txt", "C:/in/a.txt"],
				pattern: "{番号:0000}",
				start: 1,
				outputDir: "D:/out",
			});
			expect(screen.getByLabelText("開始番号").getAttribute("value")).toBe("3");
			expect(screen.getByText("0001.txt")).toBeDefined();
			fireEvent.click(screen.getByRole("button", { name: "クリア" }));
			expect(screen.getAllByRole("row")).toHaveLength(1);
			expect(
				screen.getByLabelText("出力先フォルダ").getAttribute("value"),
			).toBe("");
			expect(screen.getByLabelText("開始番号").getAttribute("value")).toBe("1");
		},
	);
});

describe("クリアのオプションからクリアまで", () => {
	it.each([
		{ start: true, outputDir: true },
		{ start: true, outputDir: false },
		{ start: false, outputDir: true },
		{ start: false, outputDir: false },
	])("選択した項目だけリセットし再起動後も設定を保持する: %j", (reset) => {
		const app = render(<App />);
		fireEvent.change(screen.getByLabelText("開始番号"), {
			target: { value: "24" },
		});
		fireEvent.change(screen.getByLabelText("出力先フォルダ"), {
			target: { value: "D:/out" },
		});
		fireEvent.click(screen.getByRole("button", { name: "クリアのオプション" }));

		if (!reset.start) {
			fireEvent.click(screen.getByLabelText("開始番号を1に戻す"));
		}

		if (!reset.outputDir) {
			fireEvent.click(screen.getByLabelText("出力先の指定を解除する"));
		}

		fireEvent.click(screen.getByRole("button", { name: "クリア" }));
		expect(screen.getByLabelText("開始番号").getAttribute("value")).toBe(
			reset.start ? "1" : "24",
		);
		expect(screen.getByLabelText("出力先フォルダ").getAttribute("value")).toBe(
			reset.outputDir ? "" : "D:/out",
		);
		expect(screen.getAllByRole("row")).toHaveLength(1);
		app.unmount();
		render(<App />);
		const start = screen.getByLabelText<HTMLInputElement>("開始番号を1に戻す");
		const outputDir = screen.getByLabelText<HTMLInputElement>(
			"出力先の指定を解除する",
		);
		expect(start.checked).toBe(reset.start);
		expect(outputDir.checked).toBe(reset.outputDir);
	});
});

async function setOutput(method: string) {
	if (method === "選択") {
		fireEvent.click(screen.getByRole("button", { name: "選択" }));
	} else {
		fireEvent.change(screen.getByLabelText("出力先フォルダ"), {
			target: { value: "D:/out" },
		});
	}

	await waitFor(() =>
		expect(screen.getByLabelText("出力先フォルダ").getAttribute("value")).toBe(
			"D:/out",
		),
	);
}

async function dropFiles() {
	const drop = vi.mocked(subscribeToFiles).mock.calls[0]?.[0];

	if (!drop) {
		throw new Error("D&D購読がありません");
	}

	await act(async () => drop(["C:/in"]));
	await waitFor(() =>
		expect(screen.getAllByRole("row")).toHaveLength(rowCount),
	);
	expect(screen.getAllByRole("row")[1].textContent).toContain("a.txt");
}
