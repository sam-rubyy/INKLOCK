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
test('ability casts earn style independently of damage and have diminishing returns',()=>{
    const f=create();
    assert.equal(f(0,'ability').gain,8);
    assert.equal(f(100,'ability').gain,0);
    assert.equal(f(100,'damage',100).score,18);
    assert.equal(f(200,'ability').gain,4);
});
test('bleed ticks and pellets share a damage budget and one combo step',()=>{
    const f=create();
    for(let i=0;i<10;i++) f(0,'damage',10);
    assert.equal(f(0).score,10);
    assert.equal(f(0,'damage',400).score,20);
    for(let i=1;i<=10;i++) f(i*100,'damage',50);
    assert.equal(f(1000).score,30);
    assert.equal(f(1000).combo,1);
    assert.equal(f(1750,'damage',10).combo,2);
    f(1800,'death');
    assert.equal(f(1801,'damage',200).score,20);
    assert.equal(f(1801).combo,1);
});
test('reject missing, invalid or zero hero damage',()=>{
    const f=create();
    for(const n of [undefined,0,-1,Infinity,NaN,'100']) assert.throws(()=>f(0,'damage',n));
});
const {createMovementDrill}=create;
test('dash jump grades include both edges and resolve once',()=>{
    for(const [delta,label] of [[-66,'EARLY'],[-65,'CLEAN'],[-20,'PERFECT'],[20,'PERFECT'],[21,'CLEAN'],[65,'CLEAN'],[66,'LATE']]){
        const drill=createMovementDrill();
        drill.start('dash',1000);
        const result=drill.check(1420+delta,true);
        assert.equal(result.label,label);
        assert.equal(result.award,Math.abs(delta)<=65?'dash':undefined);
        assert.equal(drill.check(1600,true),undefined);
    }
});
test('wall direction, slide streak, timeout and reset',()=>{
    const d=createMovementDrill();
    for(const [index,mode] of ['left','right','slide'].entries()){
        const a=d.start(mode,index*1000);
        const r=d.check(a.start+a.target,true);
        assert.equal(r.streak,index+1);
        assert.equal(r.arrow,['→','←',undefined][index]);
        assert.equal(r.award,index===2?'hop':'wall');
    }
    d.start('dash',3000);
    assert.equal(d.check(3659).label,undefined);
    assert.equal(d.check(3660).streak,0);
    d.start('slide',4000);
    d.reset();
    assert.equal(d.check(4510,true),undefined);
});
