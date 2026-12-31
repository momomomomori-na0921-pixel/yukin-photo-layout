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
// Removing a candidate also removes all of its roles in the preparation.
function flowRemovePhoto(id){
  if(flow.busy||!flow.pool.includes(id))return false;
  flow.pool=flow.pool.filter(p=>p!==id);
  flow.photos=flow.photos.filter(p=>p!==id);
  if(flow.bg===id)flow.bg=null;
  const item=imageStore.get(id);
  if(item?.url)URL.revokeObjectURL(item.url);
  imageStore.delete(id);
  return true;
}
function flowGalleryOrder(){
  return [...flow.photos,...flow.pool.filter(id=>!flow.photos.includes(id))];
}
function flowReorderTo(id,target){
  if(flow.busy||id===target)return false;
  const from=flow.photos.indexOf(id),to=flow.photos.indexOf(target);
  if(from<0||to<0)return false;
  flow.photos.splice(from,1);
  flow.photos.splice(to,0,id);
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
  const preview=flow.order==='layouts'&&flowT()?
    '<div class="flow-fixed-preview" aria-label="レイアウトプレビュー"><canvas id="flowPreviewCanvas" aria-label="選択したレイアウトのプレビュー"></canvas></div>':'';
  const cards=flowGalleryOrder().map(id=>{
    const i=flow.photos.indexOf(id),bg=id===flow.bg,chosen=i>=0,meta=flowPhotoRatio(id);
    const key=esc(id);
    return '<div class="flow-photo '+(chosen?'selected ':'')+(bg?'is-bg':'')+'" data-flow-card="'+key+'">'+
      '<button class="flow-pick" data-flow-photo="'+key+'" aria-pressed="'+chosen+'" aria-label="'+esc((chosen?'配置から外す ':'配置する ')+meta)+'" '+(flow.busy?'disabled':'')+'>'+
      '<img src="'+esc(flowThumb(id))+'" alt="'+esc(meta)+'" draggable="false" loading="lazy">'+
      '<span class="order-badge '+(chosen?'':'empty')+'">'+(chosen?i+1:'＋')+'</span></button>'+
      '<button class="flow-remove" data-flow-remove="'+key+'" aria-label="読み込んだ写真を削除" title="削除" '+(flow.busy?'disabled':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button>'+
      '<span class="ratio-tag">'+esc(meta)+'</span>'+
      '<button class="bg-pick" data-flow-bg="'+key+'" aria-pressed="'+bg+'" aria-label="'+(bg?'背景指定を解除':'背景に指定')+'" '+(flow.busy?'disabled':'')+'>'+(bg?'背景 ✓':'背景')+'</button></div>';
  }).join('');
  const add='<button class="flow-add-tile" data-flow-import="yes" aria-label="写真を追加" title="写真を追加" '+(flow.busy?'disabled':'')+'><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 7v18M7 16h18"/></svg></button>';
  return preview+'<div class="flow-gallery-scroll" id="flowGalleryScroll"><div class="flow-gallery">'+cards+add+'</div>'+
    (flow.busy?'<div class="flow-busy" role="status">写真を読み込んでいます…</div>':'')+'</div>';
}
function flowRender(){
  if(flow.phase==='editor')return;
  $('mainEditor').hidden=true;$('startFlow').hidden=false;
  const home=flow.phase==='home',photoStep=flow.phase==='photos';
  $('startFlow').className='start-flow'+(photoStep?' photo-step':'')+(photoStep&&flow.order==='layouts'?' has-preview':'');
  $('flowNav').hidden=home;$('flowFooter').hidden=home;$('flowBack').disabled=flow.busy;
  if(home){$('flowBody').innerHTML=flowHomeHTML();return}
  const first=(flow.order==='photos'&&photoStep)||(flow.order==='layouts'&&!photoStep);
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
  const y=window.scrollY||0,scroll=$('flowGalleryScroll'),galleryY=scroll?.scrollTop||0;
  flowRender();
  const next=$('flowGalleryScroll');if(next)next.scrollTop=galleryY;
  if(typeof window.scrollTo==='function')window.scrollTo(0,y);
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

// Long-press reordering: leave ordinary swipes native until the hold activates.
// Touch events (non-passive move only while dragging) work with iOS WebKit;
// mouse/pen use pointer events. No HTML5 drag-and-drop dependency.
let flowDrag=null,flowDragBlockedUntil=0;
const FLOW_HOLD_MS=350;
function flowDragClickBlocked(){return Date.now()<flowDragBlockedUntil}
function flowDragBegin(target,x,y,pointer,kind){
  const button=target?.closest?.('[data-flow-photo]');
  const id=button?.dataset.flowPhoto;
  if(!button||!id||flow.phase!=='photos'||flow.busy||!flow.photos.includes(id)||flow.photos.length<2)return false;
  if(flowDrag)flowDragFinish(false);
  flowDrag={id,button,source:button.closest('[data-flow-card]'),pointer,kind,x,y,startX:x,startY:y,active:false,target:null,targetEl:null,ghost:null,frame:null,timer:null};
  const d=flowDrag;
  d.timer=setTimeout(()=>{if(flowDrag===d)flowDragActivate(d)},FLOW_HOLD_MS);
  return true;
}
function flowDragActivate(d){
  if(flowDrag!==d||flow.busy||flow.phase!=='photos'||!flow.photos.includes(d.id))return;
  d.active=true;
  d.source?.classList.add('is-drag-source');
  const rect=d.button.getBoundingClientRect(),ghost=document.createElement('div');
  ghost.className='flow-drag-ghost';ghost.setAttribute('aria-hidden','true');
  ghost.style.width=Math.min(124,Math.max(70,rect.width))+'px';
  ghost.style.height=Math.min(136,Math.max(72,rect.height))+'px';
  const img=document.createElement('img');img.src=flowThumb(d.id);img.alt='';img.draggable=false;ghost.appendChild(img);
  document.body.appendChild(ghost);d.ghost=ghost;
  flowDragPosition(d);
  if(typeof window.requestAnimationFrame==='function')d.frame=window.requestAnimationFrame(flowDragTick);
}
function flowDragPosition(d){
  if(d.ghost){
    d.ghost.style.left=(d.x-d.ghost.offsetWidth/2)+'px';
    d.ghost.style.top=(d.y-d.ghost.offsetHeight/2)+'px';
  }
  const hit=document.elementFromPoint(d.x,d.y)?.closest('[data-flow-card]');
  const id=hit?.dataset.flowCard;
  const valid=id!==d.id&&flow.photos.includes(id);
  if(d.targetEl!==hit||!valid){d.targetEl?.classList.remove('is-drop-target');d.targetEl=null;d.target=null}
  if(valid){d.targetEl=hit;d.target=id;hit.classList.add('is-drop-target')}
}
function flowDragTick(){
  const d=flowDrag;if(!d?.active)return;
  const sc=$('flowGalleryScroll');
  if(sc){
    const r=sc.getBoundingClientRect(),edge=Math.min(48,r.height/3);
    if(d.x>=r.left-16&&d.x<=r.right+16){
      let step=0;
      if(d.y<r.top+edge)step=-Math.min(14,Math.max(0,(r.top+edge-d.y)/3));
      else if(d.y>r.bottom-edge)step=Math.min(14,Math.max(0,(d.y-r.bottom+edge)/3));
      if(step){sc.scrollTop+=step;flowDragPosition(d)}
    }
  }
  if(flowDrag===d)d.frame=window.requestAnimationFrame(flowDragTick);
}
function flowDragMove(x,y,pointer){
  const d=flowDrag;if(!d||d.pointer!==pointer)return false;
  d.x=x;d.y=y;
  if(!d.active){
    if(Math.hypot(x-d.startX,y-d.startY)>10)flowDragFinish(false);
    return false;
  }
  flowDragPosition(d);return true;
}
function flowDragFinish(commit=true,pointer=null){
  const d=flowDrag;if(!d||(pointer!==null&&d.pointer!==pointer))return false;
  flowDrag=null;clearTimeout(d.timer);
  if(d.frame!==null&&typeof window.cancelAnimationFrame==='function')window.cancelAnimationFrame(d.frame);
  d.source?.classList.remove('is-drag-source');d.targetEl?.classList.remove('is-drop-target');d.ghost?.remove();
  if(d.active){
    flowDragBlockedUntil=Date.now()+450;
    if(commit&&d.target&&flowReorderTo(d.id,d.target))flowRefreshKeepScroll();
  }
  return d.active;
}
const flowSurface=$('startFlow');
flowSurface.addEventListener('contextmenu',e=>{if(e.target.closest('[data-flow-photo]'))e.preventDefault()});
flowSurface.addEventListener('dragstart',e=>{if(e.target.closest('[data-flow-photo]'))e.preventDefault()});
flowSurface.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){flowDragFinish(false);return}
  const t=e.changedTouches[0];if(t)flowDragBegin(e.target,t.clientX,t.clientY,t.identifier,'touch');
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(flowDrag?.kind!=='touch')return;
  for(const t of e.changedTouches)if(flowDragMove(t.clientX,t.clientY,t.identifier)&&e.cancelable)e.preventDefault();
},{passive:false});
document.addEventListener('touchend',e=>{
  if(flowDrag?.kind!=='touch')return;
  for(const t of e.changedTouches){
    if(flowDrag?.pointer!==t.identifier)continue;
    if(flowDrag.active)flowDragMove(t.clientX,t.clientY,t.identifier);
    if(flowDragFinish(true,t.identifier)&&e.cancelable)e.preventDefault();
  }
},{passive:false});
document.addEventListener('touchcancel',e=>{
  if(flowDrag?.kind==='touch')for(const t of e.changedTouches)flowDragFinish(false,t.identifier);
},{passive:true});
flowSurface.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||e.button!==0||e.isPrimary===false)return;
  flowDragBegin(e.target,e.clientX,e.clientY,e.pointerId,'pointer');
});
document.addEventListener('pointermove',e=>{
  if(flowDrag?.kind==='pointer'&&flowDragMove(e.clientX,e.clientY,e.pointerId)&&e.cancelable)e.preventDefault();
});
document.addEventListener('pointerup',e=>{
  if(flowDrag?.kind!=='pointer'||flowDrag.pointer!==e.pointerId)return;
  if(flowDrag.active)flowDragMove(e.clientX,e.clientY,e.pointerId);
  if(flowDragFinish(true,e.pointerId)&&e.cancelable)e.preventDefault();
});
document.addEventListener('pointercancel',e=>{if(flowDrag?.kind==='pointer')flowDragFinish(false,e.pointerId)});
window.addEventListener('blur',()=>flowDragFinish(false));
flowSurface.addEventListener('keydown',e=>{
  const id=e.target.closest('[data-flow-photo]')?.dataset.flowPhoto;
  if(!id||!flow.photos.includes(id))return;
  const dir=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:e.key==='ArrowRight'||e.key==='ArrowDown'?1:0;
  if(!dir)return;
  e.preventDefault();
  if(flowReorder(id,dir)){flowRefreshKeepScroll();document.querySelector('[data-flow-photo="'+id+'"]')?.focus()}
});
$('flowFile').addEventListener('change',e=>{const files=Array.from(e.target.files);e.target.value='';flowLoadFiles(files)});
$('startFlow').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled||flow.busy)return;const ds=b.dataset;
  if(ds.flowStart){flowSelectMode(ds.flowStart);return}
  if(ds.flowRatio){flow.ratio=ds.flowRatio;flowRefreshKeepScroll();return}
  if(ds.flowCat){flow.category=ds.flowCat;flowRefreshKeepScroll();return}
  if(ds.flowTemplate){flowChooseTemplate(ds.flowTemplate);flowRefreshKeepScroll();return}
  if(ds.flowImport){$('flowFile').click();return}
  if(ds.flowRemove){if(flowRemovePhoto(ds.flowRemove))flowRefreshKeepScroll();return}
  if(ds.flowPhoto){if(flowDragClickBlocked(ds.flowPhoto))return;if(flowTogglePhoto(ds.flowPhoto))flowRefreshKeepScroll();return}
  if(ds.flowBg){flowToggleBackground(ds.flowBg);flowRefreshKeepScroll();return}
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
