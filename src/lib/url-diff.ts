import * as Diff from "diff";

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
	/** If both originalValue and targetValue are themselves valid URLs, this provides a diff between them. */
	nestedDiff?: URLDiffResult;
}

export interface URLDiffResult {
	pathDifferences: PathDifference[];
	paramComparisons: ParamComparison[];
}

export interface DiffOptions {
	/** Current recursion depth (internal). */
	depth?: number;
	/** Maximum depth of nested URL diffing. Prevents pathological recursion. Default: 3 */
	maxDepth?: number;
}

export function diffUrls(
	originalUrl: string,
	targetUrl: string,
	options: DiffOptions = {},
): URLDiffResult | null {
	try {
		const { depth = 0, maxDepth = 3 } = options;
		const original = new URL(originalUrl);
		const target = new URL(targetUrl);

		const pathDifferences = Diff.diffChars(original.pathname, target.pathname);

		const originalParams = new Map<string, string>();
		original.searchParams.forEach((value, key) => {
			originalParams.set(key, decodeURIComponent(value));
		});

		const targetParams = new Map<string, string>();
		target.searchParams.forEach((value, key) => {
			targetParams.set(key, decodeURIComponent(value));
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

				let nestedDiff: URLDiffResult | undefined;
				if (
					depth < maxDepth &&
					originalValue !== null &&
					targetValue !== null
				) {
					// Attempt to treat param values as URLs if they look like URLs.
					// Heuristic: must start with scheme-like pattern (letters+):(//)?
					const urlPattern = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;
					if (urlPattern.test(originalValue) && urlPattern.test(targetValue)) {
						try {
							const sub = diffUrls(originalValue, targetValue, {
								depth: depth + 1,
								maxDepth,
							});
							if (sub) nestedDiff = sub;
						} catch {
							/* ignore nested diff errors */
						}
					}
				}

				return {
					key,
					originalValue,
					targetValue,
					isDifferent: originalValue !== targetValue,
					...(nestedDiff ? { nestedDiff } : {}),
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
