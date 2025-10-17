import type { ParamComparison } from "@/lib/url-diff";
import {
	Table,
	TableBody,
	TableCaption,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "./ui/table";

interface ParamsTableViewProps {
	comparisons: ParamComparison[];
}

export function ParamsTableView({ comparisons }: ParamsTableViewProps) {
	if (comparisons.length === 0) {
		return (
			<p className="text-muted-foreground">
				Enter two valid URLs to see parameter differences.
			</p>
		);
	}

	return (
		<div className="rounded-md bg-background-alt p-4 border border-border">
			<Table className="text-left">
				<TableHeader className="border-border text-muted-foreground">
					<TableRow className="border-border">
						<TableHead className="px-2">Parameter Key</TableHead>
						<TableHead className="px-2">Original URL</TableHead>
						<TableHead className="px-2">Target URL</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody className="border-border">
					{comparisons.map(
						({ key, originalValue, targetValue, isDifferent }) => {
							// Determine diff category similar to git conventions
							let diffClass = "";
							if (isDifferent) {
								if (originalValue == null && targetValue != null) {
									// Added
									diffClass = "bg-success/15 border-success/40";
								} else if (originalValue != null && targetValue == null) {
									// Removed
									diffClass = "bg-destructive/20 border-destructive/40";
								} else if (originalValue !== targetValue) {
									// Modified
									diffClass = "bg-warning/25 border-warning/40";
								}
							}
							return (
								<TableRow
									key={key}
									className={`border-border transition-colors ${diffClass}`}
									data-different={isDifferent || undefined}
								>
									<TableCell className="font-mono text-accent">{key}</TableCell>
									<TableCell className="font-mono">
										{originalValue ?? (
											<span className="text-muted-foreground">--</span>
										)}
									</TableCell>
									<TableCell className="font-mono">
										{targetValue ?? (
											<span className="text-muted-foreground">--</span>
										)}
									</TableCell>
								</TableRow>
							);
						},
					)}
				</TableBody>
				<TableCaption>
					{comparisons.filter((c) => c.isDifferent).length} differing
					parameter(s) highlighted.
				</TableCaption>
			</Table>
		</div>
	);
}
