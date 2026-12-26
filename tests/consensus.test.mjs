import test from 'node:test';
import assert from 'node:assert/strict';
import {compareReadings} from 'specimen-ocr';
const reading = (source, text) => ({source,text});
const review = {status:'review',value:null};
const agreed = value => ({status:'agreed',value});
test('two independent reports agree after trimming; exact originals retained', () => {
  const result = compareReadings([reading('A', ' VII '),reading('B','VII')]);
  assert.deepEqual(result.decision, agreed('VII'));
  assert.deepEqual(result.groups,[{text:'VII',sources:['A','B'],evidence:[
    {row:1,source:'A',text:' VII '},{row:2,source:'B',text:'VII'}]}]);
});
test('two VII versus one V11 is review, not majority', () => {
  const r=compareReadings([reading('A','VII'),reading('B','VII'),reading('C','V11')]);
  assert.deepEqual(r.decision,review);
  assert.deepEqual(r.groups.map(g=>g.sources),[['A','B'],['C']]);
});
test('resends, including padding on a source ID, are not independent', () => {
  const r=compareReadings([reading(' A ','VII'),reading('A','VII')]);
  assert.deepEqual(r.decision,review);
  assert.deepEqual(r.groups[0].sources,['A']);
  assert.deepEqual(r.groups[0].evidence.map(e=>e.source),[' A ','A']);
});
test('blanks abstain and do not veto agreement', () => {
  const r=compareReadings([reading('B','\t'),reading('A','Lot-07'),reading('C','Lot-07'),reading('B','')]);
  assert.deepEqual(r.decision,agreed('Lot-07'));
  assert.deepEqual(r.missingSources,['B']);
  assert.deepEqual(r.abstentions.map(e=>e.text),['\t','']);
});
test('source submitting a later nonempty reading is not missing', () => {
  const r=compareReadings([reading('A',''),reading('A','Red'),reading('B','Red')]);
  assert.deepEqual(r.missingSources,[]);
  assert.deepEqual(r.decision,agreed('Red'));
});
test('empty input and all missing have no confirmed value', () => {
  assert.deepEqual(compareReadings([]),{groups:[],decision:review,missingSources:[],abstentions:[],issues:[]});
  const r=compareReadings([reading('A',' '),reading('B','\n')]);
  assert.deepEqual(r.decision,review); assert.deepEqual(r.missingSources,['A','B']);
});
test('same-source contradictions remain visible with 1-based row and column', () => {
  const r=compareReadings([reading('A','VII'),reading('A','VIII'),reading('B','VII')]);
  assert.deepEqual(r.decision,review);
  assert.deepEqual(r.issues,[{row:2,column:2,code:'SOURCE_CONFLICT',evidence:{row:2,source:'A',text:'VIII'}}]);
  assert.deepEqual(r.groups.map(g=>g.sources),[['A','B'],['A']]);
});
test('internal line endings, spaces, case and width are not folded', () => {
  for(const [a,b] of [['AB\nCD','AB\r\nCD'],['A B','A  B'],['VII','ＶＩＩ'],['Alpha','alpha']]) {
    const r=compareReadings([reading('x',a),reading('y',b)]);
    assert.deepEqual(r.decision,review); assert.deepEqual(r.groups.map(g=>g.text),[a,b]);
  }
});
test('unidentified nonempty readings flag review, do not create a source', () => {
  const r=compareReadings([reading('A','VII'),reading(' ','V11'),reading('B','VII')]);
  assert.deepEqual(r.decision,review); assert.equal(r.groups.length,1);
  assert.deepEqual(r.issues,[{row:2,column:1,code:'MISSING_SOURCE',evidence:{row:2,source:' ',text:'V11'}}]);
});
test('input frozen, stable encounter order, duplicate evidence retained', () => {
  const input=Object.freeze([reading('z','β'),reading('x','α'),reading('y','β'),reading('z','β')].map(Object.freeze));
  const snapshot=structuredClone(input); const r=compareReadings(input);
  assert.deepEqual(input,snapshot); assert.deepEqual(r,compareReadings(input));
  assert.deepEqual(r.groups.map(g=>g.text),['β','α']); assert.deepEqual(r.groups[0].sources,['z','y']);
  assert.deepEqual(r.groups[0].evidence.map(e=>e.row),[1,3,4]);
});
test('lookup keys cannot collide with object prototypes', () => {
  assert.deepEqual(compareReadings([reading('__proto__','constructor'),reading('toString','constructor')]).decision,agreed('constructor'));
});
test('wrong types rejected without coercion', () => {
  for(const bad of [undefined,null,'VII',{},[null],[{}],[reading(1,'VII')],[reading('A',null)],new Array(1)]) {
    assert.throws(()=>compareReadings(bad),TypeError);
  }
});
test('same-source resend combined with contradiction keeps all evidence and counts once per group', () => {
  const r = compareReadings([
    reading('A', '12.VII.1985'),
    reading('A', '12.VII.1985'),
    reading('A', '12.V11.1985'),
    reading('B', '12.VII.1985'),
  ]);
  assert.deepEqual(r.decision, review);
  assert.deepEqual(r.issues, [{
    row: 3, column: 2, code: 'SOURCE_CONFLICT',
    evidence: { row: 3, source: 'A', text: '12.V11.1985' },
  }]);
  assert.deepEqual(r.groups.map(g => ({ text: g.text, sources: g.sources, rows: g.evidence.map(e => e.row) })), [
    { text: '12.VII.1985', sources: ['A', 'B'], rows: [1, 2, 4] },
    { text: '12.V11.1985', sources: ['A'], rows: [3] },
  ]);
});
test('blank abstention, fullwidth vs ASCII, and internal newline differences remain distinct', () => {
  const r = compareReadings([
    reading('A', '架空町\n１２'),
    reading('B', '架空町\n12'),
    reading('C', '　'),
  ]);
  assert.deepEqual(r.decision, review);
  assert.deepEqual(r.groups.map(g => g.text), ['架空町\n１２', '架空町\n12']);
  assert.deepEqual(r.missingSources, ['C']);
  assert.deepEqual(r.abstentions, [{ row: 3, source: 'C', text: '　' }]);
});
test('matching internal newline agrees after outer trimming while preserving originals', () => {
  const r = compareReadings([
    reading('A', '  Line1\nLine2  '),
    reading('B', 'Line1\nLine2'),
  ]);
  assert.deepEqual(r.decision, agreed('Line1\nLine2'));
  assert.deepEqual(r.groups[0].evidence.map(e => e.text), ['  Line1\nLine2  ', 'Line1\nLine2']);
});
test('multiple contradictions from one source report each conflicting row', () => {
  const r = compareReadings([reading('A', 'X'), reading('A', 'Y'), reading('A', 'Z')]);
  assert.deepEqual(r.decision, review);
  assert.deepEqual(r.issues.map(i => [i.row, i.column, i.code]), [
    [2, 2, 'SOURCE_CONFLICT'],
    [3, 2, 'SOURCE_CONFLICT'],
  ]);
});
test('empty source with blank text reports issue without blocking valid agreement', () => {
  const r = compareReadings([reading('', ''), reading('A', 'VII'), reading('B', 'VII')]);
  assert.deepEqual(r.decision, agreed('VII'));
  assert.deepEqual(r.issues, [{
    row: 1, column: 1, code: 'MISSING_SOURCE',
    evidence: { row: 1, source: '', text: '' },
  }]);
});
