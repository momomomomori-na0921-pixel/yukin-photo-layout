'use strict';
// A separate preparation flow. The editing state remains untouched until Start.
const FLOW_RATIOS=['9:16','2:3','3:4','4:5','1:1','5:4','4:3','3:2','16:9','custom'];
const FLOW_CATEGORIES=LAYOUT_CATEGORIES;
const FLOW_MAX=Math.max(...TEMPLATES.map(t=>t.rects.length));
const flowInitial=()=>({order:null,phase:'home',pool:[],photos:[],bg:null,bgRestore:null,template:null,preset:null,presetIndex:-1,placement:[],ratio:'4:5',customW:4,customH:5,category:'ALL',countFilter:'all',busy:false});
let flow=flowInitial();
let flowOwned=new Set(),flowHistory=[],flowHistoryIndex=-1;
const flowViews={normal:{zoom:100,pan:[0,0]},full:{zoom:100,pan:[0,0]}};
const flowSnapshot=()=>JSON.stringify({pool:flow.pool,photos:flow.photos,bg:flow.bg,bgRestore:flow.bgRestore,template:flow.template,placement:flow.placement,ratio:flow.ratio,customW:flow.customW,customH:flow.customH});
function flowCheckpoint(){
  const snap=flowSnapshot();if(flowHistory[flowHistoryIndex]===snap)return;
  flowHistory=flowHistory.slice(0,flowHistoryIndex+1);flowHistory.push(snap);
  if(flowHistory.length>80)flowHistory.shift();flowHistoryIndex=flowHistory.length-1;
}
function flowResetHistory(){flowHistory=[];flowHistoryIndex=-1;flowCheckpoint()}
function flowChange(fn){flowCheckpoint();if(fn()===false)return false;flowCheckpoint();flowRefreshKeepScroll();return true}
function flowUndo(dir){
  const i=flowHistoryIndex+dir;if(flow.busy||i<0||i>=flowHistory.length)return false;
  flowHistoryIndex=i;Object.assign(flow,JSON.parse(flowHistory[i]));flowRefreshKeepScroll();return true;
}
function flowResetViews(){for(const v of Object.values(flowViews)){v.zoom=100;v.pan=[0,0]}}
// In photo-first preparation the provisional grid always follows the number of
// foreground images. Preserve the user's order when its geometry changes.
function flowReconcile(){
  if(flowIsProvisional()){
    const formal=flowFormalT();
    if(formal&&formal.rects.length!==flow.photos.length)flow.template=null;
    flow.placement=flow.photos.slice();
    return;
  }
  const t=flowT();if(!t){flow.placement=[];return}
  const n=flowPhotoCount(t),selected=flow.photos;
  const a=Array.from({length:n},(_,i)=>selected.includes(flow.placement[i])?flow.placement[i]:null);
  for(const id of selected){if(!a.includes(id)){const i=a.indexOf(null);if(i>=0)a[i]=id}}
  flow.placement=a;
  // Keep the selected photo list in actual frame order, without empty cells.
  if(selected.length<=n)flow.photos=a.filter(Boolean);
}
function flowSwapSlots(from,to){
  const t=flowT();if(flow.busy||!t||from===to||from<0||to<0||from>=flowPhotoCount(t)||to>=flowPhotoCount(t))return false;
  flowReconcile();if(!flow.placement[from])return false;
  [flow.placement[from],flow.placement[to]]=[flow.placement[to],flow.placement[from]];
  flow.photos=flow.placement.filter(Boolean);return true;
}
function flowResetArrangement(){
  if(!flowT()||flow.busy)return false;
  const selected=new Set(flow.photos);
  flow.photos=flow.pool.filter(id=>selected.has(id));flow.placement=[];flowReconcile();flowResetViews();
  return true;
}
// These are temporary, simple grids only. They never become an actual template
// or change the 44 existing formal templates. The formal selection is separate.
const FLOW_DRAFT_ROWS=[[],[1],[1,1],[1,2],[2,2],[2,3],[2,2,2],[2,2,3],[3,3,2],[3,3,3]];
function flowIsProvisional(){return flow.order==='photos'&&flow.phase==='photos'}
const flowPhotoCount=t=>t?.photoCount??t?.rects.length??0;
function presetTemplate(data,name){
  if(!data||!Array.isArray(data.slots)||!data.slots.length)return null;
  if(data.slots.some(s=>!s||![s.x,s.y,s.w,s.h].every(Number.isFinite)||s.w<=0||s.h<=0))return null;
  return {id:data.template||'preset',name,category:'PRESET',rects:data.slots.map(s=>[s.x,s.y,s.w,s.h]),shapes:data.slots.map(s=>s.shape||'rect'),photoCount:data.slots.filter(s=>!solidSlot(s)).length,solidColors:data.slots.map(s=>solidSlot(s)?s.solidColor:null),stackIndices:slotStack(data),free:!!data.free,bg:data.background?.mode==='photo'};
}
function flowFormalT(){
  if(flow.order==='preset')return flow.preset?presetTemplate(flow.preset.data,flow.preset.name):null;
  return TEMPLATES.find(t=>t.id===flow.template)||null
}
function flowChoosePreset(index){
  if(flow.busy)return false;const p=getPresets()[index],t=presetTemplate(p?.data,p?.name);
  if(!t)return false;
  const raw=clone(p.data),defaults=base();
  const data={...defaults,...raw,photos:[],signature:signaturePreset(raw.signature),background:{...defaults.background,...raw.background,image:null}};
  data.slots=raw.slots.map(s=>normalizeSlotFrame({...cropDefaults(),id:uid(),shape:'rect',frame:'none',rotation:0,free:!!raw.free,...s,photo:null,initialRect:s.initialRect||{x:s.x,y:s.y,w:s.w,h:s.h}},data.border));
  normalizeOutputSettings(data);data.texts=cleanTexts(raw.texts);if(data.signature)ensureBuiltinSign();
  data.ratio=FLOW_RATIOS.includes(data.ratio)?data.ratio:defaults.ratio;
  data.customW=clamp(Number(data.customW)||4,1,100);data.customH=clamp(Number(data.customH)||5,1,100);
  flow.preset={name:p.name,data};flow.presetIndex=index;flow.template=data.template;
  flow.ratio=data.ratio;flow.customW=data.customW;flow.customH=data.customH;
  flow.photos=flow.photos.slice(0,flowPhotoCount(t));flow.placement=[];flowReconcile();flowResetViews();return true
}
function flowProvisionalT(){
  const n=clamp(flow.photos.length,0,FLOW_MAX),rows=FLOW_DRAFT_ROWS[n]||[],rects=[];
  for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y];x++)rects.push([100*x/rows[y],100*y/rows.length,100/rows[y],100/rows.length]);
  return {id:'draft-'+n,name:'仮レイアウト',category:'BASIC',rects,provisional:true};
}
function flowT(){return flowIsProvisional()?flowProvisionalT():flowFormalT()}
function flowAspect(){return flow.ratio==='custom'?clamp(flow.customW/flow.customH,.1,10):flow.ratio.split(':').map(Number).reduce((a,b)=>a/b)}
function flowRatioText(){return flow.ratio==='custom'?flow.customW+':'+flow.customH:flow.ratio}
function flowLimit(){return flow.order!=='photos'&&flowT()?flowPhotoCount(flowT()):FLOW_MAX}
function flowEligible(){return orderedTemplates().filter(t=>(flow.category==='ALL'||t.category===flow.category)&&(flow.order==='photos'?t.rects.length===flow.photos.length:flow.countFilter==='all'||t.rects.length===Number(flow.countFilter)))}
function flowFormatAspect(r){
  if(!Number.isFinite(r)||r<=0)return '—';
  const common=[[1,1],[4,5],[5,4],[2,3],[3,2],[3,4],[4,3],[9,16],[16,9],[1,2],[2,1],[21,9],[9,21],[1,3],[3,1]];
  const match=common.find(([a,b])=>Math.abs(r/(a/b)-1)<.012);
  return match?match.join(':'):r>1?Number(r.toFixed(2))+':1':'1:'+Number((1/r).toFixed(2));
}
function flowPhotoRatio(id){const item=imageStore.get(id),im=item?.img;if(!im)return '—';const w=item.sourceWidth||im.naturalWidth||im.width,h=item.sourceHeight||im.naturalHeight||im.height,r=w/h;return (Math.abs(r-1)<.015?'正方形':r>1?'横':'縦')+' '+flowFormatAspect(r)}
function flowThumb(id){return imageThumb(id)}
function flowSelectMode(mode,openPicker=true){
  if(flow.busy)return;
  if(flow.order!==mode)flow.bgRestore=null;
  flow.order=mode;flow.category='ALL';flow.countFilter='all';flow.template=null;flow.preset=null;flow.presetIndex=-1;flow.placement=[];
  flow.phase=mode==='photos'?'photos':mode==='preset'?'presets':'layouts';
  flowReconcile();flowResetViews();flowResetHistory();flowRender();
  if(mode==='photos'&&openPicker&&!flow.pool.length)$('flowFile').click();
  flowScrollTop();
}
let flowScrollLocked=false;
function flowSetScrollLock(fixed){
  if(fixed===flowScrollLocked)return;
  flowScrollLocked=fixed;
  document.documentElement?.classList.toggle('flow-preparing',fixed);
  if(fixed&&typeof window.scrollTo==='function')window.scrollTo(0,0);
}
// Match PHOTO FRAME: collapse once per editing session and keep the compact
// heading in the sticky preview. Preserve the original action button nodes.
function resetMainHeading(){
  $('mainHeading').appendChild($('headingActions'));
  $('mainHeading').hidden=false;$('miniHeading').hidden=true;
}
function compactMainHeading(){
  const main=$('mainEditor'),heading=$('mainHeading'),mini=$('miniHeading');
  if(main.hidden||heading.hidden||window.scrollY<=0)return false;
  // In landscape the settings have their own scroll region; do not collapse.
  if(window.matchMedia?.('(orientation: landscape) and (max-height: 600px)').matches)return false;
  // The sticky edge can be below the layout viewport's y=0 on iPhone PWA.
  // Collapse only after the full heading has passed that visible edge.
  const stickyTop=mainPreviewStickyTop();
  if(heading.getBoundingClientRect().bottom>stickyTop)return false;
  const workspace=$('mainWorkspace'),y=window.scrollY,before=workspace.getBoundingClientRect().top+y;
  $('miniHeadingActions').appendChild($('headingActions'));mini.hidden=false;heading.hidden=true;
  // Measure document coordinates, not just viewport coordinates: WebKit can
  // adjust scrollY when content above the scroll position disappears.
  const after=workspace.getBoundingClientRect().top+window.scrollY;
  const target=Math.max(0,y+after-before);
  if(Math.abs(window.scrollY-target)>.5)window.scrollTo(0,target);
  return true;
}
window.addEventListener('scroll',compactMainHeading,{passive:true});

