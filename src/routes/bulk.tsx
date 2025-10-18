import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useId, useMemo, useState } from "react";
import { NestedDiff } from "@/components/NestedDiff";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { diffUrls, type URLDiffResult } from "@/lib/url-diff";

// Simple CSV parsing: expects header with at least two columns: original,target (case-insensitive) or original_url,target_url
// Additional columns ignored. Quoted values supported minimally.
interface BulkRow {
	original: string;
	target: string;
	diff: URLDiffResult | null;
	error?: string;
}

export const Route = createFileRoute("/bulk")({
	component: BulkPage,
});

export function BulkPage() {
	const [rows, setRows] = useState<BulkRow[]>([]);
	const [parseError, setParseError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	// Track which rows are expanded
	const [expanded, setExpanded] = useState<Record<string, boolean>>({});
	const inputId = useId();

	const onFile = useCallback(async (file: File | null) => {
		if (!file) return;
		setLoading(true);
		setParseError(null);
		try {
			const text = await file.text();
			const parsed = parseCsv(text);
			setRows(
				parsed.map((p) => ({
					original: p.original,
					target: p.target,
					diff: p.original && p.target ? diffUrls(p.original, p.target) : null,
					error: !p.original || !p.target ? "Missing URL" : undefined,
				})),
			);
		} catch (e: unknown) {
			const message = e instanceof Error ? e.message : String(e);
			setParseError(message || "Failed to parse CSV");
			setRows([]);
		} finally {
			setLoading(false);
		}
	}, []);

	const summary = useMemo(() => {
		const total = rows.length;
		let invalid = 0;
		let differing = 0;
		for (const r of rows) {
			if (r.error || !r.diff) invalid++;
			else if (
				r.diff.paramComparisons.some((c) => c.isDifferent) ||
				r.diff.pathDifferences.some((d) => d.added || d.removed)
			)
				differing++;
		}
		return { total, invalid, differing };
	}, [rows]);

	function toggleRow(key: string) {
		setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
	}

	return (
		<div className="min-h-screen bg-background text-foreground relative overflow-hidden">
			<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent_29px,var(--border)_30px),linear-gradient(to_bottom,transparent_29px,var(--border)_30px)] opacity-[0.03] bg-[size:30px_30px]" />
			<div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-12 space-y-10">
				<header className="text-center space-y-4">
					<h1 className="text-4xl font-bold tracking-tight text-primary">
						Bulk URL Diff
					</h1>
					<p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
						Upload a CSV containing columns <code>original</code> and{" "}
						<code>target</code> (or <code>original_url</code>,{" "}
						<code>target_url</code>) to compare many URL pairs at once.
					</p>
				</header>
				<section className="border border-border rounded-lg p-6 bg-background-alt/60 backdrop-blur-sm shadow-sm space-y-4">
					<h2 className="text-lg font-semibold text-accent">Upload CSV</h2>
					<div className="flex flex-col gap-3">
						<Label htmlFor={inputId}>CSV File</Label>
						<Input
							id={inputId}
							type="file"
							accept=".csv,text/csv"
							onChange={(e) => onFile(e.target.files?.[0] ?? null)}
							disabled={loading}
						/>
						{parseError && (
							<p className="text-destructive text-sm">{parseError}</p>
						)}
						{rows.length > 0 && (
							<p className="text-xs text-muted-foreground">
								Parsed {summary.total} row(s). Invalid: {summary.invalid}.
								Differing: {summary.differing}.
							</p>
						)}
					</div>
				</section>
				<section className="space-y-4">
					<h2 className="text-lg font-semibold text-accent">Results</h2>
					{rows.length === 0 && (
						<p className="text-muted-foreground">
							Upload a CSV to see bulk diff results.
						</p>
					)}
					{rows.length > 0 && (
						<div className="border border-border rounded-md overflow-x-auto">
							<Table className="text-left">
								<TableHeader>
									<TableRow>
										<TableHead className="px-2">#</TableHead>
										<TableHead className="px-2">Original</TableHead>
										<TableHead className="px-2">Target</TableHead>
										<TableHead className="px-2">Status</TableHead>
										<TableHead className="px-2">Differing Params</TableHead>
										<TableHead className="px-2">Nested Diff(s)</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{rows.map((r, i) => {
										let status: string;
										let diffClass = "";
										if (r.error || !r.diff) {
											status = r.error || "Invalid";
											diffClass = "bg-destructive/15";
										} else {
											const paramDiffs = r.diff.paramComparisons.filter(
												(c) => c.isDifferent,
											);
											if (paramDiffs.length === 0) {
												status = "Identical";
												diffClass = "bg-muted/10";
											} else {
												status = "Differing";
												diffClass = "bg-warning/20";
											}
										}
										// Create a stable key from original+target
										const key = `${r.original}|${r.target}|${i}`;
										const isOpen = expanded[key] || false;
										return (
											<>
												<TableRow
													key={key}
													className={`border-border ${diffClass}`}
													data-expanded={isOpen || undefined}
												>
													<TableCell className="px-2 text-xs text-muted-foreground">
														<div className="flex items-center gap-2">
															<button
																className="text-[10px] uppercase tracking-wide font-semibold px-1.5 py-0.5 rounded bg-muted hover:bg-muted/80 text-muted-foreground"
																type="button"
																onClick={() => toggleRow(key)}
																aria-expanded={isOpen}
															>
																{isOpen ? "Hide" : "View"}
															</button>
															<span>{i + 1}</span>
														</div>
													</TableCell>
													<TableCell
														className="max-w-[280px] truncate font-mono"
														title={r.original}
													>
														{r.original}
													</TableCell>
													<TableCell
														className="max-w-[280px] truncate font-mono"
														title={r.target}
													>
														{r.target}
													</TableCell>
													<TableCell className="px-2 text-xs font-semibold uppercase tracking-wide">
														{status}
													</TableCell>
													<TableCell className="px-2 text-xs">
														{r.diff
															? r.diff.paramComparisons.filter(
																	(c) => c.isDifferent,
																).length
															: "--"}
													</TableCell>
													<TableCell className="px-2 text-xs">
														{r.diff
															? (() => {
																	const nestedCounts = r.diff.paramComparisons
																		.filter((c) => c.nestedDiff)
																		.map((c) => {
																			const nd = c.nestedDiff;
																			if (!nd) return 0;
																			const paramDiffs =
																				nd.paramComparisons.filter(
																					(d) => d.isDifferent,
																				).length;
																			const pathDiff = nd.pathDifferences.some(
																				(seg) => seg.added || seg.removed,
																			)
																				? 1
																				: 0;
																			return paramDiffs + pathDiff;
																		});
																	const totalNested = nestedCounts.reduce(
																		(acc, n) => acc + n,
																		0,
																	);
																	return totalNested;
																})()
															: "--"}
													</TableCell>
												</TableRow>
												{isOpen && r.diff && (
													<tr className="border-border">
														<td colSpan={5} className="p-4 bg-background/60">
															<div className="space-y-4">
																<p className="text-[10px] font-semibold tracking-wide uppercase text-muted-foreground">
																	Path Diff
																</p>
																<code className="block text-xs font-mono border border-border rounded bg-background-alt p-2 overflow-x-auto">
																	{r.diff.pathDifferences.map((seg) => {
																		if (seg.added)
																			return (
																				<span
																					key={seg.value + Math.random()}
																					className="bg-success/25 text-success px-0.5"
																				>
																					{seg.value}
																				</span>
																			);
																		if (seg.removed)
																			return (
																				<span
																					key={seg.value + Math.random()}
																					className="bg-destructive/30 text-destructive line-through px-0.5"
																				>
																					{seg.value}
																				</span>
																			);
																		return (
																			<span key={seg.value + Math.random()}>
																				{seg.value}
																			</span>
																		);
																	})}
																</code>
																<div className="space-y-2">
																	<p className="text-[10px] font-semibold tracking-wide uppercase text-muted-foreground">
																		Query Params
																	</p>
																	{r.diff.paramComparisons.length === 0 && (
																		<p className="text-[11px] text-muted-foreground">
																			No query parameters.
																		</p>
																	)}
																	{r.diff.paramComparisons.length > 0 && (
																		<NestedDiff diff={r.diff} />
																	)}
																</div>
															</div>
														</td>
													</tr>
												)}
											</>
										);
									})}
								</TableBody>
							</Table>
						</div>
					)}
				</section>
				<section className="prose prose-sm max-w-none text-muted-foreground">
					<h3>CSV Format</h3>
					<p>
						Provide a header row. Recognized column names (case-insensitive):{" "}
						<code>original</code>, <code>target</code>,{" "}
						<code>original_url</code>, <code>target_url</code>. Extra columns
						are ignored.
					</p>
					<pre className="p-3 rounded-md bg-background-alt border border-border text-xs overflow-auto">
						<code>{`original,target
https://example.com?a=1&b=2,https://example.com?a=1&b=3
https://a.com/path?x=foo,https://a.com/path?x=foo`}</code>
					</pre>
				</section>
			</div>
		</div>
	);
}

