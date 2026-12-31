/* Normalized geometry; independent of the editor and export renderer. */
const TEMPLATES=[];
const LAYOUT_CATEGORIES=['ALL','BASIC','MOSAIC','LAYER','ART'];
// Keep all existing IDs stable for presets. Only sort the displayed list.
function orderedTemplates(){return TEMPLATES.slice().sort((a,b)=>LAYOUT_CATEGORIES.indexOf(a.category)-LAYOUT_CATEGORIES.indexOf(b.category)||a.rects.length-b.rects.length)}
function templateShape(t,i){return t.shapes?.[i]||t.shapeAll||(i===t.rects.length-1?t.shapeLast:null)||'rect'}
const addT=(name,category,rects,options={})=>TEMPLATES.push({id:'t'+(TEMPLATES.length+1),name,category,rects,...options});
const rows=(...a)=>{let y=0;return a.map(h=>{const r=[0,y,100,h];y+=h;return r})};
const cols=(...a)=>{let x=0;return a.map(w=>{const r=[x,0,w,100];x+=w;return r})};
const grid=(x,y)=>Array.from({length:x*y},(_,i)=>[i%x*100/x,Math.floor(i/x)*100/y,100/x,100/y]);
addT('上下2分割','BASIC',rows(50,50));
addT('左右2分割','BASIC',cols(50,50));
addT('均等3段','BASIC',rows(100/3,100/3,100/3));
addT('均等3列','BASIC',cols(100/3,100/3,100/3));
addT('4分割','BASIC',grid(2,2));
addT('6分割','BASIC',grid(2,3));
addT('9分割','BASIC',grid(3,3));
addT('均等4段','BASIC',rows(25,25,25,25));
addT('均等4列','BASIC',cols(25,25,25,25));
addT('シネマ3段','MOSAIC',rows(29,42,29));
addT('シネマ3段・細帯','MOSAIC',rows(42,16,42));
addT('シネマ4段','MOSAIC',rows(29,22,19,30));
addT('均等5段','BASIC',rows(20,20,20,20,20));
addT('シネマ6段','MOSAIC',rows(21,22,13,22,10,12));
addT('アクセントボーダー','MOSAIC',rows(31,32,6,25,6));
addT('アクセント上段','MOSAIC',rows(35,5,37,23));
addT('メイン強調','MOSAIC',rows(25,41,6,28));
addT('縦型シネマ5列','MOSAIC',cols(26,9,36,5,24));
addT('メイン＋2枚','MOSAIC',[[0,0,63,100],[63,0,37,50],[63,50,37,50]]);
addT('メイン＋2分割','MOSAIC',[[0,0,100,56],[0,56,50,44],[50,56,50,44]]);
addT('モザイク5枚','MOSAIC',[[0,0,33.333,50],[33.333,0,33.334,50],[66.667,0,33.333,50],[0,50,66.667,50],[66.667,50,33.333,50]]);
addT('中央分割4枚','MOSAIC',[[0,0,100,31],[0,31,65,38],[65,31,35,38],[0,69,100,31]]);
addT('センターフォーカス','MOSAIC',[[0,0,100,33],[0,33,20,43],[20,33,60,43],[80,33,20,43],[0,76,100,24]]);
addT('サイドストーリー','MOSAIC',[[0,0,16,100],[16,0,84,34],[16,34,84,34],[16,68,84,32]]);
addT('エディトリアル','ART',[[16,5,68,29],[16,35.5,68,32],[16,69,68,26],[0,50,14,45],[86,5,14,47]],{free:true,bg:true});
addT('フォトエッセイ','ART',[[12,8,76,54],[12,65,42,23]],{free:true,bg:true});
addT('余白と2枚','ART',[[9,9,82,38],[22,53,69,36]],{free:true,bg:true});
addT('ギャラリーカード','LAYER',[[8,17,84,52]],{free:true,bg:true,border:.3});
addT('ギャラリー2枚','LAYER',[[9,14,82,31],[9,48,82,31]],{free:true,bg:true});
addT('展示ポスター','LAYER',[[10,42,80,44]],{free:true,bg:true});
addT('センター縦長','LAYER',[[19,12.5,62,75]],{free:true,bg:true});
addT('センター横長','LAYER',[[10,26,80,48]],{free:true,bg:true});
addT('フローティング2段','LAYER',[[12.5,9,75,40],[12.5,52,75,40]],{free:true,bg:true});
addT('フローティング4枚','LAYER',[[11,16,38,45],[54,10,33,26],[51,38,38,45],[14,64,33,26]],{free:true,bg:true});
addT('ステップレイヤー','LAYER',[[13,10,77,23],[22,39,68,23],[36,68,54,22]],{free:true,bg:true});
addT('背景＋4段','LAYER',[[11,6,78,29],[11,36,78,9],[11,46,78,19],[11,66,78,28]],{free:true,bg:true});
addT('ストーリー＋文章','LAYER',[[12.5,11,75,28],[12.5,41,75,28]],{free:true,bg:true});
addT('ワイド2段・細枠','LAYER',[[3,19,94,30],[3,52,94,30]],{free:true,bg:true,border:.25});
addT('センターオーバーレイ','ART',[[4,4,92,44],[4,52,92,44],[30,30,40,40]],{free:true,bg:true,decorLast:'paper'});
addT('サークルフレーム','ART',[[4,4,92,44],[4,52,92,44],[12,28,76,44]],{free:true,bg:true,shapeLast:'circle',decorLast:'classic'});
addT('ラウンドコラージュ','ART',[[12,11,56,46],[39,48,48,40]],{free:true,bg:true,shapeAll:'circle'});
addT('フリーフローティング','LAYER',[[9,10,51,35],[45,39,45,35],[12,73,43,20]],{free:true,bg:true});

