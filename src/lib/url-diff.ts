import * as Diff from "diff";
import { decode } from "punycode";

export interface PathDifference {
	value: string;
	added?: boolean;
	removed?: boolean;
}

export interface ParamComparison {
	key: string;
	originalValue: string | null;
	targetValue: string | null;
	isDifferent: boolean;
}

export interface URLDiffResult {
	pathDifferences: PathDifference[];
	paramComparisons: ParamComparison[];
}

export function diffUrls(
	originalUrl: string,
	targetUrl: string,
): URLDiffResult | null {
	try {
		const original = new URL(decodeURIComponent(originalUrl));
		const target = new URL(decodeURIComponent(targetUrl));

		const pathDifferences = Diff.diffChars(original.pathname, target.pathname);

		const originalParams = new Map<string, string>();
		original.searchParams.forEach((value, key) => {
			originalParams.set(key, value);
		});

		const targetParams = new Map<string, string>();
		target.searchParams.forEach((value, key) => {
			targetParams.set(key, value);
		});

		const allKeys = new Set([...originalParams.keys(), ...targetParams.keys()]);

		const paramComparisons: ParamComparison[] = Array.from(allKeys).map(
			(key) => {
				// Preserve empty strings explicitly; only use null when key absent.
				const originalValue = originalParams.has(key)
					? (originalParams.get(key) ?? "")
					: null;
				const targetValue = targetParams.has(key)
					? (targetParams.get(key) ?? "")
					: null;
				return {
					key,
					originalValue,
					targetValue,
					isDifferent: originalValue !== targetValue,
				};
			},
		);

		return {
			pathDifferences,
			paramComparisons,
		};
	} catch (error) {
		// If URLs are invalid, return null
		console.error("Invalid URL provided:", error);
		return null;
	}
}
