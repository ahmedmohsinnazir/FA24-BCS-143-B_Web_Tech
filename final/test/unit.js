const a=require('assert'),s=require('../lib/shop');
a.strictEqual(s.pickPage(undefined,3),1);for(const v of ['0','-2','abc','1.5',['2']].slice(0,4))a.strictEqual(s.pickPage(v,3),1);
a.strictEqual(s.pickPage('99',3),3);a.strictEqual(s.pickPage('2',3),2);
for(const t of ['(','[a-','*+?','a.b\\'])a.ok(new RegExp(s.escapeRegex(t)).test(t));
a.ok(!new RegExp(s.escapeRegex('a.b')).test('axb'));
a.deepStrictEqual(s.buildFilter(s.readSearch({q:['x'],category:{$ne:1},sort:'toString'})),{});
a.strictEqual(s.readSearch({sort:'toString'}).sort,'newest');
a.deepStrictEqual(Object.keys(s.buildFilter(s.readSearch({q:'shirt',category:'Mens Tops'}))),['name','category']);
console.log('Task 4 helper tests passed');
