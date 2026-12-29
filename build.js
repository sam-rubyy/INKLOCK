const fs=require('node:fs');
function bundle(){
    const html=fs.readFileSync('index.html','utf8');
    const src='panorama/scripts/inklock.js';
    const tag='<script src="'+src+'"></script>';
    const engine=fs.readFileSync(src,'utf8');
    if(!html.includes(tag)||/<\/script/i.test(engine)) throw Error('Check engine embed');
    return html.replace(tag,()=>'<script>\n'+engine+'\n</script>');
}
if(require.main===module){
    fs.mkdirSync('_site',{recursive:true});
    fs.writeFileSync('_site/index.html',bundle());
    fs.copyFileSync('smoke.html','_site/smoke.html');
}
module.exports=bundle;