function flowScrollTop(){
  const scroll=$('flowGalleryScroll')||$('flowLayoutScroll');
  if(scroll)scroll.scrollTop=0;
  if(!flowScrollLocked&&typeof window.scrollTo==='function')window.scrollTo(0,0);
}
function flowChooseTemplate(id){
  const t=TEMPLATES.find(t=>t.id===id);if(!t||flow.busy)return false;
  if(flow.order==='photos'&&t.rects.length!==flow.photos.length)return false;
  if(flow.template!==t.id){flow.template=t.id;flow.placement=[];flowResetViews()}
  if(flow.order==='layouts'&&flow.photos.length>t.rects.length)flow.photos=flow.photos.slice(0,t.rects.length);
  flowReconcile();return true;
}
function flowAdopt(ids){
  for(const id of ids){if(!imageStore.has(id)||flow.pool.includes(id))continue;flowOwned.add(id);flow.pool.push(id);if(flow.photos.length<flowLimit()&&id!==flow.bg)flow.photos.push(id)}
  flowReconcile();
}
function flowTogglePhoto(id){
  if(flow.busy||!flow.pool.includes(id))return false;
  const i=flow.photos.indexOf(id);
  if(i>=0){flow.photos.splice(i,1);if(id===flow.bg)flow.bgRestore=null;flowReconcile();return true}
  if(flow.photos.length>=flowLimit()){toast('配置写真は'+flowLimit()+'枚までです');return false}
  flow.photos.push(id);if(id===flow.bg)flow.bgRestore=null;flowReconcile();return true;
}
// Photo-first: switching/clearing a background should not silently lose a
// foreground photo that was automatically removed when it became a background.
// Remember its former index, but respect explicit foreground deselection.
function flowToggleBackground(id){
  if(flow.busy||!flow.pool.includes(id))return false;
  const old=flow.bg,clearing=old===id;
  if(flow.order==='photos'){
    const restore=flow.bgRestore;
    const nextWasPlaced=!clearing&&flow.photos.includes(id);
    // Restore before removing the next background, so relative ordering of
    // the other photos remains intact even when the new background precedes it.
    if(old&&restore?.id===old&&flow.pool.includes(old)&&!flow.photos.includes(old)){
      if(flow.photos.length<FLOW_MAX||nextWasPlaced){
        flow.photos.splice(clamp(restore.index,0,flow.photos.length),0,old);
      }else{
        toast('以前の背景写真は候補に戻りました（配置は'+FLOW_MAX+'枚まで）');
      }
    }
    flow.bg=clearing?null:id;flow.bgRestore=null;
    if(!clearing){
      const index=flow.photos.indexOf(id);
      if(index>=0){flow.photos.splice(index,1);flow.bgRestore={id,index}}
    }
    flowReconcile();return true;
  }
  // Layout-first retains its exact slot-count semantics.
  flow.bgRestore=null;
  if(clearing){flow.bg=null;return true}
  flow.bg=id;
  const i=flow.photos.indexOf(id);if(i>=0)flow.photos.splice(i,1);
  flowReconcile();return true;
}
// Removing a candidate also removes all of its roles in the preparation.
function flowRemovePhoto(id){
  if(flow.busy||!flow.pool.includes(id))return false;
  flow.pool=flow.pool.filter(p=>p!==id);
  flow.photos=flow.photos.filter(p=>p!==id);
  if(flow.bg===id){flow.bg=null;flow.bgRestore=null;}
  // Keep deleted candidates in memory until the project opens, so undo is lossless.
  flowReconcile();return true;
}
function flowGalleryOrder(){
  // Keep the source gallery stable when choosing/removing roles in photo-first;
  // the numeric badges always indicate the current placement order.
  if(flow.order==='photos')return flow.pool.slice();
  return [...flow.photos,...flow.pool.filter(id=>!flow.photos.includes(id))];
}
function flowDraft(){
  const t=flowT();if(!t)return null;
  if(flow.order==='preset'&&flow.preset){
    flowReconcile();const d=clone(flow.preset.data);
    d.photos=flow.photos.slice();let i=0;d.slots.forEach(s=>s.photo=solidSlot(s)?null:flow.placement[i++]||null);
    d.background.image=flow.bg;if(flow.bg)d.background.mode='photo';
    return d;
  }
  const d=base();
  d.template=t.id;d.ratio=flow.ratio;d.customW=flow.customW;d.customH=flow.customH;
  flowReconcile();d.photos=flow.photos.slice(0,t.rects.length);d.slots=slotsFor(t,flow.placement);
  d.free=!!t.free;d.border=0;
  d.background.mode=flow.bg?'photo':'color';d.background.image=flow.bg;
  // If a full-bleed grid would hide the chosen background entirely, reveal it with a
  // small initial outer margin. It remains adjustable (including zero) in the editor.
  if(flow.bg&&!t.free){
    // An intentionally visible background while choosing photos, not a
    // change to the final template's existing margin defaults.
    d.outer=t.provisional?8:2;
    if(t.provisional)d.gap=2;
  }
  return d;
}
const FLOW_ICONS={"reset": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4l-4 4 4 4 M8 8h4a6 6 0 1 1-6 6\"/></svg>", "undo": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 14 4 9l5-5 M4 9h10a6 6 0 0 1 0 12\"/></svg>", "redo": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 14 4 9l5-5 M4 9h10a6 6 0 0 1 0 12\" transform=\"translate(24 0) scale(-1 1)\"/></svg>", "full": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 3H3v5 M16 3h5v5 M21 16v5h-5 M3 16v5h5\"/></svg>"};

