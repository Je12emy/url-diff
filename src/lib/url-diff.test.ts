import { describe, expect, it } from "vitest";
import { diffUrls } from "./url-diff";

describe("diffUrls param comparison", () => {
	it("detects added param", () => {
		const result = diffUrls("https://a.com/?a=1", "https://a.com/?a=1&b=2");
		expect(result).not.toBeNull();
		if (!result) return;
		const b = result.paramComparisons.find((p) => p.key === "b");
		expect(b).toMatchObject({
			originalValue: null,
			targetValue: "2",
			isDifferent: true,
		});
	});

	it("detects removed param", () => {
		const result = diffUrls("https://a.com/?a=1&b=2", "https://a.com/?a=1");
		expect(result).not.toBeNull();
		if (!result) return;
		const b = result.paramComparisons.find((p) => p.key === "b");
		expect(b).toMatchObject({
			originalValue: "2",
			targetValue: null,
			isDifferent: true,
		});
	});

	it("detects modified param", () => {
		const result = diffUrls("https://a.com/?a=1", "https://a.com/?a=2");
		expect(result).not.toBeNull();
		if (!result) return;
		const a = result.paramComparisons.find((p) => p.key === "a");
		expect(a).toMatchObject({
			originalValue: "1",
			targetValue: "2",
			isDifferent: true,
		});
	});

	it("preserves empty string values", () => {
		const result = diffUrls("https://a.com/?a=", "https://a.com/?a=");
		expect(result).not.toBeNull();
		if (!result) return;
		const a = result.paramComparisons.find((p) => p.key === "a");
		expect(a).toMatchObject({
			originalValue: "",
			targetValue: "",
			isDifferent: false,
		});
	});

	it("compares empty vs non-empty", () => {
		const result = diffUrls("https://a.com/?a=", "https://a.com/?a=x");
		expect(result).not.toBeNull();
		if (!result) return;
		const a = result.paramComparisons.find((p) => p.key === "a");
		expect(a).toMatchObject({
			originalValue: "",
			targetValue: "x",
			isDifferent: true,
		});
	});
});
