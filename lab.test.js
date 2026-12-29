const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const bundle = require('./build');
test('lab controls, combo demo and reset with simulated DOM',()=>{
    const html=bundle();
    assert.ok(!html.includes('<script src='));
    const nodes={}, buttons=[], timers=[];
    const ids=new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
    let now=0;
    const document = {
        body:{style:{setProperty(){}}},
        getElementById:id=>ids.has(id) ? (nodes[id] ||= {style:{},append(){},animate(){},setAttribute(){}}) : null,
        createElement:()=>({click(){this.onclick()}}),
        querySelector:()=>({append:b=>buttons.push(b)}),
        querySelectorAll:()=>buttons
    };
    const starts=[], preview=[], played=[];
    class AudioContext {
        currentTime=1;
        resume(){}
        createGain(){return {gain:{},connect(n){return n}}}
        createDynamicsCompressor(){return {...this.createGain(),threshold:{},ratio:{}}}
        createBuffer(_,length,rate){
            assert.equal(rate,24000);
            assert.ok(length>100 && length<24000);
            const a=new Float32Array(length);
            return {getChannelData:()=>a};
        }
        createBufferSource(){
            return {...this.createGain(),playbackRate:{},start(time){
                const a=this.buffer.getChannelData(0);
                const peak=Math.max(...a.map(Math.abs));
                assert.ok(peak>0.01 && peak<1);
                starts.push(time);
                played.push(a);
            }};
        }
    }
    document.getElementById('audition').append=b=>preview.push(b);
    const env=vm.createContext({document,AudioContext,atob,performance:{now:()=>now},matchMedia:()=>({matches:false}),
        requestAnimationFrame(){},setTimeout(fn,t){timers.push([fn,t])},clearTimeout(){}});
    for(const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(script[1],env);
    assert.equal(preview.length,13);
    assert.equal(starts.length,0);
    nodes.volume.value=45;
    for(const b of preview) b.click();
    assert.equal(starts.length,13);
    nodes.dash.onclick();
    assert.equal(nodes.verdict.textContent,'TIME IT');
    now+=420;
    nodes.jump.onclick({detail:1});
    assert.equal(nodes.verdict.textContent,'PERFECT');
    assert.equal(nodes.score.textContent,'16 / 350');
    assert.equal(starts.length,15);
    nodes.sound.onclick();
    nodes.demo.onclick();
    for(const [fn,t] of timers){now=420+t;fn()}
    assert.equal(nodes.rank.textContent,'SSS');
    assert.equal(starts.length,15);
    document.onkeydown({key:'6'});
    assert.equal(nodes.rank.textContent,'D');
    buttons[0].click();
    assert.equal(nodes.combo.textContent,'×1');
    document.onkeydown({key:"7"});
    document.onkeydown({key:"8"});
    assert.equal(nodes.score.textContent,"30 / 350");
    const key=key=>document.onkeydown({key,preventDefault(){}});
    key('6');
    key('d');
    now+=420;
    key(' ');
    assert.equal(nodes.verdict.textContent,'PERFECT');
    assert.equal(nodes.score.textContent,'16 / 350');
    key('a');
    now+=300;
    nodes.jump.onpointerdown({button:0});
    assert.match(nodes.verdict.textContent,/→/);
    assert.equal(nodes.score.textContent,'34 / 350');
    key('f');
    now+=400;
    key(' ');
    assert.equal(nodes.verdict.textContent,'LATE');
    assert.equal(nodes.score.textContent,'34 / 350');
    nodes.loop.onclick();
    now+=320;
    key(' ');
    assert.equal(timers.at(-1)[1],900);
    timers.at(-1)[0]();
    assert.equal(nodes.verdict.textContent,'TIME IT');
    key('6');
    const miss=preview.find(b=>b.textContent==="MISS");
    for(let i=0;i<4;i++) miss.click();
    assert.equal(new Set(played.slice(-4).map(a=>a.length)).size,3);
    assert.equal(played.at(-1),played.at(-4));
    assert.equal(nodes.loop.textContent,'Loop off');
    assert.equal(nodes.score.textContent,'0 / 350');
});