// Original 7- and 8-photo grids retain their IDs. The unequal 7-cell layout belongs in MOSAIC.
addT('7分割','MOSAIC',[[0,0,50,100/3],[50,0,50,100/3],[0,100/3,50,100/3],[50,100/3,50,100/3],[0,200/3,100/3,100/3],[100/3,200/3,100/3,100/3],[200/3,200/3,100/3,100/3]]);
addT('8分割','BASIC',grid(2,4));


// v1.2.0 — new templates. Existing t1–t44 IDs are unchanged.
// BASIC: every cell is identical in size and geometry.
addT('均等6段','BASIC',grid(1,6));
addT('均等7段','BASIC',grid(1,7));
addT('均等5列','BASIC',grid(5,1));
addT('均等6列','BASIC',grid(6,1));
addT('均等7列','BASIC',grid(7,1));

// MOSAIC: complete, non-overlapping canvas tiling of unequal rectangles.
addT('上下ワイド','MOSAIC',rows(68,32));
addT('左右ワイド','MOSAIC',cols(62,38));
addT('縦シネマ3列','MOSAIC',cols(28,44,28));
addT('横長メイン＋3枚','MOSAIC',[[0,0,100,60],[0,60,100/3,40],[100/3,60,100/3,40],[200/3,60,100/3,40]]);
addT('縦長メイン＋3枚','MOSAIC',[[0,0,60,100],[60,0,40,100/3],[60,100/3,40,100/3],[60,200/3,40,100/3]]);
addT('大小4コマ','MOSAIC',[[0,0,34,38],[34,0,66,38],[0,38,62,62],[62,38,38,62]]);
addT('横帯＋4分割','MOSAIC',[[0,0,100,34],[0,34,50,33],[50,34,50,33],[0,67,50,33],[50,67,50,33]]);
addT('大2枚＋小4枚','MOSAIC',[[0,0,100,26],[0,26,50,24],[50,26,50,24],[0,50,50,24],[50,50,50,24],[0,74,100,26]]);

// LAYER: regular groupings with visible background, including horizontal rows.
addT('横並び2枚','LAYER',[[8,22,40,56],[52,22,40,56]],{free:true,bg:true});
addT('横並び3枚','LAYER',[[6,26,28,48],[36,26,28,48],[66,26,28,48]],{free:true,bg:true});
addT('横並び4枚','LAYER',[[5,30,21,40],[28,30,21,40],[51,30,21,40],[74,30,21,40]],{free:true,bg:true});
addT('縦並び3枚','LAYER',[[12,6,76,27],[12,36.5,76,27],[12,67,76,27]],{free:true,bg:true});
addT('背景＋均等4枚','LAYER',[[10,12,38,36],[52,12,38,36],[10,52,38,36],[52,52,38,36]],{free:true,bg:true});
addT('横並び・中央大','LAYER',[[5,29,24,42],[31,17,38,66],[71,29,24,42]],{free:true,bg:true});
addT('横並び・大小3枚','LAYER',[[6,16,48,68],[58,16,36,32],[58,52,36,32]],{free:true,bg:true});
addT('メイン＋横3枚','LAYER',[[8,9,84,48],[8,62,26,27],[37,62,26,27],[66,62,26,27]],{free:true,bg:true});
addT('横並び・大小2枚','LAYER',[[7,16,52,68],[63,28,30,44]],{free:true,bg:true});
addT('2段・ワイドと小3枚','LAYER',[[9,12,82,27],[9,44,25,44],[37.5,44,25,44],[66,44,25,44]],{free:true,bg:true});

// ART: asymmetric arrangements, varied sizes, circular and mixed-shape cells.
addT('サークル・ソロ','ART',[[11,11,78,78]],{free:true,bg:true,shapeAll:'circle'});
addT('大小サークル','ART',[[7,8,70,70],[58,60,36,36]],{free:true,bg:true,shapeAll:'circle'});
addT('サークル3枚','ART',[[8,8,58,58],[58,32,35,35],[24,62,48,35]],{free:true,bg:true,shapeAll:'circle'});
addT('サークル4枚','ART',[[7,7,45,45],[52,13,40,40],[10,53,34,34],[48,51,46,46]],{free:true,bg:true,shapeAll:'circle'});
addT('スクエア＆サークル','ART',[[9,10,72,58],[50,52,45,45]],{free:true,bg:true,shapes:['rect','circle'],decorLast:'paper'});
addT('ワイド＆2サークル','ART',[[7,10,86,48],[10,57,40,36],[50,53,42,42]],{free:true,bg:true,shapes:['rect','circle','circle']});
addT('サークルと短冊','ART',[[8,7,24,85],[36,8,56,60],[53,65,37,27]],{free:true,bg:true,shapes:['rect','circle','rect']});
addT('ギャラリー・アシンメトリー','ART',[[6,8,61,39],[72,5,22,53],[14,52,39,41],[58,63,35,30]],{free:true,bg:true});
addT('フォト・レイヤード','ART',[[9,9,70,49],[38,38,54,52],[8,66,42,26]],{free:true,bg:true,decorLast:'paper'});
addT('アート5枚','ART',[[8,7,84,28],[6,39,30,49],[40,39,52,32],[40,74,52,20],[23,27,43,43]],{free:true,bg:true,shapes:['rect','rect','rect','rect','circle'],decorLast:'paper'});
