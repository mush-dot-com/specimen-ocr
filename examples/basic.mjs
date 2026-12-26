import { compareReadings } from 'specimen-ocr';

// Fictional readings of the SAME field. No image, OCR model, network, or file I/O.
const scenarios = [
  {
    label: 'Majority VII vs V11 with blank abstention',
    readings: [
      { source: 'engine-A', text: ' VII ' },
      { source: 'engine-B', text: 'VII' },
      { source: 'engine-C', text: 'V11' },
      { source: 'engine-D', text: '' },
    ],
  },
  {
    label: 'Same-source resend and contradiction',
    readings: [
      { source: 'engine-A', text: '12.VII.1985' },
      { source: 'engine-A', text: '12.VII.1985' },
      { source: 'engine-A', text: '12.V11.1985' },
      { source: 'engine-B', text: '12.VII.1985' },
    ],
  },
];

for (const scenario of scenarios) {
  const result = compareReadings(scenario.readings);
  console.log(`\n[${scenario.label}]`);
  for (const { text, sources, evidence } of result.groups) {
    console.log(
      `  candidate ${JSON.stringify(text)} | sources=${sources.join(',')} | evidence=${evidence
        .map((e) => `row ${e.row} (${JSON.stringify(e.source)}: ${JSON.stringify(e.text)})`)
        .join('; ')}`,
    );
  }
  console.log('  decision:', result.decision);
  console.log('  missingSources:', result.missingSources);
  console.log('  abstentions:', result.abstentions);
  console.log('  issues:', result.issues);
}
