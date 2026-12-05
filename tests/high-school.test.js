import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../src/lessons.js';
import { grade8a } from '../src/content/grade8a.js';
import { grade8b } from '../src/content/grade8b.js';
import { grade9 } from '../src/content/grade9.js';
import { loadState, checkWriting } from '../src/domain.js';

const required = {
 '高中·必修上':['劝学','师说','赤壁赋','登泰山记'],
 '高中·必修下':['子路、曾皙、冉有、公西华侍坐','齐桓晋文之事','庖丁解牛','烛之武退秦师','鸿门宴','谏逐客书','与妻书','促织','谏太宗十思疏','答司马谏议书','阿房宫赋','六国论'],
 '高中·选必上':['论语十二章','大学之道','人皆有不忍人之心','老子四章','五石之瓠','兼爱'],
 '高中·选必中':['屈原列传（节选）','苏武传（节选）','过秦论（上篇）','五代史伶官传序'],
 '高中·选必下':['陈情表','项脊轩志','兰亭集序','归去来兮辞并序','种树郭橐驼传','石钟山记'],
 '高中·拓展':['游褒禅山记','滕王阁序','廉颇蔺相如列传（节选）','寡人之于国也','病梅馆记','黄生借书说']
};

test('the expanded library includes the declared high-school reference texts in their books',()=>{
 for (const [grade,titles] of Object.entries(required)) {
  const actual = new Set(lessons.filter(l=>l.grade===grade).map(l=>l.title));
  for (const title of titles) assert.ok(actual.has(title),`${grade}: missing ${title}`);
 }
});

test('expanding the library preserves every junior lesson and its local progress',()=>{
 const oldLessons=[...grade8a,...grade8b,...grade9];
 for(const old of oldLessons) assert.equal(lessons.find(l=>l.id===old.id),old);
 const l=oldLessons[0];
 const saved={version:1,current:l.id,drafts:{[l.id]:'原来的理解草稿不能被高中扩容覆盖'},results:{[l.id]:{score:1,total:l.questions.length,answers:{q1:0}}},wrong:{[`${l.id}:q1`]:{lessonId:l.id,questionId:'q1',due:'2026-11-30'}},words:{[`${l.id}:0`]:{lessonId:l.id,index:0,due:'2026-11-30',successes:2}},opened:[l.id],completed:{[l.id]:'2026-11-29'},days:['2026-11-29']};
 assert.deepEqual(loadState(JSON.stringify(saved),lessons),saved);
});

test('new high-school practice is substantive and its reference responses pass the real readiness gate',()=>{
 const high=lessons.filter(l=>l.grade.startsWith('高中·'));
 assert.ok(high.length>0,'high-school content is absent');
 const normalize=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'');
 for(const l of high){
  assert.match(l.id,/^hs-\d{3}$/);
  assert.ok(l.intro.length>=20,`${l.title}: introduction`);
  assert.ok(l.paragraphs.length>=2,`${l.title}: aligned reading segments`);
  assert.ok(l.words.length>=8,`${l.title}: vocabulary`);
  assert.ok(l.points.length>=5,`${l.title}: exam explanations`);
  assert.ok(l.questions.length>=6,`${l.title}: explained practice`);
  assert.ok(checkWriting(l.writing.reference,l.writing).ready,`${l.title}: writing reference`);
  const original=normalize(l.paragraphs.map(p=>p.text).join(''));
  for(const gap of l.memory) assert.ok(original.includes(normalize(gap.before+gap.answer+gap.after)),`${l.title}: memorization differs from original`);
 }
});
