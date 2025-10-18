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

	it("provides nested diff when param values are URLs with different paths", () => {
		const original = "https://host.com/?redirect=https://example.com/path/one";
		const target = "https://host.com/?redirect=https://example.com/path/two";
		const result = diffUrls(original, target);
		expect(result).not.toBeNull();
		if (!result) return;
		const redirect = result.paramComparisons.find((p) => p.key === "redirect");
		expect(redirect).toBeDefined();
		if (!redirect) return;
		expect(redirect.nestedDiff).toBeDefined();
		// The nested diff should show path differences with segments of 'one' removed and 'two' added.
		// diffChars may split into smaller chunks; we look for substrings 'ne' removed and 'tw' added.
		const removedSegment = redirect.nestedDiff?.pathDifferences.find(
			(d) => d.removed && /one|ne/.test(d.value),
		);
		const addedSegment = redirect.nestedDiff?.pathDifferences.find(
			(d) => d.added && /two|tw/.test(d.value),
		);
		expect(removedSegment).toBeTruthy();
		expect(addedSegment).toBeTruthy();
	});

	it("nested diff honors identical nested URLs (no differences)", () => {
		const original = "https://host.com/?u=https://nested.com/a?x=1";
		const target = "https://host.com/?u=https://nested.com/a?x=1";
		const result = diffUrls(original, target);
		expect(result).not.toBeNull();
		if (!result) return;
		const u = result.paramComparisons.find((p) => p.key === "u");
		expect(u).toBeDefined();
		if (!u) return;
		expect(u.nestedDiff).toBeDefined();
		expect(
			u.nestedDiff?.paramComparisons.find((pc) => pc.key === "x")?.isDifferent,
		).toBe(false);
	});

	it("nested diff detects query param change inside nested URL", () => {
		const original = "https://host.com/?u=https://nested.com/a?x=1";
		const target = "https://host.com/?u=https://nested.com/a?x=2";
		const result = diffUrls(original, target);
		expect(result).not.toBeNull();
		if (!result) return;
		const u = result.paramComparisons.find((p) => p.key === "u");
		expect(u).toBeDefined();
		if (!u) return;
		expect(u.nestedDiff).toBeDefined();
		const nestedParam = u.nestedDiff?.paramComparisons.find(
			(pc) => pc.key === "x",
		);
		expect(nestedParam).toMatchObject({
			originalValue: "1",
			targetValue: "2",
			isDifferent: true,
		});
	});
});
