// Shared by Panorama and the offline lab. All timestamps are milliseconds.
function createInklock() {
    const ranks = ['D','C','B','A','S','SS','SSS'];
    const points = {hop:12, dash:16, wall:18, parry:32, assist:25, kill:45, ability:8};
    let lastTime = 0, lastEvent = -Infinity, score = 0, combo = 0;
    let recent = [], lastByType = {};
    // Burst allowance in style points. Refill continuously at 10 points/sec.
    let budget = 20, lastDamage = -Infinity;
    function frame(now, action, amount) {
        if (!Number.isFinite(now) || now < lastTime) throw Error('Expected monotonic milliseconds');
        if (action !== undefined && action !== 'death' && action !== 'damage' &&
            !Object.prototype.hasOwnProperty.call(points,action)) throw Error('Unknown event');
        if (action === 'damage' && (!Number.isFinite(amount) || amount <= 0))
            throw Error('Expected positive damage dealt to enemy heroes');
        budget = Math.min(20, budget + (now-lastTime)*0.01);
        const elapsed = now - Math.max(lastTime,lastEvent + 2400);
        score = Math.max(0,score - Math.max(0,elapsed)*0.022);
        lastTime = now;
        if (now-lastEvent >= 2400 || action === 'death') {
            combo = 0;
            recent = [];
            lastByType = {};
        }
        let gain = 0;
        if (action === 'death') {
            score = 0;
            lastEvent = lastDamage = -Infinity;
            budget = 20;
        } else if (action === 'damage') {
            const credit = Math.min(amount/10, budget);
            budget -= credit;
            gain = Math.min(350-score,credit);
            score += gain;
            // Continuous hits keep the chain alive without inflating combo count.
            if (now-lastDamage >= 750) combo++;
            lastEvent = lastDamage = now;
        } else if (action && (lastByType[action] === undefined || now-lastByType[action] >= 150)) {
            const repeats = recent.filter(x => x === action).length;
            gain = Math.min(350-score, Math.round(points[action] / (1 + repeats)));
            score += gain;
            combo++;
            recent = recent.slice(-3).concat(action);
            lastEvent = lastByType[action] = now;
        }
        const index = Math.min(6,Math.floor(score/50));
        return {rank:ranks[index],index,combo,score,gain,progress:(score-index*50)/50,
                hold:Math.max(0,1-(now-lastEvent)/2400)};
    }
    return frame;
}
if (typeof module !== 'undefined' && module.exports) module.exports = createInklock;

// Deliberately tunable lab timings in ms. These are not engine measurements.
function createMovementDrill() {
    const drills = {
        dash:  {name:'DASH JUMP', target:420, action:'dash'},
        left:  {name:'LEFT WALL', target:320, action:'wall', arrow:'→'},
        right: {name:'RIGHT WALL',target:320, action:'wall', arrow:'←'},
        slide: {name:'SLIDE HOP', target:510, action:'hop'}
    };
    let attempt, streak=0;
    function start(mode, now) {
        const spec = drills[mode];
        if (!spec || !spec.target) throw Error('Unknown drill');
        attempt={...spec, mode, start:now, duration:spec.target+240, window:65};
        return attempt;
    }
    function check(now, pressed=false) {
        if (!attempt) return;
        const a=attempt;
        const elapsed=Math.max(0,now-a.start);
        const delta=elapsed-a.target;
        const expired=elapsed>=a.duration;
        const state={...a,progress:Math.min(1,elapsed/a.duration),streak,delta};
        if (!pressed && !expired) return state;
        attempt=null;
        const success=!expired && Math.abs(delta)<=a.window;
        streak=success?streak+1:0;
        const label=expired?'MISS':!success?(delta<0?'EARLY':'LATE'):
            Math.abs(delta)<=20?'PERFECT':'CLEAN';
        return {...state,streak,label,success,award:success?a.action:undefined};
    }
    return {start,check,reset(){attempt=null;streak=0}};
}
if (typeof module !== 'undefined' && module.exports) module.exports.createMovementDrill=createMovementDrill;
