/** Compare OCR transcriptions of ONE field. Never reads an image or calls an engine. */
export function compareReadings(readings) {
  if (!Array.isArray(readings)) throw new TypeError('readings must be an array');
  const candidates = new Map();
  const bySource = new Map();
  const abstentions = [];
  const issues = [];
  let unattributedVote = false;

  for (let index = 0; index < readings.length; index++) {
    const item = readings[index];
    const row = index + 1;
    if (item === null || typeof item !== 'object' || Array.isArray(item) ||
        typeof item.source !== 'string' || typeof item.text !== 'string') {
      throw new TypeError('row ' + row + ': expected {source: string, text: string}');
    }
    const source = item.source.trim();
    const text = item.text.trim();
    const evidence = {row, source: item.source, text: item.text};
    if (!source) {
      issues.push({row, column: 1, code: 'MISSING_SOURCE', evidence});
      if (text) unattributedVote = true;
      continue;
    }
    if (!bySource.has(source)) bySource.set(source, new Set());
    const votes = bySource.get(source);
    if (!text) {
      abstentions.push(evidence);
      continue;
    }
    if (votes.size && !votes.has(text)) {
      issues.push({row, column: 2, code: 'SOURCE_CONFLICT', evidence});
    }
    votes.add(text);
    if (!candidates.has(text)) candidates.set(text, {sources: new Set(), evidence: []});
    const group = candidates.get(text);
    group.sources.add(source);
    group.evidence.push(evidence); // repeated reports are evidence, not extra votes
  }

  const groups = Array.from(candidates, ([text, g]) => ({
    text, sources: Array.from(g.sources), evidence: g.evidence
  }));
  const missingSources = Array.from(bySource)
    .filter(([, votes]) => votes.size === 0).map(([source]) => source);
  const unanimous = !unattributedVote && groups.length === 1 && groups[0].sources.length >= 2;
  const decision = unanimous
    ? {status: 'agreed', value: groups[0].text}
    : {status: 'review', value: null};
  return {groups, decision, missingSources, abstentions, issues};
}
