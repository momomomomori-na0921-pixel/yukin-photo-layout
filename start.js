'use strict';
// A separate preparation flow. The editing state remains untouched until Start.
const FLOW_RATIOS=['4:5','9:16','1:1','2:3','3:4','3:2','4:3','16:9','custom'];
const FLOW_CATEGORIES=['ALL','BASIC','CINEMA','MOSAIC','EDITORIAL','LAYER','ART','GALLERY'];
const FLOW_MAX=Math.max(...TEMPLATES.map(t=>t.rects.length));
const flowInitial=()=>({order:null,phase:'home',pool:[],photos:[],bg:null,template:null,ratio:'4:5',customW:4,customH:5,category:'ALL',countFilter:'all',busy:false});
let flow=flowInitial();
function flowT(){return TEMPLATES.find(t=>t.id===flow.template)||null}
function flowAspect(){return flow.ratio==='custom'?clamp(flow.customW/flow.customH,.1,10):flow.ratio.split(':').map(Number).reduce((a,b)=>a/b)}
function flowRatioText(){return flow.ratio==='custom'?flow.customW+':'+flow.customH:flow.ratio}
function flowLimit(){return flow.order==='layouts'&&flowT()?flowT().rects.length:FLOW_MAX}
function flowEligible(){return TEMPLATES.filter(t=>(flow.category==='ALL'||t.category===flow.category)&&(flow.order==='photos'?t.rects.length===flow.photos.length:flow.countFilter==='all'||t.rects.length===Number(flow.countFilter)))}
function flowFormatAspect(r){
  if(!Number.isFinite(r)||r<=0)return '—';
  const common=[[1,1],[4,5],[5,4],[2,3],[3,2],[3,4],[4,3],[9,16],[16,9],[1,2],[2,1],[21,9],[9,21],[1,3],[3,1]];
  const match=common.find(([a,b])=>Math.abs(r/(a/b)-1)<.012);
  return match?match.join(':'):r>1?Number(r.toFixed(2))+':1':'1:'+Number((1/r).toFixed(2));
}
function flowPhotoRatio(id){const im=imageStore.get(id)?.img;if(!im)return '—';const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,r=w/h;return (Math.abs(r-1)<.015?'正方形':r>1?'横':'縦')+' '+flowFormatAspect(r)}
function flowThumb(id){
  const item=imageStore.get(id);if(!item)return '';
  if(item.flowThumb)return item.flowThumb;
  // Keep the original image for export; the gallery gets a small same-aspect preview.
  try{const img=item.img,w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;const scale=Math.min(1,360/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);item.flowThumb=c.toDataURL('image/jpeg',.86)}
  catch{item.flowThumb=item.url}
  return item.flowThumb;
}
function flowSelectMode(mode,openPicker=true){
  if(flow.busy)return;
  flow.order=mode;flow.category='ALL';flow.countFilter='all';flow.template=null;
  if(mode==='photos'){flow.phase='photos';flowRender();if(openPicker&&!flow.pool.length)$('flowFile').click()}
  else {flow.phase='layouts';flowRender()}
  flowScrollTop();
}
function flowScrollTop(){if(typeof window.scrollTo==='function')window.scrollTo(0,0)}
function flowChooseTemplate(id){
  const t=TEMPLATES.find(t=>t.id===id);if(!t||flow.busy)return false;
  if(flow.order==='photos'&&t.rects.length!==flow.photos.length)return false;
  flow.template=t.id;
  if(flow.order==='layouts'&&flow.photos.length>t.rects.length)flow.photos=flow.photos.slice(0,t.rects.length);
  return true;
}
function flowAdopt(ids){
  for(const id of ids){if(!imageStore.has(id)||flow.pool.includes(id))continue;flow.pool.push(id);if(flow.photos.length<flowLimit()&&id!==flow.bg)flow.photos.push(id)}
}
function flowTogglePhoto(id){
  if(flow.busy||!flow.pool.includes(id))return false;
  const i=flow.photos.indexOf(id);
  if(i>=0){flow.photos.splice(i,1);return true}
  if(flow.photos.length>=flowLimit()){toast('配置写真は'+flowLimit()+'枚までです');return false}
  flow.photos.push(id);return true;
}
function flowToggleBackground(id){
  if(flow.busy||!flow.pool.includes(id))return false;
  if(flow.bg===id){flow.bg=null;return true}
  flow.bg=id;
  // A background is an independent role. Tapping its photo tile afterwards permits reuse.
  const i=flow.photos.indexOf(id);if(i>=0)flow.photos.splice(i,1);
  return true;
}
function flowReorder(id,delta){
  const a=flow.photos,i=a.indexOf(id),j=i+delta;
  if(i<0||j<0||j>=a.length)return false;
  [a[i],a[j]]=[a[j],a[i]];return true;
}
function flowDraft(){
  const t=flowT();if(!t)return null;
  const d=base();
  d.template=t.id;d.ratio=flow.ratio;d.customW=flow.customW;d.customH=flow.customH;
  d.photos=flow.photos.slice(0,t.rects.length);d.slots=slotsFor(t,d.photos);
  d.free=!!t.free;d.border=t.border||0;
  d.background.mode=flow.bg?'photo':'color';d.background.image=flow.bg;
  // If a full-bleed grid would hide the chosen background entirely, reveal it with a
  // small initial outer margin. It remains adjustable (including zero) in the editor.
  if(flow.bg&&!t.free)d.outer=2;
  return d;
}
function flowPaintPreview(){
  if(!flowT())return;
  const c=$('flowPreviewCanvas');if(!c)return;
  let before=state;let d=flowDraft();
  try{state=d;paint(c,560,true);}finally{state=before}
}
function flowPreviewHTML(){
  const t=flowT();if(!t)return '';
  const asp=flowAspect();
  return '<div class="flow-panel flow-preview"><div class="flow-preview-image"><canvas id="flowPreviewCanvas" aria-label="選択したレイアウトのプレビュー"></canvas></div><div class="flow-preview-text"><strong>'+esc(t.name)+'</strong><span class="flow-count">'+esc(flowRatioText())+' ・ '+t.rects.length+'コマ</span><small>コマの縦横比</small><div class="flow-slot-list">'+t.rects.map((rect,i)=>'<span class="flow-slot-chip">'+(i+1)+' · '+flowFormatAspect(asp*rect[2]/rect[3])+'</span>').join('')+'</div>'+(flow.bg?'<small>背景写真：指定済み</small>':'')+'</div></div>';
}
function flowHomeHTML(){
  const a='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="6" width="20" height="20" rx="3"/><path d="M3.5 16v9a4 4 0 0 0 4 4h10M11 21l5.5-6 4.3 4.3 2.6-2.6 4.2 4.4"/><circle cx="23" cy="11.5" r="1.8"/></svg>';
  const b='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="24" height="24" rx="3"/><path d="M4 15h24M16 15v13"/></svg>';
  return '<div class="flow-home"><button class="flow-choice" data-flow-start="photos"><span class="choice-icon">'+a+'</span><span><strong>写真から始める</strong><small>写真を選んでレイアウトを探す</small></span><span class="arrow">›</span></button><button class="flow-choice layout" data-flow-start="layouts"><span class="choice-icon">'+b+'</span><span><strong>レイアウトから始める</strong><small>好きなコマ割りに写真を配置する</small></span><span class="arrow">›</span></button></div>';
}
function flowLayoutHTML(){
  const eligible=flowEligible(),selected=flowT();let ratioBtns=FLOW_RATIOS.map(r=>'<button data-flow-ratio="'+r+'" aria-pressed="'+(r===flow.ratio)+'">'+(r==='custom'?'自由':r)+'</button>').join('');
  let custom=flow.ratio==='custom'?'<div class="fields" style="margin-top:8px"><label>横<input id="flowCustomW" type="number" min="1" max="100" value="'+flow.customW+'"></label><label>縦<input id="flowCustomH" type="number" min="1" max="100" value="'+flow.customH+'"></label></div>':'';
  const count=flow.order==='photos'?'<span class="flow-count">'+flow.photos.length+'枚用レイアウト</span>':'<select id="flowCountFilter" aria-label="配置枚数"><option value="all">すべての枚数</option>'+Array.from({length:FLOW_MAX},(_,i)=>'<option value="'+(i+1)+'" '+(flow.countFilter===String(i+1)?'selected':'')+'>'+(i+1)+'枚</option>').join('')+'</select>';
  const cats=FLOW_CATEGORIES.map(c=>'<button data-flow-cat="'+c+'" aria-pressed="'+(flow.category===c)+'">'+(c==='ALL'?'すべて':c)+'</button>').join('');
  const cards=eligible.map(t=>'<button class="flow-template" data-flow-template="'+t.id+'" aria-pressed="'+(t.id===flow.template)+'" title="'+esc(t.name)+'">'+thumbHTML(t,flowAspect())+'<span class="flow-tpl-label">'+esc(t.name)+'</span><span class="flow-tpl-count">'+t.rects.length+'枚'+(t.bg?' ＋ 背景推奨':'')+'</span></button>').join('');
  return '<div class="flow-panel"><h3>出力比率</h3><div class="flow-ratios">'+ratioBtns+'</div>'+custom+'</div>'+
    (selected?flowPreviewHTML():'')+
    '<div class="flow-panel"><div class="flow-heading"><h3>レイアウト</h3>'+count+'</div><div class="flow-categories">'+cats+'</div><div class="flow-templates">'+(cards||'<div class="empty">このカテゴリーに該当するレイアウトはありません</div>')+'</div></div>';
}
function flowPhotoHTML(){
  const required=flow.order==='layouts'?flowLimit():null;
  const preview=flow.order==='layouts'?flowPreviewHTML():'';
  const cards=flow.pool.map(id=>{
    const i=flow.photos.indexOf(id),bg=id===flow.bg,chosen=i>=0,meta=flowPhotoRatio(id);
    return '<div class="flow-photo '+(chosen?'selected ':'')+(bg?'is-bg':'')+'">'+
      '<button class="flow-pick" data-flow-photo="'+id+'" aria-pressed="'+chosen+'" aria-label="'+esc((chosen?'配置から外す ':'配置する ')+meta)+'"><img src="'+esc(flowThumb(id))+'" alt="'+esc(meta)+'" loading="lazy"><span class="ratio-tag">'+esc(meta)+'</span><span class="order-badge '+(chosen?'':'empty')+'">'+(chosen?i+1:'＋')+'</span></button>'+
      '<div class="flow-photo-actions"><button class="bg-pick" data-flow-bg="'+id+'" aria-pressed="'+bg+'">'+(bg?'背景 ✓':'背景に指定')+'</button></div>'+
      (chosen&&flow.photos.length>1?'<div class="row" style="gap:3px"><button class="reorder" data-flow-move="'+id+'" data-flow-dir="-1" '+(i===0?'disabled':'')+' aria-label="配置順を前へ">‹ 前へ</button><button class="reorder" data-flow-move="'+id+'" data-flow-dir="1" '+(i===flow.photos.length-1?'disabled':'')+' aria-label="配置順を後へ">次へ ›</button></div>':'')+'</div>';
  }).join('');
  return preview+'<div class="flow-panel"><div class="flow-heading"><h3>写真をまとめて読み込む</h3><span class="flow-count">'+flow.pool.length+'枚</span></div>'+
    (flow.pool.length?
      '<div class="flow-file-action"><button class="secondary" data-flow-import="yes" '+(flow.busy?'disabled':'')+'>＋ 写真を追加</button></div><div class="flow-heading"><h3>配置写真 '+flow.photos.length+(required?' / '+required:'')+'枚</h3><button class="flow-bg-unset" data-flow-clear-bg="yes" '+(!flow.bg?'disabled':'')+'>背景：'+(flow.bg?'解除':'なし')+'</button></div><p class="flow-instruction">写真をタップして選択・解除。番号は配置順です。背景もここから指定できます。同じ写真を両方に使う場合は背景指定後に写真をタップ。</p><div class="flow-gallery">'+cards+'</div>':
      '<div class="flow-empty"><button class="primary" data-flow-import="yes" '+(flow.busy?'disabled':'')+'>写真を選択</button><small>複数選択できます'+(required?'（配置写真 '+required+'枚と任意の背景）':'')+'</small></div>')+
    (flow.busy?'<div class="flow-busy" role="status">写真を読み込んでいます…</div>':'')+
    (!required&&flow.pool.length?'<p class="flow-instruction">配置写真は最大'+FLOW_MAX+'枚。背景写真は枚数に含みません。</p>':'')+
    (required&&flow.pool.length>required?'<p class="flow-instruction">配置は'+required+'枚まで。未選択の候補は作品に含まれません。</p>':'')+
    '</div>';
}
function flowRender(){
  if(flow.phase==='editor')return;
  $('mainEditor').hidden=true;$('startFlow').hidden=false;
  const home=flow.phase==='home';
  $('flowNav').hidden=home;$('flowFooter').hidden=home;$('flowBack').disabled=flow.busy;
  if(home){$('flowBody').innerHTML=flowHomeHTML();return}
  const photoStep=flow.phase==='photos',first=(flow.order==='photos'&&photoStep)||(flow.order==='layouts'&&!photoStep);
  $('flowTitle').textContent=photoStep?'写真を選択':'レイアウトを選択';$('flowStep').textContent=first?'準備 1/2':'準備 2/2';
  $('flowBody').innerHTML=photoStep?flowPhotoHTML():flowLayoutHTML();
  if(flowT())flowPaintPreview();
  const selected=flowT();
  if(photoStep){
    const exact=flow.order==='layouts';
    $('flowNext').textContent=exact?'編集画面へ':'レイアウトを選択';
    $('flowNext').disabled=flow.busy||flow.photos.length===0||(exact&&(!selected||flow.photos.length!==selected.rects.length));
    $('flowStatus').textContent='配置写真 '+flow.photos.length+(exact?' / '+flowLimit():'')+'枚　・　背景 '+(flow.bg?'1枚':'なし');
  }else{
    $('flowNext').textContent=flow.order==='photos'?'編集画面へ':selected?'写真を選択（'+selected.rects.length+'枚）':'写真を選択';
    $('flowNext').disabled=flow.busy||!selected||(flow.order==='photos'&&selected.rects.length!==flow.photos.length);
    $('flowStatus').textContent=selected?flowRatioText()+' ・ '+selected.name+' ・ '+selected.rects.length+'枚':'出力比率とレイアウトを選択してください';
  }
}
function flowRefreshKeepScroll(){
  const y=window.scrollY||0;flowRender();if(typeof window.scrollTo==='function')window.scrollTo(0,y);
}
function flowBack(){
  if(flow.busy)return;
  if(flow.phase==='photos'&&flow.order==='layouts'){flow.phase='layouts'}
  else if(flow.phase==='layouts'&&flow.order==='photos'){flow.phase='photos'}
  else flow.phase='home';
  flowRender();flowScrollTop();
}
function flowNext(){
  if(flow.busy)return false;
  if(flow.phase==='photos'){
    if(flow.order==='layouts')return flowFinish();
    if(!flow.photos.length)return false;
    if(flowT()?.rects.length!==flow.photos.length)flow.template=null;
    flow.category='ALL';flow.phase='layouts';flowRender();flowScrollTop();return true;
  }
  if(flow.phase==='layouts'){
    if(!flowT())return false;
    if(flow.order==='photos')return flowFinish();
    flow.phase='photos';flowRender();flowScrollTop();if(!flow.pool.length)$('flowFile').click();return true;
  }
  return false;
}
function flowFinish(){
  const t=flowT();if(!t||flow.busy||flow.photos.length!==t.rects.length||flow.photos.some(id=>!imageStore.has(id))||(flow.bg&&!imageStore.has(flow.bg)))return false;
  let d=flowDraft(),keep=new Set([...d.photos,...(d.background.image?[d.background.image]:[])]);
  // Discard only candidates that were not placed into this project.
  for(const id of flow.pool)if(!keep.has(id)){const item=imageStore.get(id);if(item?.url)URL.revokeObjectURL(item.url);imageStore.delete(id)}
  state=d;selectedSlot=0;selectedText=0;chosenPhoto=null;history=[];historyIndex=-1;
  filter='auto';category='ALL';expanded=true;$('countFilter').value='auto';
  $('zoom').value=100;checkpoint();
  flow.phase='editor';$('startFlow').hidden=true;$('mainEditor').hidden=false;
  refresh();flowScrollTop();
  return true;
}
async function flowLoadFiles(files){
  if(flow.busy||!files.length)return;
  flow.busy=true;flowRefreshKeepScroll();let ids=[],failed=0;
  try{
    for(const f of files){try{ids.push(await loadFile(f))}catch{failed++}}
    flowAdopt(ids);
  }finally{flow.busy=false;flowRefreshKeepScroll()}
  if(failed)toast(failed+'枚は読み込めませんでした');
  else if(ids.length)toast(ids.length+'枚の写真を読み込みました');
}
$('flowFile').addEventListener('change',e=>{const files=Array.from(e.target.files);e.target.value='';flowLoadFiles(files)});
$('startFlow').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled||flow.busy)return;const ds=b.dataset;
  if(ds.flowStart){flowSelectMode(ds.flowStart);return}
  if(ds.flowRatio){flow.ratio=ds.flowRatio;flowRefreshKeepScroll();return}
  if(ds.flowCat){flow.category=ds.flowCat;flowRefreshKeepScroll();return}
  if(ds.flowTemplate){flowChooseTemplate(ds.flowTemplate);flowRefreshKeepScroll();return}
  if(ds.flowImport){$('flowFile').click();return}
  if(ds.flowPhoto){if(flowTogglePhoto(ds.flowPhoto))flowRefreshKeepScroll();return}
  if(ds.flowBg){flowToggleBackground(ds.flowBg);flowRefreshKeepScroll();return}
  if(ds.flowClearBg){flow.bg=null;flowRefreshKeepScroll();return}
  if(ds.flowMove){if(flowReorder(ds.flowMove,Number(ds.flowDir)))flowRefreshKeepScroll();return}
});
$('startFlow').addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='flowCountFilter'){flow.countFilter=t.value;flowRefreshKeepScroll()}
  if(t.id==='flowCustomW'||t.id==='flowCustomH'){flow[t.id==='flowCustomW'?'customW':'customH']=clamp(Math.round(Number(t.value)||1),1,100);flowRefreshKeepScroll()}
});
$('flowBack').onclick=flowBack;$('flowNext').onclick=flowNext;
$('newProject').onclick=()=>{
  if(loading||$('editor').open||$('saveDialog').open)return;
  if((state.photos.length||state.background.image)&&!confirm('編集中の作品を閉じて新規作成しますか？ 保存していない画像は失われます。'))return;
  for(const item of imageStore.values())if(item.url)URL.revokeObjectURL(item.url);imageStore.clear();
  if(savedURL){URL.revokeObjectURL(savedURL);savedURL=null;savedFile=null}
  flow=flowInitial();flowRender();flowScrollTop();
};
flowRender();