function flowToolbar(){
  const kind='normal',prefix='flow',v=flowViews.normal;
  const button=(tool,label,art,disabled=false)=>'<button type="button" class="icon-btn" data-flow-tool="'+tool+'" data-view="'+kind+'" aria-label="'+label+'" title="'+label+'" '+(disabled?'disabled':'')+'>'+art+'</button>';
  return '<div class="toolbar flow-toolbar">'+button('reset','配置順を初期化',FLOW_ICONS.reset,flow.busy)+button('undo','元に戻す',FLOW_ICONS.undo,flow.busy||flowHistoryIndex<=0)+button('redo','やり直す',FLOW_ICONS.redo,flow.busy||flowHistoryIndex>=flowHistory.length-1)+button('full','全画面プレビュー',FLOW_ICONS.full)+
    '<span class="zoom-label">プレビュー <button class="plain" data-flow-tool="zoom-reset" data-view="'+kind+'" id="'+prefix+'ZoomReset">'+Math.round(v.zoom)+'%</button></span><input id="'+prefix+'Zoom" data-flow-zoom="'+kind+'" type="range" min="100" max="500" value="'+Math.round(v.zoom)+'" aria-label="プレビュー倍率"></div>';
}
function flowPreviewHTML(){
  if(!flowT())return '';
  return '<div class="flow-preview-card"><div id="flowPreviewTools">'+flowToolbar()+'</div><div class="flow-preview-stage" id="flowPreviewStage" data-flow-stage="normal"><canvas id="flowPreviewCanvas" aria-label="'+(flowIsProvisional()?'仮レイアウト':'レイアウト')+'プレビュー。配置写真を長押しして別のコマへ移動"></canvas></div></div>';
}
function flowStage(kind){return $(kind==='full'?'flowFullStage':'flowPreviewStage')}
function flowCanvas(kind){return $(kind==='full'?'flowFullCanvas':'flowPreviewCanvas')}
function flowFitSize(w,h,r,padding=12){
  if(!(w>0&&h>0&&Number.isFinite(r)&&r>0))return null;
  const cw=Math.min(Math.max(1,w-padding),Math.max(1,h-padding)*r);
  return [cw,cw/r];
}
function flowApplyView(kind){
  const c=flowCanvas(kind),stage=flowStage(kind),v=flowViews[kind];if(!c||!stage)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const size=flowFitSize(w,h,c.width/c.height,kind==='full'?0:12);if(!size)return;
  const [cw,ch]=size;
  c.style.width=cw+'px';c.style.height=ch+'px';
  const k=v.zoom/100,dx=Math.max(0,(cw*k-w)/2),dy=Math.max(0,(ch*k-h)/2);
  v.pan=[clamp(v.pan[0],-dx,dx),clamp(v.pan[1],-dy,dy)];
  c.style.transform='translate(-50%,-50%) translate('+v.pan[0]+'px,'+v.pan[1]+'px) scale('+k+')';
  if(kind==='normal'){
    if($('flowZoom'))$('flowZoom').value=Math.round(v.zoom);
    if($('flowZoomReset'))$('flowZoomReset').textContent=Math.round(v.zoom)+'%';
  }
}
function flowSetZoom(kind,value){
  const v=flowViews[kind];if(!v)return;
  v.zoom=clamp(Number(value)||100,100,500);if(v.zoom===100)v.pan=[0,0];
  flowApplyView(kind);
}
const flowSizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>{
  if(flow.phase==='editor')return;
  flowApplyView('normal');if(flowFullIsOpen())flowApplyView('full');
}):null;
function flowObserveStages(){
  flowSizeObserver?.disconnect?.();
  if(flow.phase==='editor')return;
  const normal=flowStage('normal');if(normal)flowSizeObserver?.observe(normal);
  if(flowFullIsOpen()){const full=flowStage('full');if(full)flowSizeObserver?.observe(full)}
}
function flowReflowViews(){
  if(flow.phase==='editor'||flow.phase==='home')return;
  flowApplyView('normal');if(flowFullIsOpen())flowApplyView('full');
}
// Safari may retain detached canvas backing stores. Release the old bitmap
// before replacing the preparation DOM, and release the full-screen one on exit.
function flowReleaseBitmap(kind){
  const c=flowCanvas(kind);if(c){c.width=1;c.height=1}
}
let flowPreviewWarning=false;
function flowPaintPreview(){
  if(!flowT()||flow.phase==='editor')return;
  const d=flowDraft(),before=state;
  let failed=false;
  try{
    state=d;
    for(const kind of ['normal','full']){
      const c=flowCanvas(kind);if(!c||(kind==='full'&&!flowFullIsOpen()))continue;
      // A failed preview must not interrupt the ratio or Next button handler.
      try{paint(c,kind==='full'?1600:1000,true);flowApplyView(kind)}
      catch(e){
        try{flowReleaseBitmap(kind);paint(c,kind==='full'?900:600,true);flowApplyView(kind)}
        catch(err){failed=true;flowReleaseBitmap(kind);console.warn('Preparation preview unavailable',err)}
      }
    }
  }finally{state=before}
  if(failed&&!flowPreviewWarning){flowPreviewWarning=true;toast('プレビューを表示できませんでした。編集画面へ進めます。')}
  if(!failed)flowPreviewWarning=false;
}
// Stable full-screen overlay, with no controls over the artwork.
function flowFullIsOpen(){return !$('flowFullDialog').hidden}
function flowOpenFull(){
  if(!flowT()||flow.busy||flowFullIsOpen())return false;
  flowGestureCancel();
  flowViews.full={zoom:100,pan:[0,0]};
  $('startFlow').inert=true;$('flowFullDialog').hidden=false;
  $('flowFullDialog').focus({preventScroll:true});
  flowPaintPreview();flowObserveStages();
  if(typeof window.requestAnimationFrame==='function')window.requestAnimationFrame(flowReflowViews);
  return true;
}
function flowCloseFull(){
  if(!flowFullIsOpen()){$('startFlow').inert=false;return false}
  // Always hide the layer and unlock the preparation screen first; no
  // native close event, repaint, gesture or asynchronous callback is required.
  $('flowFullDialog').hidden=true;$('startFlow').inert=false;
  flowGestureCancel();flowReleaseBitmap('full');flowObserveStages();flowReflowViews();
  $('flowPreviewTools')?.querySelector('[data-flow-tool="full"]')?.focus({preventScroll:true});
  return true;
}
function flowHomeHTML(){
  const a='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="6" width="20" height="20" rx="3"/><path d="M3.5 16v9a4 4 0 0 0 4 4h10M11 21l5.5-6 4.3 4.3 2.6-2.6 4.2 4.4"/><circle cx="23" cy="11.5" r="1.8"/></svg>';
  const b='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="24" height="24" rx="3"/><path d="M4 15h24M16 15v13"/></svg>';
  const c='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="22" height="24" rx="3"/><path d="M11 4v13l5-3 5 3V4M10 23h12"/></svg>';
  return '<div class="flow-home"><button class="flow-choice" data-flow-start="photos"><span class="choice-icon">'+a+'</span><span><strong>写真から始める</strong><small>写真を選んでレイアウトを探す</small></span><span class="arrow">›</span></button><button class="flow-choice layout" data-flow-start="layouts"><span class="choice-icon">'+b+'</span><span><strong>レイアウトから始める</strong><small>好きなコマ割りに写真を配置する</small></span><span class="arrow">›</span></button><button class="flow-choice preset" data-flow-start="preset"><span class="choice-icon">'+c+'</span><span><strong>プリセットを使用</strong><small>保存したデザインで写真を選ぶ</small></span><span class="arrow">›</span></button></div>';
}
function flowPresetHTML(){
  const cards=getPresets().map((p,i)=>{
    const t=presetTemplate(p?.data,p?.name);if(!t)return '';
    const d=p.data,rt=d.ratio==='custom'?(Number(d.customW)||4)+':'+(Number(d.customH)||5):FLOW_RATIOS.includes(d.ratio)?d.ratio:'4:5',a=rt.split(':').map(Number),aspect=clamp(a[0]/a[1],.1,10);
    return '<button class="flow-preset-card" data-flow-preset="'+i+'" aria-pressed="'+(flow.presetIndex===i)+'">'+thumbHTML(t,aspect)+'<span><strong>'+esc(p.name)+'</strong><small>'+esc(rt)+' ・ '+flowPhotoCount(t)+'枚'+(t.bg?' ・ 背景写真':'')+'</small></span><span class="arrow">›</span></button>';
  }).filter(Boolean);
  return '<div class="flow-preset-list">'+(cards.length?cards.join(''):'<div class="flow-panel flow-preset-empty">保存済みのプリセットはありません。<small>編集画面でデザインを保存すると、ここから使えます。</small></div>')+'</div>';
}
function flowLayoutHTML(){
  const eligible=flowEligible(),selected=flowT();let ratioBtns=FLOW_RATIOS.map(r=>'<button data-flow-ratio="'+r+'" aria-pressed="'+(r===flow.ratio)+'">'+(r==='custom'?'自由':r)+'</button>').join('');
  let custom=flow.ratio==='custom'?'<div class="fields" style="margin-top:8px"><label>横<input id="flowCustomW" type="number" min="1" max="100" value="'+flow.customW+'"></label><label>縦<input id="flowCustomH" type="number" min="1" max="100" value="'+flow.customH+'"></label></div>':'';
  const count=flow.order==='photos'?'<span class="flow-count">'+flow.photos.length+'枚用レイアウト</span>':'<select id="flowCountFilter" aria-label="配置枚数"><option value="all">すべての枚数</option>'+Array.from({length:FLOW_MAX},(_,i)=>'<option value="'+(i+1)+'" '+(flow.countFilter===String(i+1)?'selected':'')+'>'+(i+1)+'枚</option>').join('')+'</select>';
  const cats=FLOW_CATEGORIES.map(c=>'<button data-flow-cat="'+c+'" aria-pressed="'+(flow.category===c)+'">'+(c==='ALL'?'すべて':c)+'</button>').join('');
  const cards=eligible.map(t=>'<button class="flow-template" data-flow-template="'+t.id+'" aria-pressed="'+(t.id===flow.template)+'" title="'+esc(t.name)+'">'+thumbHTML(t,flowAspect())+'<span class="flow-tpl-label">'+esc(t.name)+'</span><span class="flow-tpl-count">'+t.rects.length+'枚'+(t.bg?' ＋ 背景推奨':'')+'</span></button>').join('');
  return (selected?flowPreviewHTML():'')+'<div id="flowLayoutScroll" class="flow-layout-scroll"><div class="flow-panel"><h3>出力比率</h3><div class="flow-ratios">'+ratioBtns+'</div>'+custom+'</div>'+
    '<div class="flow-panel"><div class="flow-heading"><h3>レイアウト</h3>'+count+'</div><div class="flow-categories">'+cats+'</div><div class="flow-templates">'+(cards||'<div class="empty">このカテゴリーに該当するレイアウトはありません</div>')+'</div></div></div>';
}

