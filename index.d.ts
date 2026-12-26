export interface Reading { readonly source: string; readonly text: string; }
export interface Evidence extends Reading { readonly row: number; }
export interface ReadingGroup { text: string; sources: string[]; evidence: Evidence[]; }
export type Decision = {status: 'agreed'; value: string} | {status: 'review'; value: null};
export type Issue = ({code: 'MISSING_SOURCE'; column: 1} | {code: 'SOURCE_CONFLICT'; column: 2})
  & {row: number; evidence: Evidence};
export interface Comparison {
  groups: ReadingGroup[];
  decision: Decision;
  missingSources: string[];
  abstentions: Evidence[];
  issues: Issue[];
}
export function compareReadings(readings: readonly Reading[]): Comparison;
