import { createRoot } from "react-dom/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "../../src/app/mount";

vi.mock("react-dom/client", () => ({ createRoot: vi.fn() }));
vi.mock("../../src/app/App", () => ({ default: () => null }));
beforeEach(() => {
	vi.clearAllMocks();
	document.body.innerHTML = "";
});
describe("main", () => {
	it("rootがなければ起動エラーにする", () => {
		expect(mount).toThrow("アプリの表示先がありません");
		expect(createRoot).not.toHaveBeenCalled();
	});
	it("指定rootにアプリを描画する", () => {
		const container = document.createElement("div");
		container.id = "root";
		document.body.append(container);
		const render = vi.fn();
		vi.mocked(createRoot).mockReturnValue({ render, unmount: vi.fn() });
		mount();
		expect(createRoot).toHaveBeenCalledExactlyOnceWith(container);
		expect(render).toHaveBeenCalledTimes(1);
	});
});
