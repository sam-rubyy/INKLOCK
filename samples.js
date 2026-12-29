// Original one-shot effects. Render once at 24 kHz on first unmute.
function renderBank(){
    const bank={}, sr=24000, tau=2*Math.PI;
    let seed=177;
    function noise(){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        return seed/2147483648-1;
    }
    function print(name,ms,voice){
        const a=new Float32Array(ms*24);
        let peak=0, dc=0, cab=0;
        for(let i=0;i<a.length;i++){
            const x=voice(i/sr,i/a.length,noise());
            dc+=.014*(x-dc);
            cab+=.62*(x-dc-cab);
            a[i]=cab*Math.min(1,i/18,(a.length-1-i)/260);
            peak=Math.max(peak,Math.abs(a[i]));
        }
        for(let i=0;i<a.length;i++) a[i]*=.68/peak;
        bank[name]=a;
    }
    const {sin,exp,tanh}=Math;
    // Pull a short, noisy groove across the needle and reverse direction.
    const groove=Float32Array.from({length:8192},noise);
    function scratch(name,ms,speed,turn,thump){
        let p=0;
        print(name,ms,(t,u)=>{
            const v=speed*(1-2*u/turn);
            p+=v;
            const i=Math.floor(p), f=p-i;
            const grit=groove[i&8191]*(1-f)+groove[(i+1)&8191]*f;
            const rub=sin(.31*p+1.7*sin(.073*p))+.55*sin(.61*p)+.85*grit;
            return Math.min(1,Math.abs(v)*4)*rub*(1-u*u)+thump*sin(740*t+6*(1-exp(-90*t)))*exp(-35*t);
        });
    }
    scratch('dash',118,.94,2.6,.55);
    scratch('slide',267,.77,1.08,.3);
    scratch('hop',95,-1.45,1.5,1);
    scratch('ability',127,-.87,.84,.8);
    // Pick scrape, two strings fretting out against one another, then a palm mute.
    function choke(name,hz,ms,bend){
        let p=0,q=0;
        print(name,ms,(t,u,n)=>{
            p+=tau*hz*(1+bend*exp(-24*t)-.32*u)/sr;
            q+=tau*hz*1.083*(1+.07*exp(-60*t)-.16*u)/sr;
            const wire=sin(p)+.54*sin(2.01*p)+.37*sin(4.07*p)+.58*sin(q)+.42*sin(3.03*q);
            const fret=n*(1.7*exp(-95*t)+.27*Math.max(0,sin(5*p))**8);
            return tanh(3.2*(wire+fret)*exp(-11*t))*Math.min(1,6*(1-u))+
                .45*sin(.52*p)*exp(-30*t);
        });
    }
    choke('miss',148,206,.32);
    choke('miss2',119,232,.23);
    choke('miss3',171,174,.42);
    function stab(name,hz,ms,sweep,drive){
        let p=0;
        print(name,ms,(t,u,n)=>{
            p+=tau*hz*(1+sweep*exp(-34*t))/sr;
            const pluck=sin(p)+.45*sin(2.005*p)+.33*sin(3.02*p)+.22*sin(5.04*p);
            return tanh(drive*(pluck+.75*n*exp(-145*t))*exp(-5*u))*(1-u*u);
        });
    }
    stab('wall',105,132,2.3,3);
    stab('clean',405,104,-.48,2);
    stab('perfect',658,184,-.68,2.6);
    stab('damage',298,39,2,1.6);
    stab('assist',332,145,-.4,2.3);
    stab('kill',89,244,2.8,5);
    stab('rank',222,307,-.71,4);
    print('parry',223,(t,u,n)=>n*exp(-95*t)+(sin(4050*t)+sin(8512*t)+.6*sin(14530*t))*exp(-5*u));
    return bank;
}
