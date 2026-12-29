const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
test('lab controls, combo demo and reset with simulated DOM',()=>{
    const nodes={}, buttons=[], timers=[];
    let now=0;
    const document = {
        body:{style:{setProperty(){}}},
        getElementById:id=>nodes[id] ||= {style:{},animate(){}},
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
});
