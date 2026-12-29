const test = require('node:test');
const assert = require('node:assert/strict');
const create = require('./panorama/scripts/inklock');
test('style ladder, cap and death',()=>{
    const f=create(), ranks=new Set([f(0).rank]);
    for(let i=0;i<20;i++) ranks.add(f(i*300,['hop','wall','parry','kill','assist'][i%5]).rank);
    assert.deepEqual([...ranks],['D','C','B','A','S','SS','SSS']);
    assert.equal(f(6000).progress,1);
    assert.equal(f(6000,'death').score,0);
    assert.equal(f(6001).combo,0);
});
test('debounce duplicate signals and reward variety',()=>{
    const f=create();
    f(0,'kill');
    assert.equal(f(149,'kill').combo,1);
    assert.equal(f(150,'kill').gain,23);
    assert.equal(f(150,'assist').gain,25);
    assert.equal(f(2550,'kill').gain,45);
});
test('decay independent of refresh rate',()=>{
    for(const step of [10,100,5000]){
        const f=create();
        f(0,'kill');
        assert.equal(f(2399).combo,1);
        assert.equal(f(2400).combo,0);
        for(let t=2400;t<3400;t+=step) f(t);
        assert.ok(Math.abs(f(3400).score-23)<1e-6);
        assert.equal(f(9000).score,0);
    }
});
test('reject invalid inputs',()=>{
    const f=create();
    f(5);
    assert.throws(()=>f(1));
    assert.throws(()=>f(NaN));
    assert.throws(()=>f(6,'constructor'));
});
