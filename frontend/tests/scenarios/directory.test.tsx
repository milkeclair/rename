import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/app/App";
import { chooseParent } from "../../src/app/rename/backend/chooseParent";
import { execute } from "../../src/app/rename/backend/execute";
import { inspectChildren } from "../../src/app/rename/backend/inspectChildren";
import { preview } from "../../src/app/rename/backend/preview";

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
const rowCount = 5;
beforeEach(() => localStorage.clear());
afterEach(() => localStorage.clear());

function setupFolders() {
	vi.mocked(chooseParent).mockResolvedValue("C:/parent");
	vi.mocked(inspectChildren).mockResolvedValue([
		entry("2.jpg", { directory: "C:/parent/2" }),
		entry("1.jpg", { directory: "C:/parent/2" }),
		entry("2.jpg", { directory: "C:/parent/1" }),
		entry("1.jpg", { directory: "C:/parent/1" }),
	]);
	vi.mocked(preview).mockImplementation(async (request) => ({
		items: request.paths.map((source, index) => ({
			source,
			destination: `${request.outputDir}/${request.start + index}.jpg`,
			name: `${request.start + index}.jpg`,
			issue: "",
		})),
		issue: "",
	}));
	vi.mocked(execute).mockImplementation(async (request) => ({
		items: request.paths.map((source, index) => ({
			source,
			destination: `${request.outputDir}/${request.start + index}.jpg`,
			currentPath: `${request.outputDir}/${request.start + index}.jpg`,
			status: "done",
			issue: "",
		})),
		issue: "",
	}));
}

describe("親フォルダから通し番号へのリネーム", () => {
	it("子フォルダ順で取り込み、指定した出力先へ1〜4の連番を適用する", async () => {
		setupFolders();
		render(<App />);
		fireEvent.change(screen.getByLabelText("連番形式"), {
			target: { value: "{番号}" },
		});
		fireEvent.change(screen.getByLabelText("出力先フォルダ"), {
			target: { value: "D:/chosen" },
		});
		fireEvent.click(screen.getByRole("button", { name: "親フォルダから追加" }));
		await waitFor(() =>
			expect(screen.getAllByRole("row")).toHaveLength(rowCount),
		);
		expect(screen.getByRole<HTMLSelectElement>("combobox").value).toBe(
			"directory",
		);
		expect(
			screen.getByLabelText<HTMLInputElement>("出力先フォルダ").value,
		).toBe("D:/chosen");
		await waitFor(() =>
			expect(
				screen
					.getByRole("button", { name: "リネーム実行" })
					.hasAttribute("disabled"),
			).toBe(false),
		);
		const paths = [
			"C:/parent/1/1.jpg",
			"C:/parent/1/2.jpg",
			"C:/parent/2/1.jpg",
			"C:/parent/2/2.jpg",
		];
		expect(preview).toHaveBeenLastCalledWith({
			paths,
			pattern: "{番号}",
			start: 1,
			outputDir: "D:/chosen",
		});
		fireEvent.click(screen.getByRole("button", { name: "リネーム実行" }));
		await screen.findByText("4件のリネームが完了しました");
		expect(execute).toHaveBeenCalledExactlyOnceWith({
			paths,
			pattern: "{番号}",
			start: 1,
			outputDir: "D:/chosen",
		});
		expect(screen.getByLabelText<HTMLInputElement>("開始番号").value).toBe("5");
	});
});