function flowPhotoHTML(){
  const preview=flowT()?flowPreviewHTML():'';
  const cards=flowGalleryOrder().map(id=>{
    const chosen=flow.photos.includes(id),i=flowT()?flow.placement.indexOf(id):flow.photos.indexOf(id),bg=id===flow.bg,meta=flowPhotoRatio(id),key=esc(id),im=imageStore.get(id)?.img;
    const item=imageStore.get(id),w=item?.sourceWidth||im?.naturalWidth||im?.width||1,h=item?.sourceHeight||im?.naturalHeight||im?.height||1;
    return '<div class="flow-photo '+(chosen?'selected ':'')+(bg?'is-bg':'')+'"><div class="flow-thumb-frame" style="--photo-ratio:'+w+'/'+h+';--photo-aspect:'+(w/h)+'">'+
      '<button class="flow-pick" data-flow-photo="'+key+'" aria-pressed="'+chosen+'" aria-label="'+esc((chosen?'配置から外す ':'配置する ')+meta)+'" '+(flow.busy?'disabled':'')+'><img src="'+esc(flowThumb(id))+'" alt="'+esc(meta)+'" draggable="false" loading="lazy">'+
      '<span class="order-badge '+(chosen?'':'empty')+'">'+(chosen?i+1:'＋')+'</span></button>'+
      '<button class="flow-remove" data-flow-remove="'+key+'" aria-label="読み込んだ写真を削除" title="削除" '+(flow.busy?'disabled':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button>'+
      '<button class="bg-pick" data-flow-bg="'+key+'" aria-pressed="'+bg+'" aria-label="'+(bg?'背景指定を解除':'背景に指定')+'" '+(flow.busy?'disabled':'')+'>'+(bg?'背景 ✓':'背景')+'</button></div></div>';
  }).join('');
  const add='<button class="flow-add-tile" data-flow-import="yes" aria-label="写真を追加" title="写真を追加" '+(flow.busy?'disabled':'')+'><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 7v18M7 16h18"/></svg></button>';
  return preview+'<div class="flow-gallery-scroll'+(flow.order==='photos'?' flow-photo-first':'')+'" id="flowGalleryScroll"><div class="flow-gallery">'+cards+add+'</div>'+
    (flow.busy?'<div class="flow-busy" role="status">写真を読み込んでいます…</div>':'')+'</div>';
}
function flowRender(){
  if(flow.phase==='editor'){flowCloseFull();return}
  $('mainEditor').hidden=true;$('startFlow').hidden=false;
  const home=flow.phase==='home',photoStep=flow.phase==='photos',presetStep=flow.phase==='presets',hasPreview=!!flowT()&&!home&&!presetStep;
  if(!hasPreview)flowCloseFull();
  $('startFlow').inert=flowFullIsOpen();
  flowGestureCancel();
  flowReleaseBitmap('normal');
  flowSetScrollLock(photoStep||hasPreview);
  $('startFlow').className='start-flow'+(photoStep||hasPreview?' photo-step':'')+(hasPreview?' has-preview':'')+(!photoStep&&hasPreview?' layout-preview-step':'');
  $('flowNav').hidden=home;$('flowFooter').hidden=home;$('flowBack').disabled=flow.busy;
  if(home){$('flowBody').innerHTML=flowHomeHTML();flowObserveStages();return}
  if(presetStep){
    const chosen=flowFormalT();$('flowTitle').textContent='プリセットを選択';$('flowStep').textContent='準備 1/2';
    $('flowBody').innerHTML=flowPresetHTML();$('flowNext').textContent=chosen?'写真を選択（'+flowPhotoCount(chosen)+'枚）':'写真を選択';
    $('flowNext').disabled=!chosen;$('flowStatus').textContent=chosen?chosen.name:'プリセットを選択してください';flowObserveStages();return;
  }
  const first=(flow.order==='photos'&&photoStep)||(flow.order==='layouts'&&!photoStep);
  $('flowTitle').textContent=photoStep?'写真を選択':'レイアウトを選択';$('flowStep').textContent=first?'準備 1/2':'準備 2/2';
  $('flowBody').innerHTML=photoStep?flowPhotoHTML():flowLayoutHTML();
  const selected=flowT();
  if(photoStep){
    const exact=flow.order!=='photos';
    $('flowNext').textContent=exact?'編集画面へ':'レイアウトを選択';
    $('flowNext').disabled=flow.busy||(!exact&&flow.photos.length===0)||(exact&&(!selected||flow.photos.length!==flowPhotoCount(selected)));
    $('flowStatus').textContent=(exact?'配置写真 ':'仮配置 ')+flow.photos.length+(exact?' / '+flowLimit():'')+'枚　・　背景 '+(flow.bg?'1枚':'なし')+(flow.order==='photos'&&flow.bg&&!flow.photos.length?'（配置写真を選択）':'');
  }else{
    $('flowNext').textContent=flow.order==='photos'?'編集画面へ':selected?'写真を選択（'+selected.rects.length+'枚）':'写真を選択';
    $('flowNext').disabled=flow.busy||!selected||(flow.order==='photos'&&selected.rects.length!==flow.photos.length);
    $('flowStatus').textContent=(selected?flowRatioText()+' ・ '+selected.name+' ・ '+selected.rects.length+'枚':'出力比率とレイアウトを選択してください')+(flow.order==='photos'&&flow.bg?' ・ 背景1枚':'');
  }
  // Measure only after the footer is populated and the fixed grid is complete.
  if(hasPreview)flowPaintPreview();
  flowObserveStages();
}
function flowRefreshKeepScroll(){
  const fixedBefore=flowScrollLocked,y=window.scrollY||0,scroll=$('flowGalleryScroll')||$('flowLayoutScroll');
  const galleryY=fixedBefore?(scroll?.scrollTop??0):y;
  flowGestureCancel();flowRender();
  const next=$('flowGalleryScroll')||$('flowLayoutScroll');
  if(flowScrollLocked){if(next)next.scrollTop=galleryY}
  else if(typeof window.scrollTo==='function')window.scrollTo(0,fixedBefore?galleryY:y);
}
function flowBack(){
  if(flow.busy)return;
  if(flow.phase==='photos'&&flow.order==='preset'){flow.phase='presets'}
  else if(flow.phase==='photos'&&flow.order==='layouts'){flow.phase='layouts'}
  else if(flow.phase==='layouts'&&flow.order==='photos'){flow.phase='photos'}
  else flow.phase='home';
  flowReconcile();flowResetViews();flowResetHistory();flowRender();flowScrollTop();
}
function flowNext(){
  if(flow.busy)return false;
  if(flow.phase==='presets'){if(!flow.preset)return false;flow.phase='photos';flowReconcile();flowResetViews();flowResetHistory();flowRender();flowScrollTop();if(!flow.pool.length&&flowPhotoCount(flowT())>0)$('flowFile').click();return true}
  if(flow.phase==='photos'){
    if(flow.order!=='photos')return flowFinish();
    if(!flow.photos.length)return false;
    // The provisional grid may have been reordered. Carry that order, but
    // do not silently turn a provisional layout into a formal selection.
    if(flowFormalT()?.rects.length!==flow.photos.length)flow.template=null;
    flow.category='ALL';flow.phase='layouts';flow.placement=flow.photos.slice();flowReconcile();flowResetViews();flowResetHistory();flowRender();flowScrollTop();return true;
  }
  if(flow.phase==='layouts'){
    if(!flowT())return false;
    if(flow.order==='photos')return flowFinish();
    flow.phase='photos';flowResetViews();flowResetHistory();flowRender();flowScrollTop();if(!flow.pool.length)$('flowFile').click();return true;
  }
  return false;
}
function flowFinish(){
  const t=flowFormalT();if(flowIsProvisional()||!t||flow.busy||flow.photos.length!==flowPhotoCount(t)||flow.photos.some(id=>!imageStore.has(id))||(flow.bg&&!imageStore.has(flow.bg)))return false;
  let d=flowDraft(),keep=new Set([...flow.pool,...d.photos,...(d.background.image?[d.background.image]:[])]);
  // Every still-loaded candidate remains accessible in the editor; explicitly
  // deleted preparation photos are discarded, while undo keeps active data.
  for(const id of flowOwned)if(!keep.has(id)){const item=imageStore.get(id);if(item?.url)URL.revokeObjectURL(item.url);imageStore.delete(id)}
  d.photoPool=uniquePhotos([...flow.pool,...d.photos,d.background.image]);
  const startOrder=d.photos.slice();
  if(flow.bgRestore?.id&&!startOrder.includes(flow.bgRestore.id))startOrder.splice(clamp(flow.bgRestore.index,0,startOrder.length),0,flow.bgRestore.id);
  d.photoOrder=uniquePhotos([...startOrder,...d.photoPool]);
  d.preparedLayout=preparedLayoutFrom(d);
  d.bgRestore=flow.bgRestore?.id||null;
  flowOwned.clear();flowResetHistory();state=d;selectedSlot=0;selectedText=0;chosenPhoto=null;history=[];historyIndex=-1;
  filter='auto';category='ALL';expanded=true;$('countFilter').value='auto';
  mainPreviewPan=[0,0];$('zoom').value=100;checkpoint();
  flowCloseFull();flowGestureCancel();flowReleaseBitmap('normal');flow.phase='editor';flowSetScrollLock(false);flowObserveStages();$('startFlow').hidden=true;$('mainEditor').hidden=false;resetMainHeading();
  $('photosPanel').open=false;$('layoutPanel').open=false;$('fontLicensePanel').open=false;resetPresetPanel(flow.order==='preset'?flow.presetIndex:-1);refresh();flowScrollTop();
  return true;
}
async function flowLoadFiles(files){
  if(flow.busy||!files.length)return;
  flowCheckpoint();flow.busy=true;flowRefreshKeepScroll();let ids=[],failed=0;
  try{
    for(const f of files){try{ids.push(await loadFile(f))}catch{failed++}}
    flowAdopt(ids);flowCheckpoint();
  }finally{flow.busy=false;flowRefreshKeepScroll()}
  if(failed)toast(failed+'枚は読み込めませんでした');
  else if(ids.length)toast(ids.length+'枚の写真を読み込みました');
}

// Geometry uses the exact same slotRect and shape as export; hit the topmost
// visible cell even in overlapping/elliptical layouts, at any preview zoom.
function flowGeometry(canvas){
  if(!canvas||!flowT())return [];
  const d=flowDraft(),before=state;
  try{state=d;return d.slots.map((s,i)=>({...slotRect(s,canvas.width,canvas.height),shape:s.shape,photo:s.photo,rotation:s.rotation||0,visible:s.visible!==false,solid:solidSlot(s),z:Number.isFinite(s.stackOrder)?s.stackOrder:i})).filter(s=>!s.solid)}
  finally{state=before}
}
function flowHit(canvas,x,y){
  if(!canvas)return -1;
  const b=canvas.getBoundingClientRect();
  if(!b.width||!b.height)return -1;
  const px=(x-b.left)*canvas.width/b.width,py=(y-b.top)*canvas.height/b.height;
  if(px<0||py<0||px>canvas.width||py>canvas.height)return -1;
  const rs=flowGeometry(canvas);
  for(const i of rs.map((_,i)=>i).sort((a,b)=>rs[b].z-rs[a].z||b-a)){
    const r=rs[i],dx=px-r.x-r.w/2,dy=py-r.y-r.h/2;
    if(!r.visible)continue;const a=-r.rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    if(pointInShape(dx*c-dy*s,dx*s+dy*c,r.w,r.h,r.shape))return i;
  }
  return -1;
}
let flowGesture=null;
const flowFullTap=makeFullPreviewTapExit(flowFullIsOpen,flowCloseFull,()=>flowSetZoom('full',100));
const FLOW_HOLD_MS=350;
function flowGestureBase(g){
  const v=flowViews[g.kind];g.baseline={zoom:v.zoom,pan:[...v.pan],points:[...g.points.values()].map(p=>[...p])};
}
function flowClearHold(g){if(g.timer!==null){clearTimeout(g.timer);g.timer=null}}
function flowRemoveDragVisuals(g){g.ghost?.remove();g.sourceBox?.remove();g.targetBox?.remove();g.ghost=g.sourceBox=g.targetBox=null}
function flowGestureCancel(clearTap=true){
  if(clearTap!==false)flowFullTap.cancel();
  if(!flowGesture)return;
  const g=flowGesture;flowGesture=null;flowClearHold(g);flowRemoveDragVisuals(g);
  for(const id of g.points.keys())if(typeof id==='number')try{g.stage.releasePointerCapture?.(id)}catch{}
}
function flowOutline(g,el,i){
  if(!el)return;const r=flowGeometry(g.canvas)[i];if(!r){el.hidden=true;return}
  const c=g.canvas.getBoundingClientRect(),s=g.stage.getBoundingClientRect(),kx=c.width/g.canvas.width,ky=c.height/g.canvas.height;
  el.hidden=false;Object.assign(el.style,{left:(c.left-s.left+r.x*kx)+'px',top:(c.top-s.top+r.y*ky)+'px',width:r.w*kx+'px',height:r.h*ky+'px',borderRadius:r.shape==='ellipse'||r.shape==='circle'?'50%':'2px',transform:'rotate('+r.rotation+'deg)'});
}
function flowDragPosition(g,x,y){
  const s=g.stage.getBoundingClientRect();
  g.target=flowHit(g.canvas,x,y);
  if(g.ghost){g.ghost.style.left=(x-s.left-g.ghost.offsetWidth/2)+'px';g.ghost.style.top=(y-s.top-g.ghost.offsetHeight/2)+'px'}
  flowOutline(g,g.targetBox,g.target===g.source?-1:g.target);
}
function flowActivateHold(g){
  if(flowGesture!==g||g.points.size!==1||g.mode!=='pending'||flow.busy||g.source<0||!flow.placement[g.source])return false;
  flowClearHold(g);flowFullTap.cancel();g.mode='drag';
  const make=(cls)=>{const el=document.createElement('div');el.className=cls;el.setAttribute('aria-hidden','true');g.stage.appendChild(el);return el};
  g.sourceBox=make('flow-cell-outline flow-cell-source');g.targetBox=make('flow-cell-outline flow-cell-target');
  flowOutline(g,g.sourceBox,g.source);
  g.ghost=make('flow-cell-ghost');
  const r=flowGeometry(g.canvas)[g.source],ratio=r.w/r.h;
  const w=Math.min(108,108*ratio),h=Math.min(108,108/ratio);
  Object.assign(g.ghost.style,{width:Math.max(32,w)+'px',height:Math.max(32,h)+'px',borderRadius:r.shape==='circle'||r.shape==='ellipse'?'50%':'2px'});
  const img=document.createElement('img');img.src=flowThumb(flow.placement[g.source]);img.alt='';img.draggable=false;g.ghost.appendChild(img);
  const [x,y]=[...g.points.values()][0];flowDragPosition(g,x,y);return true;
}
function flowPointerDown(stage,kind,e){
  if(flow.busy||!flowT()||flow.phase==='editor'||e.button>0||(kind==='full')!==flowFullIsOpen())return false;
  const c=flowCanvas(kind);if(!c)return false;
  if(flowGesture&&flowGesture.stage!==stage)flowGestureCancel();
  if(!flowGesture){
    if(kind==='full')flowFullTap.begin();
    const source=flowHit(c,e.clientX,e.clientY);
    flowGesture={stage,canvas:c,kind,points:new Map(),mode:'pending',source,target:-1,timer:null,ghost:null,sourceBox:null,targetBox:null,started:Date.now()};
  }
  const g=flowGesture;if(g.points.has(e.pointerId))return false;g.points.set(e.pointerId,[e.clientX,e.clientY]);
  if(typeof e.pointerId==='number')try{stage.setPointerCapture?.(e.pointerId)}catch{}
  if(g.points.size===1){
    flowGestureBase(g);
    if(g.source>=0&&flow.placement[g.source]&&flowPhotoCount(flowT())>1)g.timer=setTimeout(()=>flowActivateHold(g),FLOW_HOLD_MS);
  }else{
    flowFullTap.cancel();flowClearHold(g);flowRemoveDragVisuals(g);g.mode='pan';flowGestureBase(g);
  }
  if(e.cancelable)e.preventDefault();return true;
}
const flowCenter=a=>a.reduce((p,q)=>[p[0]+q[0]/a.length,p[1]+q[1]/a.length],[0,0]);
function flowPointMove(e){
  const g=flowGesture;if(!g||!g.points.has(e.pointerId))return false;
  g.points.set(e.pointerId,[e.clientX,e.clientY]);
  if(g.mode==='drag'){flowDragPosition(g,e.clientX,e.clientY)}
  else {
    const a=[...g.points.values()],b=g.baseline.points;
    if(g.mode==='pending'&&Math.hypot(a[0][0]-b[0][0],a[0][1]-b[0][1])>10){flowFullTap.cancel();flowClearHold(g);g.mode='pan'}
    if(g.mode==='pan'&&a.length===b.length){
      const v=flowViews[g.kind],p=flowCenter(a),q=flowCenter(b);
      v.pan=[g.baseline.pan[0]+p[0]-q[0],g.baseline.pan[1]+p[1]-q[1]];
      if(a.length>1){const dist=z=>Math.hypot(z[0][0]-z[1][0],z[0][1]-z[1][1]);v.zoom=clamp(g.baseline.zoom*dist(a)/Math.max(1,dist(b)),100,500)}
      flowApplyView(g.kind);
    }
  }
  if(e.cancelable)e.preventDefault();return true;
}
function flowPointEnd(e,commit=true){
  const g=flowGesture;if(!g||!g.points.has(e.pointerId))return false;
  if(!commit){flowGestureCancel();return false}
  if(g.mode==='drag'){
    const to=flowHit(g.canvas,e.clientX,e.clientY),from=g.source;
    flowGestureCancel();
    if(to>=0&&to!==from)flowChange(()=>flowSwapSlots(from,to));
  }else{
    flowClearHold(g);g.points.delete(e.pointerId);
    if(typeof e.pointerId==='number')try{g.stage.releasePointerCapture?.(e.pointerId)}catch{}
    if(g.points.size){g.mode='pan';flowGestureBase(g)}
    else{
      const tap=g.kind==='full'&&g.mode==='pending'&&Date.now()-g.started<FLOW_HOLD_MS&&Math.hypot(e.clientX-g.baseline.points[0][0],e.clientY-g.baseline.points[0][1])<=10;
      flowGestureCancel(!tap);
      if(tap)flowFullTap.tap(e.clientX,e.clientY);
    }
  }
  if(e.cancelable)e.preventDefault();return true;
}
document.addEventListener('pointerdown',e=>{
  const stage=e.target.closest?.('[data-flow-stage]');// A new press outside the preview must never inherit its previous gesture.
  if(!stage){if(e.target.closest?.('#startFlow')||!$('startFlow').hidden)flowGestureCancel();return}
  if(!(mainPreviewTouch&&e.pointerType==='touch'))flowPointerDown(stage,stage.dataset.flowStage,e);
});
document.addEventListener('pointermove',flowPointMove);
document.addEventListener('pointerup',e=>flowPointEnd(e));
document.addEventListener('pointercancel',e=>flowPointEnd(e,false));
document.addEventListener('lostpointercapture',e=>{if(flowGesture?.points.has(e.pointerId))flowGestureCancel()});
document.addEventListener('contextmenu',e=>{if(e.target.closest?.('[data-flow-stage],[data-flow-photo]'))e.preventDefault()});
document.addEventListener('dblclick',e=>{const stage=e.target.closest?.('[data-flow-stage]');if(stage){e.preventDefault();if(stage.dataset.flowStage!=='full')flowSetZoom(stage.dataset.flowStage,100)}});
document.addEventListener('input',e=>{const kind=e.target.dataset?.flowZoom;if(kind)flowSetZoom(kind,e.target.value)});
function flowToolbarClick(e){
  const b=e.target.closest?.('[data-flow-tool]');if(!b||b.disabled)return;
  const tool=b.dataset.flowTool,kind=b.dataset.view;
  if(tool==='full')flowOpenFull();
  else if(tool==='close')flowCloseFull();
  else if(tool==='undo')flowUndo(-1);
  else if(tool==='redo')flowUndo(1);
  else if(tool==='reset')flowChange(flowResetArrangement);
  else if(tool==='zoom-reset')flowSetZoom(kind,100);
}
// iOS native touch path for both previews. The normal stage is rebuilt, so
// delegate on its stable parent, never on the surrounding buttons or footer.
if(mainPreviewTouch){
  const opts={passive:false};
  const point=(e,t)=>({pointerId:'flow-touch-'+t.identifier,clientX:t.clientX,clientY:t.clientY,button:0,cancelable:e.cancelable,preventDefault:()=>e.preventDefault()});
  function bindFlowTouch(host,kind){
    host.addEventListener('touchstart',e=>{
      const stage=kind==='full'?host:e.target.closest?.('[data-flow-stage="normal"]');
      if(!stage||(kind==='full')!==flowFullIsOpen())return;
      for(const t of e.changedTouches)flowPointerDown(stage,kind,point(e,t));
    },opts);
    host.addEventListener('touchmove',e=>{
      if(flowGesture?.kind!==kind)return;
      for(const t of e.changedTouches)flowPointMove(point(e,t));
    },opts);
    host.addEventListener('touchend',e=>{
      if(flowGesture?.kind!==kind)return;
      for(const t of e.changedTouches)flowPointEnd(point(e,t));
    },opts);
    host.addEventListener('touchcancel',e=>{
      if(flowGesture?.kind!==kind)return;
      // Only consume a cancellation belonging to the preview's own fingers.
      if(Array.from(e.changedTouches).some(t=>flowGesture?.points.has('flow-touch-'+t.identifier))){
        if(e.cancelable)e.preventDefault();flowGestureCancel();
      }
    },opts);
  }
  bindFlowTouch($('flowBody'),'normal');bindFlowTouch($('flowFullStage'),'full');
}
for(const type of ['gesturestart','gesturechange','gestureend'])document.addEventListener(type,e=>{if(flowFullIsOpen()&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
$('flowFullDialog').addEventListener('keydown',e=>{
  if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();flowCloseFull()}
});
window.addEventListener('blur',flowGestureCancel);
function flowOnResize(){
  flowGestureCancel();$('startFlow').inert=flowFullIsOpen();flowReflowViews();
  if(typeof window.requestAnimationFrame==='function')window.requestAnimationFrame(flowReflowViews);
}
window.addEventListener('resize',flowOnResize);
window.visualViewport?.addEventListener('resize',flowOnResize);
window.addEventListener('pageshow',flowOnResize);

$('flowFile').addEventListener('change',e=>{const files=Array.from(e.target.files);e.target.value='';flowLoadFiles(files)});
function flowHandleButton(b){
  if(!b||b.disabled||flow.busy||$('startFlow').hidden||flowFullIsOpen())return false;
  const ds=b.dataset;
  if(b.id==='flowBack'){flowBack();return true}
  if(b.id==='flowNext'){
    if(!flowNext())toast('写真とレイアウトの選択を確認してください');
    return true;
  }
  if(ds.flowTool){flowToolbarClick({target:b});return true}
  if(ds.flowStart){flowSelectMode(ds.flowStart);return true}
  if(ds.flowPreset!==undefined){if(flowChoosePreset(+ds.flowPreset)){flowResetHistory();flowRefreshKeepScroll()}return true}
  if(ds.flowRatio&&FLOW_RATIOS.includes(ds.flowRatio)){flowChange(()=>{flow.ratio=ds.flowRatio;flowResetViews()});return true}
  if(ds.flowCat){flow.category=ds.flowCat;flowRefreshKeepScroll();return true}
  if(ds.flowTemplate){if(!flowT()){if(flowChooseTemplate(ds.flowTemplate)){flowResetHistory();flowRefreshKeepScroll()}}else flowChange(()=>flowChooseTemplate(ds.flowTemplate));return true}
  if(ds.flowImport){$('flowFile').click();return true}
  if(ds.flowRemove){flowChange(()=>flowRemovePhoto(ds.flowRemove));return true}
  if(ds.flowPhoto){flowChange(()=>flowTogglePhoto(ds.flowPhoto));return true}
  if(ds.flowBg){flowChange(()=>flowToggleBackground(ds.flowBg));return true}
  return false;
}
// Native touch activation for the affected preparation controls, independent
// of Safari's synthesized click after a scroll or pointer-capture gesture.
// No action on touchstart, drag, long press, multi-touch or cancelled scroll.
let flowControlTap=null,flowSuppressClick=null;
function flowTapButton(target){
  const b=target.closest?.('button');if(!b||b.disabled)return null;
  const d=b.dataset;
  return b.id==='flowNext'||b.id==='flowBack'||d.flowRatio||d.flowCat||d.flowTemplate||d.flowTool?b:null;
}
function flowControlScroll(){return $('flowGalleryScroll')||$('flowLayoutScroll')}
function flowControlStart(e){
  flowControlTap=null;flowSuppressClick=null;
  if(flowFullIsOpen()||$('startFlow').hidden||flow.busy||e.touches.length!==1)return;
  if(e.target.closest?.('[data-flow-stage]'))return;
  flowGestureCancel();$('startFlow').inert=false;
  const b=flowTapButton(e.target),t=e.changedTouches[0];if(!b||!t)return;
  flowControlTap={b,id:t.identifier,x:t.clientX,y:t.clientY,time:Date.now(),scroll:flowControlScroll(),yScroll:flowControlScroll()?.scrollTop||0};
}
function flowControlMove(e){
  const g=flowControlTap;if(!g)return;
  const t=Array.from(e.changedTouches).find(t=>t.identifier===g.id);
  if(e.touches.length!==1||(t&&Math.hypot(t.clientX-g.x,t.clientY-g.y)>10))flowControlTap=null;
}
function flowControlEnd(e){
  const g=flowControlTap;flowControlTap=null;if(!g||flowFullIsOpen()||flow.busy)return;
  const t=Array.from(e.changedTouches).find(t=>t.identifier===g.id);
  if(!t||!e.cancelable||e.touches.length||Date.now()-g.time>650||Math.hypot(t.clientX-g.x,t.clientY-g.y)>10||Math.abs((g.scroll?.scrollTop||0)-g.yScroll)>2)return;
  if(g.b.isConnected===false||g.b.disabled)return;
  const hit=document.elementFromPoint?.(t.clientX,t.clientY);
  if(hit&&flowTapButton(hit)!==g.b)return;
  // The original trusted touchend is the only activation; cancel any click
  // it might synthesize. Leave keyboard/mouse click handling unchanged.
  if(e.cancelable)e.preventDefault();
  flowSuppressClick={x:t.clientX,y:t.clientY,time:Date.now()};
  flowHandleButton(g.b);
}
const flowRoot=$('startFlow');
if(mainPreviewTouch){
  flowRoot.addEventListener('touchstart',flowControlStart,{passive:true});
  flowRoot.addEventListener('touchmove',flowControlMove,{passive:true});
  flowRoot.addEventListener('touchend',flowControlEnd,{passive:false});
  flowRoot.addEventListener('touchcancel',()=>{flowControlTap=null},{passive:true});
}
// Suppress a compatibility click even if the Next action has already switched
// to the editor. A fresh touchstart begins a separate, valid tap.
function flowSuppressCompatibilityClick(e){
  const g=flowSuppressClick;if(!g||e.detail===0||Date.now()-g.time>500)return;
  if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<=25){
    flowSuppressClick=null;e.preventDefault();e.stopImmediatePropagation();
  }
}
document.addEventListener('click',flowSuppressCompatibilityClick,true);
document.addEventListener('touchstart',()=>{flowSuppressClick=null},{capture:true,passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')flowSuppressClick=null},true);
flowRoot.addEventListener('click',e=>{
  const b=e.target.closest?.('button');if(!b)return;
  if(flowHandleButton(b)&&b.dataset.flowTool)e.stopPropagation?.();
});
$('startFlow').addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='flowCountFilter'){flow.countFilter=t.value;flowRefreshKeepScroll()}
  if(t.id==='flowCustomW'||t.id==='flowCustomH'){flowChange(()=>{flow[t.id==='flowCustomW'?'customW':'customH']=clamp(Math.round(Number(t.value)||1),1,100);flowResetViews()})}
});
$('newProject').onclick=()=>{
  if(loading||$('editor').open||$('saveDialog').open)return;
  mainPreviewCancel();
  if((state.photos.length||state.background.image)&&!confirm('編集中の作品を閉じて新規作成しますか？ 保存していない画像は失われます。'))return;
  for(const item of imageStore.values())if(item.url)URL.revokeObjectURL(item.url);imageStore.clear();
  if(savedURL){URL.revokeObjectURL(savedURL);savedURL=null;savedFile=null}
  flow=flowInitial();flowOwned.clear();flowResetViews();flowResetHistory();flowRender();flowScrollTop();
};
flowRender();
