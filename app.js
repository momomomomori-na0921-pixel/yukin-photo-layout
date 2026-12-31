'use strict';
const $=id=>document.getElementById(id), clone=x=>JSON.parse(JSON.stringify(x)), clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imageStore=new Map();let state, selectedSlot=0, selectedText=0, filter='all', category='ALL', expanded=false, editorMode='text', editorTool='size', editorStart=null, editorHistoryStart=0, fullZoom=100, fullPan=[0,0], editZoom=100, chosenPhoto=null, savedURL=null,savedFile=null, history=[],historyIndex=-1, loading=false;let toastTimer;
let mainPreviewPan=[0,0];
const fonts=[['system-ui','スタンダード'],['Hiragino Sans','ヒラギノ角ゴ'],['Hiragino Mincho ProN','ヒラギノ明朝'],['Yu Mincho','游明朝'],['serif','明朝・セリフ'],['YFabril','Abril Fatface'],['YFbangers','Bangers'],['YFbebas','Bebas Neue'],['YFboogaloo','Boogaloo'],['YFcoiny','Coiny'],['YFdseg','DSEG'],['YFreenie','Reenie Beanie'],['YFschoolbell','Schoolbell'],['YFshadows','Shadows Into Light'],['YFzeyada','Zeyada']];
const cropDefaults=()=>({zoom:1,px:0,py:0,angle:0,flipX:false,flipY:false,opacity:100,visible:true});
const textDefaults=()=>({id:uid(),text:'',x:50,y:50,size:8,rotation:0,font:'YFreenie',color:'#ffffff',opacity:100,weight:'400',align:'center',vertical:false,lineHeight:115,spacing:0,shadow:false,shadowColor:'#000000',shadowBlur:15,shadowOpacity:40,visible:true});
function base(){return {template:'t10',ratio:'4:5',customW:4,customH:5,photos:[],slots:[],free:false,outer:0,gap:0,border:0,borderColor:'#ffffff',background:{mode:'color',color:'#ffffff',image:null,blur:0,brightness:100,saturation:100,overlay:0,overlayColor:'#ffffff',...cropDefaults()},texts:[textDefaults(),textDefaults()],signature:null,format:'jpeg',resolution:4000,quality:96}}
function slotsFor(t,picks,old=[]){return t.rects.map((r,i)=>({id:uid(),x:r[0],y:r[1],w:r[2],h:r[3],initialRect:{x:r[0],y:r[1],w:r[2],h:r[3]},photo:old[i]?.photo||picks[i]||null,shape:templateShape(t,i),frame:i===t.rects.length-1?t.decorLast||'none':'none',rotation:0,free:!!t.free,...cropDefaults()}))}
function fillSlots(t,keep=false){const old=keep?state.slots||[]:[];state.template=t.id;state.free=!!t.free;state.slots=slotsFor(t,state.photos,old);state.border=t.border||0;selectedSlot=0;}
state=base();fillSlots(TEMPLATES.find(t=>t.id===state.template));checkpoint();
function checkpoint(){const s=JSON.stringify(state);if(history[historyIndex]===s)return;history=history.slice(0,historyIndex+1);history.push(s);if(history.length>80)history.shift();historyIndex=history.length-1;updateHistory()}
function updateHistory(){for(let id of ['undo','editorUndo'])$(id).disabled=historyIndex<=0;for(let id of ['redo','editorRedo'])$(id).disabled=historyIndex>=history.length-1}
function undo(dir){let i=historyIndex+dir;if(i<0||i>=history.length)return;if(editorStart&&i<editorHistoryStart)return;historyIndex=i;state=JSON.parse(history[i]);selectedSlot=clamp(selectedSlot,0,Math.max(0,state.slots.length-1));selectedText=clamp(selectedText,0,Math.max(0,state.texts.length-1));refresh()}
function mutate(fn,refreshAll=true){fn();checkpoint();refreshAll?refresh():drawAll()}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1600)}
function ratio(){let p=state.ratio==='custom'?[state.customW,state.customH]:state.ratio.split(':').map(Number);return clamp((+p[0]||4)/(+p[1]||5),.1,10)}
function dims(long){let r=ratio();return r>=1?[Math.round(long),Math.max(1,Math.round(long/r))]:[Math.max(1,Math.round(long*r)),Math.round(long)]}
function slotRect(s,w,h){let unit=Math.min(w,h)/100, m=state.outer*unit, gap=state.gap*unit;let aw=Math.max(1,w-2*m),ah=Math.max(1,h-2*m);let x=m+s.x/100*aw,y=m+s.y/100*ah,ww=s.w/100*aw,hh=s.h/100*ah;if(!s.free){let l=s.x>0.001?gap/2:0,t=s.y>0.001?gap/2:0,r=s.x+s.w<99.999?gap/2:0,b=s.y+s.h<99.999?gap/2:0; x+=l;y+=t;ww-=l+r;hh-=t+b}return fitShapeBounds({x,y,w:Math.max(1,ww),h:Math.max(1,hh)},s.shape)}
// Fit true circles in physical pixel coordinates, not output-relative percentages.
function fitShapeBounds(r,shape){if(shape!=='circle')return r;const d=Math.min(r.w,r.h);return {x:r.x+(r.w-d)/2,y:r.y+(r.h-d)/2,w:d,h:d}}
function pointInShape(x,y,w,h,shape){if(shape==='ellipse'||shape==='circle'){const rx=shape==='circle'?Math.min(w,h)/2:w/2,ry=shape==='circle'?rx:h/2;return (x/rx)**2+(y/ry)**2<=1}return Math.abs(x)<=w/2&&Math.abs(y)<=h/2}
function shapePath(ctx,x,y,w,h,shape){ctx.beginPath();if(shape==='ellipse'||shape==='circle'){let rx=shape==='circle'?Math.min(w,h)/2:w/2,ry=shape==='circle'?rx:h/2;ctx.ellipse(x+w/2,y+h/2,rx,ry,0,0,Math.PI*2)}else if(shape==='round'){if(ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(w,h)*.13);else ctx.rect(x,y,w,h)}else ctx.rect(x,y,w,h)}
function drawCover(ctx,img,w,h,opt,extra=1){let a=(opt.angle||0)*Math.PI/180,cos=Math.abs(Math.cos(a)),sin=Math.abs(Math.sin(a));let scale=Math.max((w*cos+h*sin)/img.width,(w*sin+h*cos)/img.height)*(opt.zoom||1)*extra;let iw=img.width*scale,ih=img.height*scale;let dx=(opt.px||0)/100*w,dy=(opt.py||0)/100*h;let ca=Math.cos(a),sa=Math.sin(a),mx=Math.max(0,(iw-w*cos-h*sin)/2),my=Math.max(0,(ih-w*sin-h*cos)/2),u=clamp(dx*ca+dy*sa,-mx,mx),v=clamp(-dx*sa+dy*ca,-my,my);ctx.save();ctx.translate(u*ca-v*sa,u*sa+v*ca);ctx.rotate(a);ctx.scale(opt.flipX?-1:1,opt.flipY?-1:1);ctx.drawImage(img,-iw/2,-ih/2,iw,ih);ctx.restore()}
function drawBackground(ctx,w,h){let b=state.background;ctx.fillStyle=b.color;ctx.fillRect(0,0,w,h);let img=b.mode==='photo'?imageStore.get(b.image)?.img:null;if(img&&b.visible!==false){ctx.save();ctx.translate(w/2,h/2);ctx.globalAlpha=b.opacity/100;let blur=b.blur*Math.min(w,h)/750;if('filter'in ctx){ctx.filter='blur('+blur+'px) brightness('+b.brightness+'%) saturate('+b.saturation+'%)';drawCover(ctx,img,w,h,b,1+blur*4/Math.min(w,h))}else if(b.blur||b.brightness!==100||b.saturation!==100){let factor=b.blur?Math.max(.012,1/(1+b.blur*.8)):1;let temp=document.createElement('canvas');temp.width=Math.max(2,Math.round(Math.min(1200,w)*factor));temp.height=Math.max(2,Math.round(temp.width*h/w));let tc=temp.getContext('2d');tc.translate(temp.width/2,temp.height/2);drawCover(tc,img,temp.width,temp.height,b);if(b.brightness!==100||b.saturation!==100){let d=tc.getImageData(0,0,temp.width,temp.height),sat=b.saturation/100,br=b.brightness/100;for(let i=0;i<d.data.length;i+=4){let r=d.data[i],g=d.data[i+1],bl=d.data[i+2],l=.2126*r+.7152*g+.0722*bl;d.data[i]=(l+(r-l)*sat)*br;d.data[i+1]=(l+(g-l)*sat)*br;d.data[i+2]=(l+(bl-l)*sat)*br}tc.putImageData(d,0,0)}ctx.imageSmoothingEnabled=true;ctx.drawImage(temp,-w/2,-h/2,w,h)}else drawCover(ctx,img,w,h,b);ctx.restore();if(b.overlay){ctx.save();ctx.globalAlpha=b.overlay/100;ctx.fillStyle=b.overlayColor;ctx.fillRect(0,0,w,h);ctx.restore()}}}
function drawSlot(ctx,s,i,w,h,preview){if(!s.visible)return;const r=slotRect(s,w,h),unit=Math.min(w,h)/100,img=imageStore.get(s.photo)?.img;ctx.save();ctx.translate(r.x+r.w/2,r.y+r.h/2);ctx.rotate(s.rotation*Math.PI/180);ctx.globalAlpha=s.opacity/100;ctx.save();shapePath(ctx,-r.w/2,-r.h/2,r.w,r.h,s.shape);ctx.clip();if(img){drawCover(ctx,img,r.w,r.h,s)}else if(preview){ctx.fillStyle=['#dbe6eb','#d5e0e4','#e6dfe8','#d2dce5','#e5e7e9'][i%5];ctx.fillRect(-r.w/2,-r.h/2,r.w,r.h);let fs=Math.max(8,Math.min(r.w,r.h)*.17);if(r.h>20&&r.w>20){ctx.fillStyle='#758995';ctx.font='600 '+fs+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),0,0)}}ctx.restore();if((img||preview)&&(state.border||s.frame!=='none')){let bw=state.border*unit;ctx.strokeStyle=state.borderColor;if(s.frame==='paper'){bw=Math.max(bw,unit*1.7);ctx.strokeStyle='#fff'}if(s.frame==='classic'){bw=Math.max(bw,unit*1.1);ctx.strokeStyle='#baae95'}if(s.frame==='film'){bw=Math.max(bw,unit*2);ctx.strokeStyle='#292929'}if(s.frame==='lace'){bw=Math.max(bw,unit*.8);ctx.strokeStyle='#fff';ctx.setLineDash([unit*.7,unit*.45])}if(bw){ctx.lineWidth=bw;ctx.save();shapePath(ctx,-r.w/2,-r.h/2,r.w,r.h,s.shape);ctx.clip();ctx.lineWidth=bw*2;ctx.stroke();ctx.restore();ctx.setLineDash([])}}ctx.restore()}
function fontCSS(t,px){let f=t.font==='system-ui'?'system-ui':t.font==='serif'?'serif':JSON.stringify(t.font);return (t.weight||'400')+' '+px+'px '+f+', "Hiragino Kaku Gothic ProN", sans-serif'}
function rgba(hex,a){let num=parseInt(hex.replace('#',''),16);return 'rgba('+[(num>>16)&255,(num>>8)&255,num&255,a].join(',')+')'}
function textMetrics(ctx,t,w,h){let fs=t.size*w/100;ctx.font=fontCSS(t,fs);let lines=t.text.split('\n'),sp=t.spacing/100*fs,lh=fs*t.lineHeight/100;let widths=lines.map(l=>Array.from(l).reduce((sum,c,i)=>sum+ctx.measureText(c).width+(i?sp:0),0));return {fs,lines,sp,lh,width:t.vertical?Math.max(1,lines.length)*lh:Math.max(...widths,fs*.5),height:t.vertical?Math.max(1,...lines.map(x=>Array.from(x).length))*Math.max(fs+sp,1):Math.max(1,lines.length)*lh,widths}}
function drawText(ctx,t,w,h,outline=false){if(!t.visible||!t.text)return;ctx.save();ctx.translate(t.x*w/100,t.y*h/100);ctx.rotate(t.rotation*Math.PI/180);let m=textMetrics(ctx,t,w,h);ctx.globalAlpha=t.opacity/100;ctx.fillStyle=t.color;ctx.textBaseline='middle';ctx.textAlign='left';if(t.shadow){ctx.shadowColor=rgba(t.shadowColor,t.shadowOpacity/100);ctx.shadowBlur=t.shadowBlur/100*m.fs;ctx.shadowOffsetX=m.fs*.035;ctx.shadowOffsetY=m.fs*.045}if(t.vertical){m.lines.forEach((line,j)=>{let chars=Array.from(line),x=m.width/2-(j+.5)*m.lh,y=-m.height/2+m.fs/2;if(t.align==='center')y=-(chars.length-1)*(m.fs+m.sp)/2;else if(t.align==='right')y=m.height/2-(chars.length-.5)*(m.fs+m.sp);ctx.textAlign='center';chars.forEach((c,k)=>ctx.fillText(c,x,y+k*(m.fs+m.sp)))})}else m.lines.forEach((line,j)=>{let x=t.align==='left'?-m.width/2:t.align==='right'?m.width/2-m.widths[j]:-m.widths[j]/2,y=(j-(m.lines.length-1)/2)*m.lh;for(let c of Array.from(line)){ctx.fillText(c,x,y);x+=ctx.measureText(c).width+m.sp}});ctx.shadowColor='transparent';ctx.restore()}
function drawSignature(ctx,w,h){let s=state.signature,img=s&&imageStore.get(s.photo)?.img;if(!img||!s.visible)return;let ww=w*s.size/100,hh=ww*img.height/img.width;ctx.save();ctx.globalAlpha=s.opacity/100;ctx.translate(w*s.x/100,h*s.y/100);ctx.rotate(s.rotation*Math.PI/180);ctx.drawImage(img,-ww/2,-hh/2,ww,hh);ctx.restore()}
function drawSelection(ctx,w,h,mode){ctx.save();ctx.strokeStyle='#8bd5ed';ctx.lineWidth=Math.max(2,Math.min(w,h)/250);ctx.setLineDash([Math.min(w,h)/85,Math.min(w,h)/130]);if(mode==='photo'){let s=state.slots[selectedSlot];if(s&&s.visible){let r=slotRect(s,w,h);ctx.translate(r.x+r.w/2,r.y+r.h/2);ctx.rotate(s.rotation*Math.PI/180);shapePath(ctx,-r.w/2,-r.h/2,r.w,r.h,s.shape);ctx.stroke()}}else if(mode==='text'){let t=state.texts[selectedText];if(t?.visible&&t.text){let m=textMetrics(ctx,t,w,h);ctx.translate(t.x*w/100,t.y*h/100);ctx.rotate(t.rotation*Math.PI/180);ctx.strokeRect(-m.width/2-6,-m.height/2-6,m.width+12,m.height+12)}}ctx.restore()}
function paint(canvas,long,preview=false,mode=null){let [w,h]=dims(long);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}let ctx=canvas.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';drawBackground(ctx,w,h);state.slots.forEach((s,i)=>drawSlot(ctx,s,i,w,h,preview));state.texts.forEach(t=>drawText(ctx,t,w,h));drawSignature(ctx,w,h);if(mode)drawSelection(ctx,w,h,mode)}
function fit(canvas,container,zoom=100){let w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;let r=ratio(),cw=Math.min(w-12,(h-12)*r),ch=cw/r;canvas.style.width=Math.max(1,cw*zoom/100)+'px';canvas.style.height=Math.max(1,ch*zoom/100)+'px'}
function applyMainPreviewView(){
  const c=$('preview'),stage=$('stage'),w=stage.clientWidth,h=stage.clientHeight,r=c.width/c.height;
  const z=clamp(Math.round(Number($('zoom').value)||100),100,500),k=z/100;
  $('zoom').value=String(z);$('zoomReset').textContent=z+'%';
  if(z===100)mainPreviewPan=[0,0];
  if(!w||!h||!Number.isFinite(r)||r<=0)return;
  const cw=Math.min(Math.max(1,w-12),Math.max(1,h-12)*r),ch=cw/r;
  const dx=Math.max(0,(cw*k-w)/2),dy=Math.max(0,(ch*k-h)/2);
  mainPreviewPan=[clamp(mainPreviewPan[0],-dx,dx),clamp(mainPreviewPan[1],-dy,dy)];
  c.style.width=cw+'px';c.style.height=ch+'px';
  c.style.transform='translate(-50%,-50%) translate('+mainPreviewPan[0]+'px,'+mainPreviewPan[1]+'px) scale('+k+')';
}
function setMainPreviewZoom(value){$('zoom').value=String(clamp(Math.round(Number(value)||100),100,500));applyMainPreviewView()}
function drawAll(){paint($('preview'),1000,true);applyMainPreviewView();if($('fullDialog').open){paint($('fullCanvas'),1600,false);fit($('fullCanvas'),$('fullStage'),100);$('fullCanvas').style.transform='translate('+fullPan[0]+'px,'+fullPan[1]+'px) scale('+fullZoom/100+')'}if($('editor').open){paint($('editCanvas'),1200,true,editorMode);fit($('editCanvas'),$('editStage'),100);$('editCanvas').style.transform='scale('+editZoom/100+')'}let [w,h]=dims(state.resolution);$('info').textContent=(state.ratio==='custom'?state.customW+':'+state.customH:state.ratio)+' · '+w+' × '+h+' px';$('fillInfo').textContent=state.slots.filter(s=>s.photo&&s.visible).length+' / '+state.slots.length+' コマ';$('zoomReset').textContent=$('zoom').value+'%';$('editorZoomReset').textContent=editZoom+'%';$('fullZoomReset').textContent=fullZoom+'%'}
function currentT(){return TEMPLATES.find(t=>t.id===state.template)}
function thumbHTML(t,aspect=ratio()){
  const h=100/aspect,pad=Math.min(100,h)*.009,colors=['#b2cad6','#91aebf','#c8c9db','#b4c0cc','#d2c6d5','#9bbcc9'];
  return '<svg viewBox="0 0 100 '+h+'" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="'+h+'" fill="'+(t.bg?'#dce4e8':'#f1f3f4')+'"/>'+t.rects.map((r,i)=>{
    const sh=templateShape(t,i),b=fitShapeBounds({x:r[0]+pad,y:r[1]*h/100+pad,w:Math.max(.1,r[2]-2*pad),h:Math.max(.1,r[3]*h/100-2*pad)},sh),fill=colors[i%6];
    if(sh==='circle')return '<circle cx="'+(b.x+b.w/2)+'" cy="'+(b.y+b.h/2)+'" r="'+b.w/2+'" fill="'+fill+'"/>';
    if(sh==='ellipse')return '<ellipse cx="'+(b.x+b.w/2)+'" cy="'+(b.y+b.h/2)+'" rx="'+b.w/2+'" ry="'+b.h/2+'" fill="'+fill+'"/>';
    return '<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" fill="'+fill+'" rx="'+(sh==='round'?Math.min(b.w,b.h)*.13:0)+'"/>';
  }).join('')+'</svg>'
}
function renderTemplates(){let cats=LAYOUT_CATEGORIES;$('categories').innerHTML=cats.map(c=>'<button data-cat="'+c+'" aria-pressed="'+(c===category)+'">'+(c==='ALL'?'すべて':c)+'</button>').join('');let count=filter==='auto'?state.photos.length:parseInt(filter),arr=orderedTemplates().filter(t=>(category==='ALL'||t.category===category)&&(filter==='all'||(count===6&&filter==='6'?t.rects.length>=6:t.rects.length===count)));if(!expanded&&arr.length>12)arr=arr.slice(0,12);$('templates').innerHTML=arr.length?arr.map(t=>'<button class="tpl" data-template="'+t.id+'" aria-pressed="'+(state.template===t.id)+'" title="'+esc(t.name)+'">'+thumbHTML(t)+'<span>'+esc(t.name)+'</span></button>').join(''):'<div class="empty">該当するレイアウトがありません</div>';$('showAll').hidden=TEMPLATES.filter(t=>(category==='ALL'||t.category===category)&&(filter==='all'||(count===6&&filter==='6'?t.rects.length>=6:t.rects.length===count))).length<=12;$('showAll').textContent=expanded?'表示を少なくする':'すべてのレイアウトを表示';$('templateLabel').textContent=currentT()?.name||'カスタム'}
function renderThumbs(){$('photoCount').textContent=state.photos.length+'枚';$('thumbs').innerHTML=state.photos.map((id,i)=>'<div class="thumb '+(chosenPhoto===id?'chosen':'')+'" data-photo="'+id+'" role="button" tabindex="0"><img src="'+esc(imageStore.get(id)?.url||'')+'" alt="写真 '+(i+1)+'"><span class="num">'+(i+1)+'</span><button class="remove" data-remove="'+id+'" aria-label="写真を削除">×</button></div>').join('')}
const at=path=>path.split('.').reduce((o,k)=>o?.[k],state);
function setPath(path,value){let a=path.split('.'),k=a.pop(),o=a.reduce((p,key)=>p[key],state);o[k]=value}
function sliderDefault(path,def){
  const m=/^slots\.(\d+)\.(x|y|w|h)$/.exec(path);
  if(m){
    const slot=state.slots[+m[1]],key=m[2],idx=['x','y','w','h'].indexOf(key);
    const initial=slot?.initialRect?.[key];
    if(Number.isFinite(initial))return initial;
    // Backward compatibility for presets saved before initialRect was introduced.
    const rect=currentT()?.rects[+m[1]];
    if(rect&&Number.isFinite(rect[idx]))return rect[idx];
    return key==='x'||key==='y'?25:50;
  }
  return def;
}
function slider(path,label,min,max,step=1,unit='',def=null){let v=at(path);def=sliderDefault(path,def);return '<div class="control"><div class="controlHead"><label>'+label+'</label><output data-reset="'+path+'" data-default="'+(def??min)+'">'+Number(v.toFixed(2))+unit+'</output></div><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" data-path="'+path+'" data-unit="'+unit+'" data-default="'+(def??min)+'" aria-label="'+label+'"></div>'}
function selectControl(path,label,options){return '<div class="control-inline"><label>'+label+'</label><select data-path="'+path+'">'+options.map(o=>{if(!Array.isArray(o))o=[o,o];return '<option value="'+esc(o[0])+'" '+(String(at(path))===String(o[0])?'selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select></div>'}
function color(path,label){return '<div class="control-inline"><label>'+label+'</label><input type="color" data-path="'+path+'" value="'+at(path)+'" aria-label="'+label+'"></div>'}
function check(path,label){return '<label class="check"><input type="checkbox" data-path="'+path+'" '+(at(path)?'checked':'')+'>'+label+'</label>'}
function action(id,label){return '<button data-action="'+id+'">'+label+'</button>'}
function imageChoices(){return [['','未選択'],...state.photos.map((p,i)=>[p,'写真 '+(i+1)])]}
function photoControls(){let s=state.slots[selectedSlot],p='slots.'+selectedSlot+'.';$('selectedSlotLabel').textContent=s?'コマ '+(selectedSlot+1):'未選択';if(!s){$('photoControls').innerHTML='<p class="empty">写真のコマを追加してください</p>';return}
$('photoControls').innerHTML='<div class="control-inline"><label>コマ</label><select id="slotSelect">'+state.slots.map((_,i)=>'<option value="'+i+'" '+(i===selectedSlot?'selected':'')+'>コマ '+(i+1)+'</option>').join('')+'</select></div>'+selectControl(p+'photo','写真',imageChoices())+'<div class="row">'+action('replace','写真を変更')+action('swap','入れ替え')+'</div>'+slider(p+'zoom','写真の拡大',1,5,.01,'倍',1)+slider(p+'px','写真の左右位置',-100,100,1,'%',0)+slider(p+'py','写真の上下位置',-100,100,1,'%',0)+slider(p+'angle','写真の回転',-180,180,1,'°',0)+'<div class="row">'+check(p+'flipX','左右反転')+check(p+'flipY','上下反転')+'</div>'+selectControl(p+'shape','切り抜き形状',[['rect','長方形'],['round','角丸'],['circle','円形（真円）'],['ellipse','楕円']])+selectControl(p+'frame','装飾フレーム',[['none','なし'],['paper','白フレーム'],['classic','アンティーク風'],['film','フィルム風'],['lace','点線風']])+slider(p+'opacity','透明度',0,100,1,'%',100)+check(p+'free','自由配置')+slider(p+'x','コマの左右位置',-100,100,.1,'%',0)+slider(p+'y','コマの上下位置',-100,100,.1,'%',0)+slider(p+'w','コマの幅',2,150,.1,'%',50)+slider(p+'h','コマの高さ',2,150,.1,'%',50)+slider(p+'rotation','コマの回転',-180,180,1,'°',0)+'<div class="row">'+action('slotUp','前面')+action('slotDown','背面')+action('slotDelete','削除')+'</div>'}
function renderSettings(){photoControls();$('spacingControls').innerHTML=slider('outer','外側余白',0,20,.1,'%',0)+slider('gap','写真間の余白',0,10,.1,'%',0)+slider('border','写真枠線',0,5,.1,'%',0)+color('borderColor','枠線色');$('bgControls').innerHTML=selectControl('background.mode','背景',[['color','単色'],['photo','写真']])+color('background.color','背景色')+(state.background.mode==='photo'?selectControl('background.image','背景写真',imageChoices().concat(state.background.image&&!state.photos.includes(state.background.image)?[[state.background.image,'独立した背景写真']]:[]))+'<button data-action="bgAdd">別の背景写真を選択</button>'+slider('background.zoom','拡大',1,5,.01,'倍',1)+slider('background.px','左右位置',-100,100,1,'%',0)+slider('background.py','上下位置',-100,100,1,'%',0)+slider('background.angle','回転',-180,180,1,'°',0)+slider('background.blur','ぼかし',0,100,1,'%',0)+slider('background.brightness','明るさ',0,200,1,'%',100)+slider('background.saturation','彩度',0,200,1,'%',100)+slider('background.opacity','透明度',0,100,1,'%',100)+color('background.overlayColor','オーバーレイ色')+slider('background.overlay','オーバーレイ濃度',0,100,1,'%',0):'');$('signControls').innerHTML=state.signature?slider('signature.size','サインサイズ',3,60,.1,'%',20)+slider('signature.x','左右位置',0,100,.1,'%',50)+slider('signature.y','上下位置',0,100,.1,'%',94)+slider('signature.rotation','回転',-180,180,1,'°',0)+slider('signature.opacity','透明度',0,100,1,'%',100)+action('signRemove','サインを削除'):'';$('qualityControl').innerHTML=state.format!=='png'?slider('quality','画質',50,100,1,'%',96):'';renderLayers()}
function renderLayers(){let l=[];if(state.signature)l.push(['signature','サイン',state.signature.visible]);[...state.texts].reverse().forEach((t,i)=>l.push(['texts.'+(state.texts.length-1-i),t.text||'テキスト '+(state.texts.length-i),t.visible]));[...state.slots].reverse().forEach((s,i)=>l.push(['slots.'+(state.slots.length-1-i),'写真コマ '+(state.slots.length-i),s.visible]));l.push(['background','背景',state.background.visible]);$('layers').innerHTML=l.map(([p,n,v])=>'<div class="layer"><span>'+esc(n)+'</span><button data-layer="'+p+'" aria-pressed="'+v+'">'+(v?'表示':'非表示')+'</button>'+(p.startsWith('slots.')||p.startsWith('texts.')?'<button data-move-layer="'+p+'" data-dir="1">↑</button><button data-move-layer="'+p+'" data-dir="-1">↓</button>':'')+'</div>').join('')}
function refresh(){selectedSlot=clamp(selectedSlot,0,Math.max(0,state.slots.length-1));selectedText=clamp(selectedText,0,Math.max(0,state.texts.length-1));$('ratio').value=state.ratio;$('customRatio').hidden=state.ratio!=='custom';$('customW').value=state.customW;$('customH').value=state.customH;$('format').value=state.format;$('resolution').value=state.resolution;renderThumbs();renderTemplates();renderSettings();renderPresets();if($('editor').open)renderEditor();updateHistory();drawAll()}
function moveLayer(path,dir){let [arr,ii]=path.split('.'),i=+ii,a=state[arr],to=i+dir;if(to<0||to>=a.length)return;mutate(()=>{[a[i],a[to]]=[a[to],a[i]];if(arr==='slots')selectedSlot=to;else selectedText=to})}
function doAction(id){let s=state.slots[selectedSlot];if(id==='replace')$('replaceFile').click();else if(id==='bgAdd')$('bgFile').click();else if(id==='swap'){if(!s)return;let n=prompt('入れ替えるコマ番号 (1〜'+state.slots.length+')',String(Math.min(state.slots.length,selectedSlot+2)));if(n===null)return;let i=Number(n)-1;if(Number.isInteger(i)&&i>=0&&i<state.slots.length)mutate(()=>{[s.photo,state.slots[i].photo]=[state.slots[i].photo,s.photo]})}else if(id==='slotUp'||id==='slotDown')moveLayer('slots.'+selectedSlot,id==='slotUp'?1:-1);else if(id==='slotDelete'){if(state.slots.length<=1){toast('コマは1つ以上必要です');return}mutate(()=>state.slots.splice(selectedSlot,1))}else if(id==='signRemove')mutate(()=>state.signature=null)}
async function loadFile(f){let url=URL.createObjectURL(f),img=new Image();img.src=url;try{await img.decode();let id=uid();imageStore.set(id,{img,url,name:f.name,file:f});return id}catch(e){URL.revokeObjectURL(url);throw e}}
async function handleFiles(files,target){if(loading)return;loading=true;let ids=[];for(let f of files){try{ids.push(await loadFile(f))}catch(e){toast('一部の画像を読み込めませんでした')}}if(ids.length)mutate(()=>{if(target==='photos'){let prev=state.photos.length;state.photos.push(...ids);if(prev===0){let n=state.photos.length,match=n===1?TEMPLATES.find(t=>t.name==='ギャラリーカード'):n===2?TEMPLATES[0]:n===3?TEMPLATES[9]:TEMPLATES.find(t=>t.category==='BASIC'&&t.rects.length===n)||TEMPLATES.find(t=>!t.bg&&t.rects.length===n);if(match)fillSlots(match)}let empty=state.slots.filter(s=>!s.photo);ids.filter(id=>!state.slots.some(s=>s.photo===id)).forEach((id,i)=>{if(empty[i])empty[i].photo=id});if(state.background.mode==='photo'&&!state.background.image)state.background.image=state.photos[0]}else if(target==='replace'){state.photos.push(ids[0]);if(state.slots[selectedSlot])state.slots[selectedSlot].photo=ids[0]}else if(target==='bg'){state.background.mode='photo';state.background.image=ids[0]}else if(target==='sign'){state.signature={photo:ids[0],x:50,y:94,size:20,opacity:100,rotation:0,visible:true}}});loading=false;if(ids.length)toast(ids.length+'枚読み込みました')}
function removePhoto(id){mutate(()=>{state.photos=state.photos.filter(x=>x!==id);state.slots.forEach(s=>{if(s.photo===id)s.photo=null});if(state.background.image===id)state.background.image=null;if(chosenPhoto===id)chosenPhoto=null})}
function addSlot(){mutate(()=>{state.slots.push({id:uid(),x:25,y:25,w:50,h:50,initialRect:{x:25,y:25,w:50,h:50},photo:state.photos.find(p=>!state.slots.some(s=>s.photo===p))||state.photos[0]||null,shape:'rect',frame:'none',free:true,rotation:0,...cropDefaults()});selectedSlot=state.slots.length-1});openEditor('photo')}
function flip(axis){mutate(()=>state.slots.forEach((s,i)=>{if(!s.initialRect)s.initialRect={x:sliderDefault('slots.'+i+'.x',0),y:sliderDefault('slots.'+i+'.y',0),w:sliderDefault('slots.'+i+'.w',50),h:sliderDefault('slots.'+i+'.h',50)};if(axis==='x'){s.x=100-s.x-s.w;s.initialRect.x=100-s.initialRect.x-s.initialRect.w}else{s.y=100-s.y-s.h;s.initialRect.y=100-s.initialRect.y-s.initialRect.h}}))}
function openEditor(mode){mainPreviewCancel();editorMode=mode;editorTool=mode==='text'?'size':'zoom';editorStart=JSON.stringify(state);editorHistoryStart=historyIndex;editZoom=100;$('editorZoom').value=100;$('editorTitle').textContent=mode==='text'?'テキスト編集':'写真・コマ編集';if(mode==='text'&&!state.texts.length){state.texts.push(textDefaults());selectedText=0;checkpoint()}$('editor').showModal();renderEditor();drawAll()}
function renderEditor(){let isText=editorMode==='text',arr=isText?state.texts:state.slots,index=isText?selectedText:selectedSlot,obj=arr[index];$('editorSlots').innerHTML=arr.map((t,i)=>'<button data-editor-index="'+i+'" aria-pressed="'+(i===index)+'">'+(isText?'テキスト ':'コマ ')+(i+1)+'</button>').join('')+(isText?'<button data-editor-add="true">＋</button>':'');let tools=isText?[['input','Aa','入力'],['font','F','フォント'],['size','↔','サイズ'],['color','◉','色'],['weight','B','太さ'],['space','≡','間隔'],['rotate','↻','回転'],['position','✥','位置'],['shadow','◐','影']]:[['zoom','↔','拡大'],['position','✥','位置'],['rotate','↻','回転'],['frame','▣','コマ'],['shape','◯','形状'],['opacity','◐','透明度']];$('editorTools').innerHTML=tools.map(([id,ico,n])=>'<button data-editor-tool="'+id+'" aria-pressed="'+(id===editorTool)+'"><b>'+ico+'</b>'+n+'</button>').join('');$('toggleVisible').textContent=obj?.visible?'表示':'非表示';$('toggleVisible').setAttribute('aria-pressed',!!obj?.visible);$('editorDelete').disabled=!obj;renderEditorControls()}
function renderEditorControls(){let isText=editorMode==='text',obj=isText?state.texts[selectedText]:state.slots[selectedSlot],p=isText?'texts.'+selectedText+'.':'slots.'+selectedSlot+'.',html='';if(!obj){$('editorControls').innerHTML='';return}
if(isText){switch(editorTool){case'input':html='<button data-editor-input="true" style="width:100%">文字を入力・変更</button>';break;case'font':html=selectControl(p+'font','フォント',fonts)+check(p+'vertical','縦書き');break;case'size':html=slider(p+'size','文字サイズ',.5,50,.1,'%',8);break;case'color':html=color(p+'color','文字色')+slider(p+'opacity','透明度',0,100,1,'%',100);break;case'weight':html=selectControl(p+'weight','太さ',[['300','細い'],['400','標準'],['600','やや太い'],['700','太い'],['900','極太']]);break;case'space':html=slider(p+'spacing','文字間隔',-30,150,1,'%',0)+slider(p+'lineHeight','行間',50,250,1,'%',115)+selectControl(p+'align','揃え',[['left','左揃え'],['center','中央'],['right','右揃え']]);break;case'rotate':html=slider(p+'rotation','回転',-180,180,1,'°',0);break;case'position':html=slider(p+'x','左右位置',-20,120,.1,'%',50)+slider(p+'y','上下位置',-20,120,.1,'%',50);break;case'shadow':html=check(p+'shadow','ドロップシャドウ')+color(p+'shadowColor','影色')+slider(p+'shadowBlur','ぼかし',0,100,1,'%',15)+slider(p+'shadowOpacity','濃さ',0,100,1,'%',40);break}}else{switch(editorTool){case'zoom':html=slider(p+'zoom','写真の拡大',1,5,.01,'倍',1);break;case'position':html=slider(p+'px','写真の左右位置',-100,100,1,'%',0)+slider(p+'py','写真の上下位置',-100,100,1,'%',0);break;case'rotate':html=slider(p+'angle','写真の回転',-180,180,1,'°',0)+'<div class="row">'+check(p+'flipX','左右反転')+check(p+'flipY','上下反転')+'</div>';break;case'frame':html=check(p+'free','ドラッグでコマを移動')+slider(p+'x','コマの左右位置',-100,100,.1,'%',0)+slider(p+'y','コマの上下位置',-100,100,.1,'%',0)+slider(p+'w','コマの幅',2,150,.1,'%',50)+slider(p+'h','コマの高さ',2,150,.1,'%',50)+slider(p+'rotation','コマの回転',-180,180,1,'°',0);break;case'shape':html=selectControl(p+'shape','切り抜き形状',[['rect','長方形'],['round','角丸'],['circle','円形（真円）'],['ellipse','楕円']])+selectControl(p+'frame','フレーム',[['none','なし'],['paper','白'],['classic','アンティーク風'],['film','フィルム風'],['lace','点線風']]);break;case'opacity':html=slider(p+'opacity','透明度',0,100,1,'%',100);break}}
$('editorControls').innerHTML=html}
function textInput(){let t=state.texts[selectedText];if(!t)return;$('textInput').value=t.text;$('textInputDialog').showModal();$('textInput').focus()}
function closeEditor(cancel){if(cancel&&editorStart){state=JSON.parse(editorStart);history=history.slice(0,editorHistoryStart+1);historyIndex=editorHistoryStart}editorStart=null;$('editor').close();refresh()}
function hitSlot(nx,ny,canvas=$('preview')){let w=canvas.width,h=canvas.height;for(let i=state.slots.length-1;i>=0;i--){let s=state.slots[i];if(!s.visible)continue;let r=slotRect(s,w,h),a=-s.rotation*Math.PI/180,dx=nx*w-(r.x+r.w/2),dy=ny*h-(r.y+r.h/2),x=dx*Math.cos(a)-dy*Math.sin(a),y=dx*Math.sin(a)+dy*Math.cos(a);if(pointInShape(x,y,r.w,r.h,s.shape))return i}return -1}
function hitText(nx,ny){let c=$('editCanvas'),ctx=c.getContext('2d');for(let i=state.texts.length-1;i>=0;i--){let t=state.texts[i];if(!t.visible||!t.text)continue;let m=textMetrics(ctx,t,c.width,c.height),a=-t.rotation*Math.PI/180,dx=(nx-t.x/100)*c.width,dy=(ny-t.y/100)*c.height,x=dx*Math.cos(a)-dy*Math.sin(a),y=dx*Math.sin(a)+dy*Math.cos(a);if(Math.abs(x)<=m.width/2+25&&Math.abs(y)<=m.height/2+25)return i}return -1}
let pts=new Map(),gesture=null,lastTap=0,lastPos=null;
function local(ev,canvas){let r=canvas.getBoundingClientRect();return [(ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height]}
function beginGesture(){let p=[...pts.values()],obj=editorMode==='text'?state.texts[selectedText]:state.slots[selectedSlot];if(!obj)return;gesture={initial:clone(obj),p:p.map(a=>({...a})),moved:false};}
$('editCanvas').addEventListener('pointerdown',e=>{e.preventDefault();$('editCanvas').setPointerCapture(e.pointerId);let xy=local(e,$('editCanvas'));if(!pts.size){if(editorMode==='text'){let i=hitText(...xy);if(i>=0)selectedText=i}else{let i=hitSlot(...xy,$('editCanvas'));if(i>=0)selectedSlot=i}renderEditor();drawAll()}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});beginGesture()});
$('editCanvas').addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!gesture)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});let p=[...pts.values()],a=gesture.p,initial=gesture.initial,obj=editorMode==='text'?state.texts[selectedText]:state.slots[selectedSlot];if(!obj||p.length!==a.length)return;let rect=$('editCanvas').getBoundingClientRect(),cent=z=>z.reduce((v,q)=>[v[0]+q.x/z.length,v[1]+q.y/z.length],[0,0]),c=cent(p),d=cent(a),dx=(c[0]-d[0])/rect.width*100,dy=(c[1]-d[1])/rect.height*100;if(Math.abs(dx)+Math.abs(dy)>.2||p.length>1)gesture.moved=true;let scale=1,rot=0;if(p.length>=2){let len=z=>Math.hypot(z[1].x-z[0].x,z[1].y-z[0].y),ang=z=>Math.atan2(z[1].y-z[0].y,z[1].x-z[0].x);scale=len(p)/Math.max(1,len(a));rot=(ang(p)-ang(a))*180/Math.PI}if(editorMode==='text'){obj.x=clamp(initial.x+dx,-20,120);obj.y=clamp(initial.y+dy,-20,120);obj.size=clamp(initial.size*scale,.5,50);obj.rotation=((initial.rotation+rot+540)%360)-180}else if(editorTool==='frame'&&obj.free){obj.x=clamp(initial.x+dx,-100,100);obj.y=clamp(initial.y+dy,-100,100);obj.w=clamp(initial.w*scale,2,150);obj.h=clamp(initial.h*scale,2,150);obj.rotation=((initial.rotation+rot+540)%360)-180}else{let r=slotRect(obj,$('editCanvas').width,$('editCanvas').height);obj.px=clamp(initial.px+dx*$('editCanvas').width/r.w,-100,100);obj.py=clamp(initial.py+dy*$('editCanvas').height/r.h,-100,100);obj.zoom=clamp(initial.zoom*scale,1,5);obj.angle=((initial.angle+rot+540)%360)-180}drawAll()});
function endGesture(e){if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);let wasMoved=gesture?.moved;if(pts.size){checkpoint();beginGesture();return}if(wasMoved){checkpoint();renderEditorControls();lastTap=0}else if(editorMode==='text'&&e.type==='pointerup'){let now=Date.now();if(now-lastTap<320&&lastPos&&Math.hypot(e.clientX-lastPos[0],e.clientY-lastPos[1])<35){textInput();lastTap=0}else{lastTap=now;lastPos=[e.clientX,e.clientY]}}gesture=null}
$('editCanvas').addEventListener('pointerup',endGesture);$('editCanvas').addEventListener('pointercancel',endGesture);
// Main editing preview: view gestures never change the project or page zoom.
// A short tap retains the existing individual-photo editor. Holding a photo
// and dropping it onto another visible slot uses the same swap as the controls.
const MAIN_PREVIEW_HOLD=350,MAIN_PREVIEW_SLOP=10;
let mainPreviewGesture=null;
function mainPreviewHit(x,y){
  const stage=$('stage').getBoundingClientRect(),canvas=$('preview'),b=canvas.getBoundingClientRect();
  if(!b.width||!b.height||x<stage.left||x>stage.right||y<stage.top||y>stage.bottom)return -1;
  const nx=(x-b.left)/b.width,ny=(y-b.top)/b.height;
  if(nx<0||nx>1||ny<0||ny>1)return -1;
  return hitSlot(nx,ny,canvas);
}
function mainPreviewTap(x,y){
  if(loading||$('mainEditor').hidden||$('editor').open||$('fullDialog').open)return false;
  const i=mainPreviewHit(x,y);if(i<0)return false;
  selectedSlot=i;
  if(chosenPhoto){mutate(()=>{state.slots[i].photo=chosenPhoto;chosenPhoto=null});toast('写真を配置しました')}
  else{photoControls();openEditor('photo')}
  return true;
}
function mainPreviewSwap(from,to){
  const a=state.slots[from],b=state.slots[to];
  if(loading||!a?.photo||!a.visible||!b?.visible||from===to||a.photo===b.photo)return false;
  // Template geometry, per-slot edit settings, background and the imported
  // photo list are unchanged, just as with the existing swap command.
  checkpoint();
  mutate(()=>{[a.photo,b.photo]=[b.photo,a.photo];selectedSlot=to;chosenPhoto=null});
  return true;
}
function mainPreviewClearHold(g){if(g.timer!==null){clearTimeout(g.timer);g.timer=null}}
function mainPreviewRemoveOverlay(g){g.ghost?.remove();g.sourceBox?.remove();g.targetBox?.remove();g.ghost=g.sourceBox=g.targetBox=null}
function mainPreviewCancel(){
  const g=mainPreviewGesture;if(!g)return;
  mainPreviewGesture=null;mainPreviewClearHold(g);mainPreviewRemoveOverlay(g);
  for(const id of g.points.keys())if(typeof id==='number')try{$('stage').releasePointerCapture?.(id)}catch{}
}
function mainPreviewOutline(el,i){
  if(!el)return;
  const s=state.slots[i],canvas=$('preview'),cb=canvas.getBoundingClientRect(),sb=$('stage').getBoundingClientRect();
  if(!s?.visible||!cb.width||!cb.height){el.hidden=true;return}
  const r=slotRect(s,canvas.width,canvas.height),kx=cb.width/canvas.width,ky=cb.height/canvas.height;
  el.hidden=false;Object.assign(el.style,{left:(cb.left-sb.left+r.x*kx)+'px',top:(cb.top-sb.top+r.y*ky)+'px',width:r.w*kx+'px',height:r.h*ky+'px',borderRadius:s.shape==='circle'||s.shape==='ellipse'?'50%':s.shape==='round'?'13%':'2px',transform:'rotate('+s.rotation+'deg)'});
}
function mainPreviewDragPosition(g,x,y){
  const sb=$('stage').getBoundingClientRect(),target=mainPreviewHit(x,y);
  g.target=target;
  if(g.ghost){g.ghost.style.left=(x-sb.left-g.ghost.offsetWidth/2)+'px';g.ghost.style.top=(y-sb.top-g.ghost.offsetHeight/2)+'px'}
  mainPreviewOutline(g.targetBox,target===g.source?-1:target);
}
function mainPreviewActivateHold(g){
  if(mainPreviewGesture!==g||g.points.size!==1||g.mode!=='pending'||loading||!state.slots[g.source]?.photo||state.slots[g.source].photo!==g.photo)return false;
  mainPreviewClearHold(g);g.mode='drag';
  const make=cls=>{const el=document.createElement('div');el.className=cls;el.setAttribute('aria-hidden','true');$('stage').appendChild(el);return el};
  g.sourceBox=make('flow-cell-outline flow-cell-source');g.targetBox=make('flow-cell-outline flow-cell-target');
  mainPreviewOutline(g.sourceBox,g.source);
  g.ghost=make('flow-cell-ghost');
  const slot=state.slots[g.source],canvas=$('preview'),r=slotRect(slot,canvas.width,canvas.height),ratio=r.w/r.h;
  Object.assign(g.ghost.style,{width:Math.max(32,Math.min(108,108*ratio))+'px',height:Math.max(32,Math.min(108,108/ratio))+'px',borderRadius:slot.shape==='circle'||slot.shape==='ellipse'?'50%':'5px'});
  const img=document.createElement('img');img.src=imageStore.get(g.photo)?.url||'';img.alt='';img.draggable=false;g.ghost.appendChild(img);
  const [x,y]=[...g.points.values()][0];mainPreviewDragPosition(g,x,y);return true;
}
function mainPreviewBaseline(g){
  g.baseline={zoom:Number($('zoom').value)||100,pan:[...mainPreviewPan],points:[...g.points.values()].map(p=>[...p])};
}
function mainPreviewDown(id,x,y){
  if(loading||$('mainEditor').hidden||$('editor').open||$('fullDialog').open)return false;
  if(!mainPreviewGesture){
    const source=mainPreviewHit(x,y);
    mainPreviewGesture={points:new Map(),mode:'pending',source,photo:state.slots[source]?.photo,timer:null,ghost:null,sourceBox:null,targetBox:null,target:-1,started:Date.now()};
    window.getSelection?.()?.removeAllRanges();
  }
  const g=mainPreviewGesture;if(g.points.has(id))return false;
  g.points.set(id,[x,y]);mainPreviewBaseline(g);
  if(g.points.size===1){if(g.photo&&state.slots.length>1)g.timer=setTimeout(()=>mainPreviewActivateHold(g),MAIN_PREVIEW_HOLD)}
  else{mainPreviewClearHold(g);mainPreviewRemoveOverlay(g);g.mode='pan'}
  return true;
}
const mainPreviewCenter=points=>points.reduce((p,q)=>[p[0]+q[0]/points.length,p[1]+q[1]/points.length],[0,0]);
function mainPreviewMove(id,x,y){
  const g=mainPreviewGesture;if(!g||!g.points.has(id))return false;
  g.points.set(id,[x,y]);
  if(g.mode==='drag'){mainPreviewDragPosition(g,x,y);return true}
  const a=[...g.points.values()],b=g.baseline.points;
  if(g.mode==='pending'&&Math.hypot(a[0][0]-b[0][0],a[0][1]-b[0][1])>MAIN_PREVIEW_SLOP){mainPreviewClearHold(g);g.mode='pan'}
  if(g.mode==='pan'&&a.length===b.length){
    const p=mainPreviewCenter(a),q=mainPreviewCenter(b),base=g.baseline;
    let z=base.zoom;
    if(a.length>1){const dist=v=>Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]);z=clamp(base.zoom*dist(a)/Math.max(1,dist(b)),100,500)}
    // Keep the point between the fingers anchored during a pinch.
    const stage=$('stage').getBoundingClientRect(),cx=stage.left+stage.width/2,cy=stage.top+stage.height/2,k=Math.round(z)/base.zoom;
    mainPreviewPan=[p[0]-cx+(base.pan[0]+cx-q[0])*k,p[1]-cy+(base.pan[1]+cy-q[1])*k];
    setMainPreviewZoom(z);
  }
  return true;
}
function mainPreviewEnd(id,x,y,commit=true){
  const g=mainPreviewGesture;if(!g||!g.points.has(id))return false;
  if(!commit){mainPreviewCancel();return false}
  if(g.mode==='drag'){
    const to=mainPreviewHit(x,y),from=g.source,same=state.slots[from]?.photo===g.photo;
    mainPreviewCancel();if(same&&to>=0)mainPreviewSwap(from,to);
  }else{
    mainPreviewClearHold(g);g.points.delete(id);
    if(g.points.size){g.mode='pan';mainPreviewBaseline(g)}
    else{
      const tap=g.mode==='pending'&&Date.now()-g.started<MAIN_PREVIEW_HOLD&&Math.hypot(x-g.baseline.points[0][0],y-g.baseline.points[0][1])<=MAIN_PREVIEW_SLOP;
      mainPreviewCancel();if(tap)mainPreviewTap(x,y);
    }
  }
  return true;
}
// Native touch handling on iPhone: cancelling touchstart/move plus touch-action
// prevents Safari from zooming the document or selecting surrounding text.
const mainPreviewTouch='ontouchstart' in window,mainStage=$('stage');
const mainPointer=e=>!(mainPreviewTouch&&e.pointerType==='touch');
mainStage.addEventListener('pointerdown',e=>{
  if(!mainPointer(e)||e.button>0)return;
  if(mainPreviewDown(e.pointerId,e.clientX,e.clientY)){if(e.cancelable)e.preventDefault();try{mainStage.setPointerCapture(e.pointerId)}catch{}}
});
mainStage.addEventListener('pointermove',e=>{if(mainPointer(e)&&mainPreviewMove(e.pointerId,e.clientX,e.clientY)&&e.cancelable)e.preventDefault()});
mainStage.addEventListener('pointerup',e=>{if(mainPointer(e)&&mainPreviewEnd(e.pointerId,e.clientX,e.clientY)&&e.cancelable)e.preventDefault()});
mainStage.addEventListener('pointercancel',e=>{if(mainPointer(e)&&mainPreviewGesture?.points.has(e.pointerId))mainPreviewCancel()});
mainStage.addEventListener('lostpointercapture',e=>{if(mainPreviewGesture?.points.has(e.pointerId))mainPreviewCancel()});
if(mainPreviewTouch){
  const opts={passive:false};
  mainStage.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();for(const t of e.changedTouches)mainPreviewDown('touch'+t.identifier,t.clientX,t.clientY)},opts);
  mainStage.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault();for(const t of e.changedTouches)mainPreviewMove('touch'+t.identifier,t.clientX,t.clientY)},opts);
  mainStage.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault();for(const t of e.changedTouches)mainPreviewEnd('touch'+t.identifier,t.clientX,t.clientY)},opts);
  mainStage.addEventListener('touchcancel',e=>{if(e.cancelable)e.preventDefault();mainPreviewCancel()},opts);
}
for(const type of ['gesturestart','gesturechange','gestureend']){
  $('mainEditor').addEventListener(type,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  // Some WebKit gesture events are delivered at the document, rather than
  // the touch target. Block their page zoom while the normal editor is active.
  document.addEventListener(type,e=>{
    if(!$('mainEditor').hidden&&!$('editor').open&&!$('fullDialog').open&&!$('saveDialog').open&&!$('helpDialog').open&&e.cancelable)e.preventDefault();
  },{capture:true,passive:false});
}
mainStage.addEventListener('contextmenu',e=>e.preventDefault());mainStage.addEventListener('selectstart',e=>e.preventDefault());mainStage.addEventListener('dragstart',e=>e.preventDefault());
window.addEventListener('blur',mainPreviewCancel);window.addEventListener('resize',mainPreviewCancel);window.addEventListener('pagehide',mainPreviewCancel);
$('thumbs').addEventListener('click',e=>{let del=e.target.closest('[data-remove]');if(del){removePhoto(del.dataset.remove);return}let t=e.target.closest('[data-photo]');if(t){chosenPhoto=chosenPhoto===t.dataset.photo?null:t.dataset.photo;renderThumbs();toast(chosenPhoto?'配置するコマをタップ':'写真の選択を解除')}});
const storeKey='yukin-layout-presets-v1';function getPresets(){try{return JSON.parse(localStorage.getItem(storeKey)||'[]')}catch{return []}}function putPresets(p){try{localStorage.setItem(storeKey,JSON.stringify(p));return true}catch{toast('プリセットを保存できませんでした');return false}}
function presetData(){let s=clone(state);s.photos=[];s.slots.forEach(t=>t.photo=null);s.background.image=null;s.signature=null;return s}
function renderPresets(){let ps=getPresets();$('presets').innerHTML=ps.length?ps.map((p,i)=>'<div class="layer"><span>'+esc(p.name)+'</span><button data-preset="'+i+'">適用</button><button data-preset-del="'+i+'">削除</button></div>').join(''):'<small>保存したプリセットはありません</small>'}
function loadPreset(i){let p=getPresets()[i];if(!p)return;mutate(()=>{let photos=state.photos,sign=state.signature,bg=state.background.image;state={...base(),...clone(p.data),photos,signature:sign};state.slots.forEach((s,j)=>s.photo=photos[j]||null);if(state.background.mode==='photo')state.background.image=bg||photos[0]||null;selectedSlot=0});toast('プリセットを適用しました')}
function downloadBlob(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function exportImage(shareFirst=false){if(loading)return;if(!state.slots.some(s=>s.photo&&s.visible)&&!(state.background.mode==='photo'&&state.background.image)){toast('写真を選択してください');return}if(state.slots.some(s=>s.visible&&!s.photo)&&!confirm('未配置のコマがあります。空白のまま保存しますか？'))return;loading=true;$('export').disabled=true;$('share').disabled=true;$('export').textContent='書き出し中…';try{await new Promise(r=>setTimeout(r,50));await document.fonts.ready;for(let t of state.texts)if(t.text)try{await document.fonts.load(fontCSS(t,20))}catch{}let canvas=document.createElement('canvas');paint(canvas,state.resolution,false);let type='image/'+state.format,blob=await new Promise(resolve=>canvas.toBlob(resolve,type,state.quality/100));if(!blob)throw Error('書き出しに失敗しました');let ext=blob.type==='image/jpeg'?'jpg':blob.type.split('/')[1],name='YUKIN_LAYOUT_'+new Date().toISOString().replace(/[:.]/g,'-')+'.'+ext;savedFile=new File([blob],name,{type:blob.type});if(savedURL)URL.revokeObjectURL(savedURL);savedURL=URL.createObjectURL(blob);$('savedImage').src=savedURL;$('saveMeta').textContent=canvas.width+' × '+canvas.height+' px · '+(blob.size/1024/1024).toFixed(2)+' MB';canvas.width=1;canvas.height=1;$('saveDialog').showModal();if(shareFirst)toast('共有・写真に保存をタップ')}catch(e){toast('書き出しに失敗しました。解像度を下げて再試行してください。');console.error(e)}finally{loading=false;$('export').disabled=false;$('share').disabled=false;$('export').textContent='画像を保存'}}
async function shareSaved(){if(!savedFile)return;if(navigator.canShare?.({files:[savedFile]})){try{await navigator.share({files:[savedFile]})}catch(e){if(e.name!=='AbortError')toast('共有できませんでした')}}else{downloadBlob(savedFile,savedFile.name);toast('ダウンロードしました')}}
document.addEventListener('input',e=>{let x=e.target,p=x.dataset.path;if(!p)return;if(x.type==='range'||x.type==='color'){setPath(p,x.type==='range'?Number(x.value):x.value);let out=x.closest('.control')?.querySelector('output');if(out)out.textContent=Number(Number(x.value).toFixed(2))+(x.dataset.unit||'');drawAll()}});
document.addEventListener('change',e=>{let x=e.target,p=x.dataset.path;if(p){let val=x.type==='checkbox'?x.checked:x.type==='range'?Number(x.value):x.value;if(p.endsWith('.photo')||p==='background.image')val=val||null;setPath(p,val);checkpoint();if(x.type==='range'||x.type==='color'){drawAll();renderLayers()}else refresh();if(p.endsWith('.font')){document.fonts.load(fontCSS(state.texts[Number(p.split('.')[1])],20)).then(drawAll).catch(()=>{})}}if(x.id==='slotSelect'){selectedSlot=+x.value;photoControls()}});
// Double taps on every range input, including both independent preview zoom controls.
// Detect short taps instead of relying on iOS to emit a synthetic dblclick.
let lastRangeTap=null,rangePress=null,recentRangeReset=null;
function rangeKey(el){if(el?.type!=='range')return null;return el.dataset?.path||((['zoom','editorZoom','flowZoom','flowFullZoom'].includes(el.id))?el.id:null)}
function resetRange(el){
  const key=rangeKey(el);if(!key)return;
  if(key==='flowZoom'||key==='flowFullZoom'){if(typeof flowSetZoom==='function')flowSetZoom(key==='flowFullZoom'?'full':'normal',100);return}
  if(key==='zoom'){setMainPreviewZoom(100);return}
  if(key==='editorZoom'){editZoom=100;$('editorZoom').value='100';drawAll();return}
  const value=sliderDefault(key,Number(el.dataset.default));
  if(Number.isFinite(value)&&at(key)!==undefined)mutate(()=>setPath(key,value));
}
function rangeStart(el,x,y,id,now=Date.now()){
  const key=rangeKey(el);if(!key){lastRangeTap=null;rangePress=null;return}
  rangePress={el,key,x,y,id,now,moved:false,second:!!(lastRangeTap&&lastRangeTap.key===key&&now-lastRangeTap.time<=350&&Math.hypot(x-lastRangeTap.x,y-lastRangeTap.y)<=32)};
}
function rangeMove(x,y,id){if(rangePress?.id===id&&Math.hypot(x-rangePress.x,y-rangePress.y)>14){rangePress.moved=true;lastRangeTap=null}}
function rangeEnd(x,y,id,now=Date.now()){
  const press=rangePress;if(!press||press.id!==id)return false;rangePress=null;
  if(press.moved||now-press.now>300||Math.hypot(x-press.x,y-press.y)>14){lastRangeTap=null;return false}
  if(press.second){lastRangeTap=null;recentRangeReset={key:press.key,time:now};setTimeout(()=>resetRange(press.el),0);return true}
  lastRangeTap={key:press.key,x,y,time:now};return false
}
// Touch events are used on touch-capable WebKit so native range drags do not
// depend on synthetic mouse/double-click events. Mouse and pen use pointers.
const touchRanges='ontouchstart' in window;
const usePointer=e=>!(touchRanges&&e.pointerType==='touch');
document.addEventListener('pointerdown',e=>{if(usePointer(e)&&e.isPrimary!==false)rangeStart(e.target,e.clientX,e.clientY,e.pointerId)},true);
document.addEventListener('pointermove',e=>{if(usePointer(e))rangeMove(e.clientX,e.clientY,e.pointerId)},true);
document.addEventListener('pointerup',e=>{if(usePointer(e))rangeEnd(e.clientX,e.clientY,e.pointerId)},true);
document.addEventListener('pointercancel',e=>{if(usePointer(e)&&rangePress?.id===e.pointerId){rangePress=null;lastRangeTap=null}},true);
if(touchRanges){
  const opts={capture:true,passive:true};
  document.addEventListener('touchstart',e=>{if(e.touches.length!==1){rangePress=null;lastRangeTap=null;return}const t=e.changedTouches[0];if(t)rangeStart(e.target,t.clientX,t.clientY,'touch'+t.identifier)},opts);
  document.addEventListener('touchmove',e=>{for(const t of e.changedTouches)rangeMove(t.clientX,t.clientY,'touch'+t.identifier)},opts);
  document.addEventListener('touchend',e=>{for(const t of e.changedTouches)rangeEnd(t.clientX,t.clientY,'touch'+t.identifier)},opts);
  document.addEventListener('touchcancel',()=>{rangePress=null;lastRangeTap=null},opts);
}
// Fallback for desktop double-click and browsers that omit pointer events.
document.addEventListener('dblclick',e=>{const key=rangeKey(e.target);if(!key)return;e.preventDefault();if(recentRangeReset?.key===key&&Date.now()-recentRangeReset.time<500)return;resetRange(e.target)},true);
document.addEventListener('click',e=>{let b=e.target.closest('button,output');if(!b)return;let d=b.dataset;if(d.cat){category=d.cat;expanded=false;renderTemplates()}if(d.template){mutate(()=>fillSlots(TEMPLATES.find(t=>t.id===d.template)))}if(d.action)doAction(d.action);if(d.reset)mutate(()=>setPath(d.reset,sliderDefault(d.reset,Number(d.default))));if(d.layer)mutate(()=>setPath(d.layer+'.visible',!at(d.layer+'.visible')));if(d.moveLayer)moveLayer(d.moveLayer,+d.dir);if(d.editorIndex!==undefined){if(editorMode==='text')selectedText=+d.editorIndex;else selectedSlot=+d.editorIndex;renderEditor();drawAll()}if(d.editorAdd){mutate(()=>{state.texts.push(textDefaults());selectedText=state.texts.length-1});textInput()}if(d.editorTool){editorTool=d.editorTool;renderEditor();if(editorTool==='input')textInput()}if(d.editorInput)textInput();if(d.preset!==undefined)loadPreset(+d.preset);if(d.presetDel!==undefined){let p=getPresets();if(confirm('プリセットを削除しますか？')){p.splice(+d.presetDel,1);putPresets(p);renderPresets()}}});
$('addPhotos').onclick=()=>$('file').click();[['file','photos'],['replaceFile','replace'],['bgFile','bg'],['signFile','sign']].forEach(([id,mode])=>$(id).onchange=e=>{let files=[...e.target.files];e.target.value='';handleFiles(files,mode)});
$('ratio').onchange=e=>mutate(()=>state.ratio=e.target.value);['customW','customH'].forEach(id=>$(id).onchange=e=>mutate(()=>state[id]=clamp(+e.target.value||1,1,100)));$('countFilter').onchange=e=>{filter=e.target.value;expanded=false;renderTemplates()};$('showAll').onclick=()=>{expanded=!expanded;renderTemplates()};$('flipH').onclick=()=>flip('x');$('flipV').onclick=()=>flip('y');$('format').onchange=e=>mutate(()=>state.format=e.target.value);$('resolution').onchange=e=>mutate(()=>state.resolution=+e.target.value);
$('undo').onclick=()=>undo(-1);$('redo').onclick=()=>undo(1);$('editorUndo').onclick=()=>undo(-1);$('editorRedo').onclick=()=>undo(1);$('reset').onclick=()=>{if(confirm('編集内容を初期化しますか？（読み込んだ写真は残します）'))mutate(()=>{let p=state.photos;state=base();state.photos=p;fillSlots(TEMPLATES.find(t=>t.id===state.template))})};$('zoom').oninput=e=>{mainPreviewCancel();setMainPreviewZoom(e.target.value)};$('zoomReset').onclick=()=>{mainPreviewCancel();setMainPreviewZoom(100)};$('full').onclick=()=>{mainPreviewCancel();fullZoom=100;fullPan=[0,0];$('fullDialog').showModal();drawAll()};$('closeFull').onclick=()=>$('fullDialog').close();$('fullZoomReset').onclick=()=>{fullZoom=100;fullPan=[0,0];drawAll()};
let fp=new Map(),fg=null;function fullStart(){let a=[...fp.values()];fg={a,zoom:fullZoom,pan:[...fullPan]}}$('fullStage').addEventListener('pointerdown',e=>{e.preventDefault();$('fullStage').setPointerCapture(e.pointerId);fp.set(e.pointerId,[e.clientX,e.clientY]);fullStart()});$('fullStage').addEventListener('pointermove',e=>{if(!fp.has(e.pointerId))return;fp.set(e.pointerId,[e.clientX,e.clientY]);let a=[...fp.values()];if(!fg||a.length!==fg.a.length)return;let c=z=>[z.reduce((s,p)=>s+p[0],0)/z.length,z.reduce((s,p)=>s+p[1],0)/z.length],p=c(a),q=c(fg.a);fullPan=[fg.pan[0]+p[0]-q[0],fg.pan[1]+p[1]-q[1]];if(a.length>1)fullZoom=clamp(fg.zoom*Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])/Math.max(1,Math.hypot(fg.a[0][0]-fg.a[1][0],fg.a[0][1]-fg.a[1][1])),100,500);drawAll()});for(let evt of ['pointerup','pointercancel'])$('fullStage').addEventListener(evt,e=>{fp.delete(e.pointerId);if(fp.size)fullStart();else fg=null});$('fullStage').addEventListener('dblclick',()=>{$('fullZoomReset').click()});
$('textOpen').onclick=()=>openEditor('text');$('editPhoto').onclick=()=>openEditor('photo');$('addSlot').onclick=addSlot;$('signAdd').onclick=()=>$('signFile').click();$('cancelEdit').onclick=()=>closeEditor(true);$('doneEdit').onclick=()=>closeEditor(false);$('editor').addEventListener('cancel',e=>{e.preventDefault();closeEditor(true)});$('editorZoom').oninput=e=>{editZoom=+e.target.value;drawAll()};$('editorZoomReset').onclick=()=>{editZoom=100;$('editorZoom').value=100;drawAll()};$('toggleVisible').onclick=()=>mutate(()=>{let t=editorMode==='text'?state.texts[selectedText]:state.slots[selectedSlot];if(t)t.visible=!t.visible});$('alignCenter').onclick=()=>mutate(()=>{if(editorMode==='text'){let t=state.texts[selectedText];if(t){t.x=50;t.y=50;t.align='center'}}else{let s=state.slots[selectedSlot];if(s){s.px=0;s.py=0;s.angle=0;s.zoom=1}}});$('editorDelete').onclick=()=>{if(editorMode==='text'){mutate(()=>{state.texts.splice(selectedText,1);if(!state.texts.length)state.texts.push(textDefaults())})}else doAction('slotDelete')};
$('textInputCancel').onclick=()=>$('textInputDialog').close();$('textInputDone').onclick=()=>{let v=$('textInput').value;mutate(()=>state.texts[selectedText].text=v);$('textInputDialog').close();document.fonts.load(fontCSS(state.texts[selectedText],20)).then(drawAll).catch(()=>{})};
$('presetSave').onclick=()=>{let n=prompt('プリセット名','マイデザイン');if(!n?.trim())return;let p=getPresets();p.push({name:n.trim(),data:presetData()});if(putPresets(p)){renderPresets();toast('保存完了')}};$('backup').onclick=()=>downloadBlob(new Blob([JSON.stringify({version:1,presets:getPresets()},null,2)],{type:'application/json'}),'YUKIN_LAYOUT_presets.json');$('restore').onclick=()=>$('restoreFile').click();$('restoreFile').onchange=async e=>{let f=e.target.files[0];e.target.value='';if(!f)return;try{let data=JSON.parse(await f.text());if(!Array.isArray(data.presets)||data.presets.some(p=>typeof p.name!=='string'||!p.data||!Array.isArray(p.data.slots)||!Array.isArray(p.data.texts)||!p.data.background))throw Error();if(putPresets([...getPresets(),...data.presets])){renderPresets();toast('読み込み完了')}}catch{toast('プリセットファイルが正しくありません')}};
$('export').onclick=()=>exportImage();$('share').onclick=()=>exportImage(true);$('download').onclick=()=>{if(savedFile)downloadBlob(savedFile,savedFile.name)};$('nativeShare').onclick=shareSaved;$('closeSave').onclick=()=>$('saveDialog').close();$('help').onclick=()=>$('helpDialog').showModal();$('closeHelp').onclick=()=>$('helpDialog').close();
window.addEventListener('resize',drawAll);window.visualViewport?.addEventListener('resize',()=>{mainPreviewCancel();applyMainPreviewView()});new ResizeObserver(()=>{mainPreviewCancel();applyMainPreviewView()}).observe($('stage'));document.fonts.ready.then(drawAll);if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(console.warn);refresh();
