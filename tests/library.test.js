import test from 'node:test';
import assert from 'node:assert/strict';
import * as domain from '../src/domain.js';

const books=[
 {id:'a',grade:'八年级上',title:'三峡',author:'郦道元'},
 {id:'b',grade:'九年级下',title:'出师表',author:'诸葛亮'},
 {id:'c',grade:'高中·必修上',title:'师说',author:'韩愈'},
 {id:'d',grade:'高中·拓展',title:'游褒禅山记',author:'王安石'},
 {id:'e',grade:'高中·必修上',title:'赤壁赋',author:'苏轼'}
];

test('library groups are derived from the actual books, with junior/high-school shortcuts',()=>{
 assert.equal(typeof domain.getLibraryGroups,'function');
 assert.deepEqual(domain.getLibraryGroups(books),['全部','初中','高中','八年级上','九年级下','高中·必修上','高中·拓展']);
 assert.deepEqual(domain.getLibraryGroups([]),['全部']);
});

test('book search combines stage, book and learning-state filters without mutating lessons',()=>{
 assert.equal(typeof domain.filterLibrary,'function');
 const state={opened:['c'],completed:{e:'2026-11-29'}};
 const ids=options=>domain.filterLibrary(books,{...options,state}).map(l=>l.id);
 assert.deepEqual(ids({group:'高中'}),['c','d','e']);
 assert.deepEqual(ids({group:'初中'}),['a','b']);
 assert.deepEqual(ids({group:'高中·必修上'}),['c','e']);
 assert.deepEqual(ids({query:'  苏轼  '}),['e']);
 assert.deepEqual(ids({query:'说',progress:'学习中'}),['c']);
 assert.deepEqual(ids({group:'高中',progress:'未读'}),['d']);
 assert.deepEqual(ids({progress:'已完成'}),['e']);
 assert.deepEqual(ids({group:'初中',query:'苏轼'}),[]);
 assert.equal(domain.filterLibrary(books,{group:'全部'}).length,books.length);
 assert.equal(books.length,5);
});
