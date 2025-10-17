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
		<div className="rounded-md bg-gray-800 p-4">
			<Table className="text-left">
				<TableHeader className="border-gray-700 text-gray-400">
					<TableRow className="border-gray-700">
						<TableHead className="px-2">Parameter Key</TableHead>
						<TableHead className="px-2">Original URL</TableHead>
						<TableHead className="px-2">Target URL</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody className="border-gray-700">
					{comparisons.map(
						({ key, originalValue, targetValue, isDifferent }) => (
							<TableRow
								key={key}
								className={`border-gray-700 ${
									isDifferent ? "bg-yellow-900/40" : ""
								}`}
								data-different={isDifferent || undefined}
							>
								<TableCell className="font-mono text-cyan-400">{key}</TableCell>
								<TableCell className="font-mono">
									{originalValue ?? <span className="text-gray-500">--</span>}
								</TableCell>
								<TableCell className="font-mono">
									{targetValue ?? <span className="text-gray-500">--</span>}
								</TableCell>
							</TableRow>
						),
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
