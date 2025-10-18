import { describe, expect, it } from "vitest";
import { parseCsv, splitCsvLine } from "../routes/bulk";

describe("bulk CSV parsing", () => {
	it("parses basic two column csv", () => {
		const rows = parseCsv("original,target\nhttps://a.com,https://b.com");
		expect(rows).toHaveLength(1);
		expect(rows[0].original).toBe("https://a.com");
		expect(rows[0].target).toBe("https://b.com");
	});

	it("accepts alternative header names", () => {
		const rows = parseCsv("original_url,target_url\nA,B");
		expect(rows).toHaveLength(1);
		expect(rows[0].original).toBe("A");
		expect(rows[0].target).toBe("B");
	});

	it("handles quoted commas", () => {
		const rows = parseCsv(
			'original,target\n"https://a.com?x=1,2","https://b.com?x=1"',
		);
		expect(rows[0].original).toBe("https://a.com?x=1,2");
	});

	it("throw on missing headers", () => {
		expect(() => parseCsv("foo,bar\n1,2")).toThrow(/Header must include/);
	});
});

describe("splitCsvLine edge cases", () => {
	it("supports escaped quotes", () => {
		const parts = splitCsvLine('"a""b",c');
		expect(parts[0]).toBe('a"b');
		expect(parts[1]).toBe("c");
	});
});
