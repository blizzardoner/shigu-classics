import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../src/lessons.js';
const lesson=id=>lessons.find(l=>l.id===id);

test('促织 explains the contest cage and raised wings rather than a neighbouring cage and raised head',()=>{
 const l=lesson('hs-012');
 const p=l.paragraphs.find(p=>p.text.includes('纳比笼中'));
 assert.match(p.translation,/斗蟋蟀.*笼|备斗.*笼/);
 assert.doesNotMatch(p.translation,/旁边笼/);
 assert.match(p.translation,/两翅|翅膀/);
 assert.doesNotMatch(p.translation,/昂首/);
});

test('促织 distinguishes cricket variety names from ordinary butterflies and mantises',()=>{
 const p=lesson('hs-012').paragraphs.find(p=>p.text.includes('天下所贡蝴蝶'));
 assert.match(p.translation,/蟋蟀品名|蟋蟀品种|名贵蟋蟀/);
 assert.doesNotMatch(p.translation,/各种异形虫/);
});

test('苏武传 preserves Li Ling’s comparison of unwillingness to surrender at the earlier time',()=>{
 const p=lesson('hs-024').paragraphs.find(p=>p.text.includes('何以过陵'));
 assert.match(p.translation,/不愿投降的心情[^？。]*当初/);
 assert.doesNotMatch(p.translation,/比我还能更忠于汉朝/);
});

test('苏武传 interprets 毕 as ending the feast, not enjoying it further',()=>{
 const p=lesson('hs-024').paragraphs.find(p=>p.text.includes('请毕今日之欢'));
 assert.match(p.translation,/结束今天的欢宴/);
 assert.doesNotMatch(p.translation,/尽享今天/);
});

test('寡人之于国也 does not pronounce 直 by substituting the modern synonym 只',()=>{
 assert.equal(lesson('hs-036').words.find(w=>w.term==='直').pinyin,'zhí');
});

test('寡人之于国也 explains the historical reading of 胜 instead of presenting it as the only modern pronunciation',()=>{
 const w=lesson('hs-036').words.find(w=>w.term==='胜');
 assert.equal(w.pinyin,'shèng');
 assert.match(w.meaning,/旧读|旧注音/);
});
