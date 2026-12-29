const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
test('lab controls, combo demo and reset with simulated DOM',()=>{
    const nodes={}, buttons=[], timers=[];
    let now=0;
    const document = {
        body:{style:{setProperty(){}}},
        getElementById:id=>nodes[id] ||= {style:{},animate(){},setAttribute(){}},
        createElement:()=>({click(){this.onclick()}}),
        querySelector:()=>({append:b=>buttons.push(b)}),
        querySelectorAll:()=>buttons
    };
    const env=vm.createContext({document,performance:{now:()=>now},matchMedia:()=>({matches:false}),
        requestAnimationFrame(){},setTimeout(fn,t){timers.push([fn,t])},clearTimeout(){}});
    const read=file=>fs.readFileSync(file,'utf8');
    const html=read('index.html');
    vm.runInContext(read(html.match(/script src="([^"]+)"/)[1]),env);
    vm.runInContext(html.split('<script>')[1].split('</script>')[0],env);
    nodes.demo.onclick();
    for(const [fn,t] of timers){now=t;fn()}
    assert.equal(nodes.rank.textContent,'SSS');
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
    assert.equal(nodes.loop.textContent,'Loop off');
    assert.equal(nodes.score.textContent,'0 / 350');
});
