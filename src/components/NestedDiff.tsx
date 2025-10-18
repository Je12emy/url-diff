import { useState } from "react";
import type { URLDiffResult } from "@/lib/url-diff";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "./ui/table";

interface NestedDiffProps {
	diff: URLDiffResult;
	className?: string;
}

// Renders a compact view of a nested URL diff (path + params)
export function NestedDiff({ diff, className }: NestedDiffProps) {
	const differingParams = diff.paramComparisons.filter((p) => p.isDifferent);
	const [expanded, setExpanded] = useState<Record<string, boolean>>({});
	function toggle(key: string) {
		setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
	}
	return (
		<div className={"space-y-3 " + (className ?? "")}>
			<div className="space-y-1">
				<p className="text-[10px] font-semibold tracking-wide uppercase text-muted-foreground">
					Nested Path Diff
				</p>
				<code className="block text-xs font-mono border border-border rounded bg-background/60 p-2 overflow-x-auto">
					{diff.pathDifferences.map((seg) => {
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
						return <span key={seg.value + Math.random()}>{seg.value}</span>;
					})}
				</code>
			</div>
			<div className="space-y-1">
				<p className="text-[10px] font-semibold tracking-wide uppercase text-muted-foreground">
					Nested Query Params
				</p>
				{diff.paramComparisons.length === 0 && (
					<p className="text-[11px] text-muted-foreground">
						No query parameters.
					</p>
				)}
				{diff.paramComparisons.length > 0 && (
					<Table className="text-left border border-border rounded-md">
						<TableHeader>
							<TableRow className="border-border">
								<TableHead className="px-2 py-1">Key</TableHead>
								<TableHead className="px-2 py-1">Original</TableHead>
								<TableHead className="px-2 py-1">Target</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{diff.paramComparisons.map((p) => {
								const isAdded =
									p.originalValue == null && p.targetValue != null;
								const isRemoved =
									p.originalValue != null && p.targetValue == null;
								const isModified =
									p.originalValue !== p.targetValue &&
									p.originalValue != null &&
									p.targetValue != null;
								let cls = "";
								if (isAdded) cls = "bg-success/20";
								else if (isRemoved) cls = "bg-destructive/30";
								else if (isModified) cls = "bg-warning/30";
								const open = expanded[p.key] || false;
								return (
									<>
										<TableRow
											key={p.key}
											className={`border-border text-[11px] ${cls}`}
											data-nested-diff={p.nestedDiff ? true : undefined}
										>
											<TableCell className="font-mono text-accent break-all">
												<div className="flex items-center gap-2">
													{p.nestedDiff && (
														<button
															className="text-[10px] uppercase tracking-wide font-semibold px-1.5 py-0.5 rounded bg-muted hover:bg-muted/80 text-muted-foreground"
															type="button"
															onClick={() => toggle(p.key)}
															aria-expanded={open}
														>
															{open ? "Hide" : "View"}
														</button>
													)}
													<span>{p.key}</span>
												</div>
											</TableCell>
											<TableCell className="font-mono break-all">
												{p.originalValue ?? (
													<span className="text-muted-foreground">--</span>
												)}
											</TableCell>
											<TableCell className="font-mono break-all">
												{p.targetValue ?? (
													<span className="text-muted-foreground">--</span>
												)}
											</TableCell>
										</TableRow>
										{open && p.nestedDiff && (
											<tr className="border-border">
												<td colSpan={3} className="p-3 bg-background/60">
													<NestedDiff diff={p.nestedDiff} />
												</td>
											</tr>
										)}
									</>
								);
							})}
						</TableBody>
					</Table>
				)}
				{differingParams.length > 0 && (
					<p className="text-[10px] opacity-70">
						{differingParams.length} differing nested param(s).
					</p>
				)}
			</div>
		</div>
	);
}
