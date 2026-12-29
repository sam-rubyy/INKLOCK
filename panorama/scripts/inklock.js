// Shared by Panorama and the offline lab. All timestamps are milliseconds.
function createInklock() {
    const ranks = ['D','C','B','A','S','SS','SSS'];
    const points = {hop:12, wall:18, parry:32, assist:25, kill:45};
    let lastTime = 0, lastEvent = -Infinity, score = 0, combo = 0;
    let recent = [], lastByType = {};
    function frame(now, action) {
        if (!Number.isFinite(now) || now < lastTime) throw Error('Expected monotonic milliseconds');
        if (action !== undefined && action !== 'death' &&
            !Object.prototype.hasOwnProperty.call(points,action)) throw Error('Unknown event');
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
            lastEvent = -Infinity;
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