interface ParsedCsvRow {
	original: string;
	target: string;
}

export function parseCsv(text: string): ParsedCsvRow[] {
	const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
	if (lines.length === 0) return [];
	const headerLine = lines[0];
	const headers = splitCsvLine(headerLine).map((h: string) =>
		h.trim().toLowerCase(),
	);
	const originalIdx = headers.findIndex(
		(h: string) => h === "original" || h === "original_url",
	);
	const targetIdx = headers.findIndex(
		(h: string) => h === "target" || h === "target_url",
	);
	if (originalIdx === -1 || targetIdx === -1)
		throw new Error("Header must include original & target columns");
	const rows: ParsedCsvRow[] = [];
	for (let i = 1; i < lines.length; i++) {
		const cols = splitCsvLine(lines[i]);
		rows.push({
			original: cols[originalIdx] || "",
			target: cols[targetIdx] || "",
		});
	}
	return rows;
}

// Minimal CSV splitting handling quoted commas and escaped quotes.
export function splitCsvLine(line: string): string[] {
	const result: string[] = [];
	let current = "";
	let inQuotes = false;
	for (let i = 0; i < line.length; i++) {
		const char = line[i];
		if (inQuotes) {
			if (char === '"') {
				if (line[i + 1] === '"') {
					// escaped quote
					current += '"';
					i++;
				} else {
					inQuotes = false;
				}
			} else {
				current += char;
			}
		} else {
			if (char === '"') {
				inQuotes = true;
			} else if (char === ",") {
				result.push(current.trim());
				current = "";
			} else {
				current += char;
			}
		}
	}
	result.push(current.trim());
	return result;
}
