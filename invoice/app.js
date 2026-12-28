'use strict';

// Keep the public address at the directory, including direct index requests.
if (/^https?:$/.test(location.protocol) && location.pathname.endsWith('/index.html')) {
  history.replaceState(null, '', './' + location.search + location.hash);
}

const $ = id => document.getElementById(id);
const val = id => $(id).value.trim();
const form = $('invoiceForm');
const icons = {
  plus:'M12 5v14M5 12h14', x:'M6 6l12 12M6 18 18 6',
  print:'M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M6 14h12v7H6zM18 12h.1',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  chevron:'m6 9 6 6 6-6',doc:'M14 2H6Q4 2 4 4v16q0 2 2 2h12q2 0 2-2V8ZM14 2v6h6M8 12h8m-8 4h6',
  building:'M3 21h18M5 21V4q0-2 2-2h8q2 0 2 2v17m0-12h3v12M9 6h.4M13 6h.4M9 10h.4M13 10h.4M9 14h.4M13 14h.4M10 21v-3h2v3',
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  upload:'M12 21V10m-4 4 4-4 4 4M5 17A5 5 0 0 1 5 7a7 7 0 0 1 13 1 4.6 4.6 0 0 1 1 9',
  wallet:'M20 8H5A2.5 2.5 0 0 1 5 3h13v5M2.5 5.5V18Q2.5 21 5 21h15V8M21 12h-5a2.5 2.5 0 0 0 0 5h5Z',
  edit:'M15 5l4 4M5 15 17 3a2.8 2.8 0 0 1 4 4L9 19l-6 2z',
  eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  expand:'M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6',
  shrink:'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  photo:'M3 3h18v18H3ZM3 17l6-6 4 4 3-3 5 5M16 7h.1',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  layers:'M12 2 2 7l10 5 10-5-10-5ZM2 17l10 5 10-5M2 12l10 5 10-5',
  tag:'M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8ZM7 7h.01',
  minus:'M5 12h14',
  reset:'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5',
  up:'m6 15 6-6 6 6',
  down:'m6 9 6 6 6-6'
};
function icon(name){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
}
document.querySelectorAll('[data-i]').forEach(i => i.innerHTML=icon(i.dataset.i));
let noticeTimer;
function notify(message){
  $('notice').textContent=message;
  $('notice').hidden=false;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$('notice').hidden=true,4000);
}
const colours = {Orange:'#ff702f',Blue:'#3779eb',Green:'#10967c',Purple:'#8654dc',Charcoal:'#34363e'};
let accent=colours.Orange;
function hexToRgb(hex){
  const clean=hex.replace('#','');
  const full=clean.length===3?clean.split('').map(c=>c+c).join(''):clean;
  if(!/^[0-9a-fA-F]{6}$/.test(full))return null;
  return {r:parseInt(full.slice(0,2),16),g:parseInt(full.slice(2,4),16),b:parseInt(full.slice(4,6),16)};
}
function rgbToHex(r,g,b){
  const clamp=v=>Math.max(0,Math.min(255,Math.round(Number(v)||0)));
  return '#'+[clamp(r),clamp(g),clamp(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
}
function highlightColor(hex){
  const presets={Orange:'#ff803f',Blue:'#81b5ff',Green:'#56dabe',Purple:'#c0a1ff',Charcoal:'#ffffff'};
  const match=Object.keys(colours).find(key=>colours[key].toLowerCase()===hex.toLowerCase());
  if(match)return presets[match];
  const rgb=hexToRgb(hex);
  if(!rgb)return '#ffffff';
  const lum=(0.299*rgb.r+0.587*rgb.g+0.114*rgb.b)/255;
  if(lum<0.58){
    const mix=0.68-lum*0.6;
    return rgbToHex(rgb.r+(255-rgb.r)*mix,rgb.g+(255-rgb.g)*mix,rgb.b+(255-rgb.b)*mix);
  }
  return hex;
}
function syncColorUI(hex,fromInput=null){
  accent=hex.toLowerCase();
  const rgb=hexToRgb(accent)||{r:255,g:112,b:47};
  const isPreset=Object.values(colours).some(c=>c.toLowerCase()===accent);
  for(const swatch of $('palette').children){
    swatch.setAttribute('aria-pressed',swatch.dataset.color.toLowerCase()===accent);
  }
  $('customColorBtn').setAttribute('aria-pressed',!isPreset);
  $('customColorBtn').style.setProperty('--custom-color',accent);
  if(fromInput!=='picker')$('colorPicker').value=accent;
  if(fromInput!=='hex')$('hexInput').value=accent;
  if(fromInput!=='rgb'){
    $('rgbR').value=rgb.r;$('rgbG').value=rgb.g;$('rgbB').value=rgb.b;
  }
  render();
}
for(const [name,color] of Object.entries(colours)){
  const b=document.createElement('button');
  b.style.setProperty('--color',color);
  b.dataset.color=color;
  b.title=name;
  b.setAttribute('aria-label',name);
  b.setAttribute('aria-pressed',color===accent);
  b.onclick=()=>syncColorUI(color);
  $('palette').append(b);
}
function colorPop(open){
  $('colorPopover').hidden=!open;
  $('customColorBtn').setAttribute('aria-expanded',open);
  if(open)blockMenu(false);
}
function blockMenu(open){
  $('blockMenu').hidden=!open;
  $('addBlockBtn').setAttribute('aria-expanded',open);
  if(open)colorPop(false);
}
$('customColorBtn').onclick=e=>{e.stopPropagation();colorPop($('colorPopover').hidden)};
$('colorPicker').oninput=e=>syncColorUI(e.target.value,'picker');
$('hexInput').oninput=e=>{
  const v=e.target.value.trim();
  const norm=v.startsWith('#')?v:'#'+v;
  if(hexToRgb(norm))syncColorUI(rgbToHex(...Object.values(hexToRgb(norm))),'hex');
};
for(const id of ['rgbR','rgbG','rgbB']){
  $(id).oninput=()=>syncColorUI(rgbToHex($('rgbR').value,$('rgbG').value,$('rgbB').value),'rgb');
}
$('addBlockBtn').onclick=e=>{e.stopPropagation();blockMenu($('blockMenu').hidden)};

// Customizable component layout, sizing & user-added blocks
const DEFAULT_ORDER=['header','parties','items','totals','payment','notes','terms','signature'];
let layoutOrder=[...DEFAULT_ORDER];
let customBlocks=[];
let blockSeq=1;
let invoiceScale=1;
let blockScales={};
const getScale=id=>Math.max(0.65,Math.min(1.3,invoiceScale*(blockScales[id]||1)));
const BLOCK_LABELS={
  header:'Header & dates',parties:'From & Bill to',items:'Line items',totals:'Totals',
  payment:'Payment details',notes:'Notes',terms:'Terms & conditions',signature:'Authorised by'
};
const BLOCK_DEFAULTS={
  text:{type:'text',title:'Project notes',content:'Add any extra details, milestones, or instructions here.'},
  badge:{type:'badge',title:'PAID ON RECEIPT',content:'Status'},
  kv:{type:'kv',title:'Reference details',content:'PO Number: PO-1042\nProject: Website Redesign'},
  sigline:{type:'sigline',title:'Authorised signature',content:'John Doe · Accounts'},
  divider:{type:'divider',title:'Divider rule',content:''},
  spacer:{type:'spacer',title:'Spacer',height:28}
};
const BLOCK_TARGETS={
  header:['sec-details','number'],
  parties:['sec-from','from'],
  items:['sec-items',null],
  totals:['sec-payment','discount'],
  payment:['sec-payment','method'],
  notes:['sec-notes','note'],
  terms:['sec-notes','terms'],
  signature:['sec-notes','signature']
};
function isDefaultOrder(){
  const noBlockScale=Object.values(blockScales).every(v=>!v||Math.abs(v-1)<0.001);
  return customBlocks.length===0 && Math.abs(invoiceScale-1)<0.001 && noBlockScale && layoutOrder.length===DEFAULT_ORDER.length && layoutOrder.every((id,i)=>id===DEFAULT_ORDER[i]);
}
function setInvoiceScale(next){
  invoiceScale=Math.max(0.7,Math.min(1.2,Math.round(next*20)/20));
  $('scaleLabel').textContent=Math.round(invoiceScale*100)+'%';
  render();
}
function adjustBlockScale(id,delta){
  const cur=blockScales[id]||1;
  const next=Math.max(0.7,Math.min(1.3,Math.round((cur+delta)*10)/10));
  if(Math.abs(next-1)<0.001)delete blockScales[id];
  else blockScales[id]=next;
  render();
}
$('scaleDown').onclick=()=>setInvoiceScale(invoiceScale-0.05);
$('scaleUp').onclick=()=>setInvoiceScale(invoiceScale+0.05);
function addCustomBlock(type){
  const tpl=BLOCK_DEFAULTS[type];
  if(!tpl)return;
  const id='custom_'+(blockSeq++);
  customBlocks.push({id,...tpl});
  layoutOrder.push(id);
  blockMenu(false);
  renderCustomBlocksEditor();
  render();
  notify('Added "'+tpl.title+'" to invoice. Drag it anywhere in the preview.');
}
document.querySelectorAll('[data-add-block]').forEach(btn=>{
  btn.onclick=()=>addCustomBlock(btn.dataset.addBlock);
});
$('addBlockEditor').onclick=()=>{
  addCustomBlock('text');
  $('sec-blocks').open=true;
};
function removeCustomBlock(id){
  customBlocks=customBlocks.filter(b=>b.id!==id);
  layoutOrder=layoutOrder.filter(x=>x!==id);
  renderCustomBlocksEditor();
  render();
}
function moveBlockBy(id,delta){
  const i=layoutOrder.indexOf(id);
  const next=i+delta;
  if(i<0||next<0||next>=layoutOrder.length)return;
  layoutOrder.splice(i,1);
  layoutOrder.splice(next,0,id);
  render();
}
function jumpToEditor(id){
  if(document.body.classList.contains('zoomed'))zoom(false);
  showPreview(false);
  if(id.startsWith('custom_')){
    const sec=$('sec-blocks');
    sec.open=true;
    const card=sec.querySelector('[data-block-card="'+id+'"]');
    if(card){
      card.scrollIntoView({block:'center',behavior:'smooth'});
      const input=card.querySelector('input,textarea');
      if(input)input.focus({preventScroll:true});
    }
    return;
  }
  const target=BLOCK_TARGETS[id];
  if(!target)return;
  const sec=$(target[0]);
  if(sec){
    sec.open=true;
    sec.scrollIntoView({block:'center',behavior:'smooth'});
    if(target[1])$(target[1]).focus({preventScroll:true});
  }
}
function renderCustomBlocksEditor(){
  const list=$('customBlocksList');
  list.replaceChildren();
  if(!customBlocks.length){
    const empty=document.createElement('p');
    empty.className='sectionHint';
    empty.textContent='No custom blocks yet. Add a text block, badge, key-value info, signature line, divider, or spacer.';
    list.append(empty);
    return;
  }
  for(const block of customBlocks){
    const card=document.createElement('div');
    card.className='customCard';
    card.dataset.blockCard=block.id;
    const typeLabel={text:'Text',badge:'Badge',kv:'Info',sigline:'Signature',divider:'Divider',spacer:'Spacer'}[block.type]||block.type;
    const head=document.createElement('div');
    head.className='customCardHead';
    head.innerHTML='<strong><span class="typeTag">'+typeLabel+'</span></strong>';
    const titleSpan=document.createElement('span');
    titleSpan.textContent=block.title||typeLabel;
    head.querySelector('strong').append(titleSpan);
    const acts=document.createElement('div');
    acts.className='customCardActions';
    const upBtn=document.createElement('button');
    upBtn.type='button';upBtn.title='Move up';upBtn.innerHTML=icon('up');
    upBtn.onclick=()=>moveBlockBy(block.id,-1);
    const dnBtn=document.createElement('button');
    dnBtn.type='button';dnBtn.title='Move down';dnBtn.innerHTML=icon('down');
    dnBtn.onclick=()=>moveBlockBy(block.id,1);
    const delBtn=document.createElement('button');
    delBtn.type='button';delBtn.className='del';delBtn.title='Remove block';delBtn.innerHTML=icon('trash');
    delBtn.onclick=()=>removeCustomBlock(block.id);
    acts.append(upBtn,dnBtn,delBtn);
    head.append(acts);
    card.append(head);

    const fields=document.createElement('div');
    fields.className='customCardFields';
    if(block.type==='spacer'){
      const lbl=document.createElement('label');
      lbl.textContent='Height (px)';
      const inp=document.createElement('input');
      inp.type='number';inp.min='8';inp.max='240';inp.value=block.height||28;
      inp.oninput=()=>{block.height=Math.max(8,Math.min(240,Number(inp.value)||28));render()};
      lbl.append(inp);fields.append(lbl);
    }else if(block.type!=='divider'){
      const tLbl=document.createElement('label');
      tLbl.textContent=block.type==='badge'?'Badge text':'Heading';
      const tInp=document.createElement('input');
      tInp.maxLength=80;tInp.value=block.title||'';
      tInp.oninput=()=>{block.title=tInp.value;titleSpan.textContent=block.title||typeLabel;render()};
      tLbl.append(tInp);fields.append(tLbl);

      const cLbl=document.createElement('label');
      cLbl.textContent=block.type==='kv'?'Lines (Label: Value)':block.type==='badge'?'Label (optional)':block.type==='sigline'?'Name / role':'Content';
      const cInp=document.createElement(block.type==='text'||block.type==='kv'?'textarea':'input');
      if(cInp.tagName==='TEXTAREA')cInp.rows=2;
      cInp.maxLength=600;cInp.value=block.content||'';
      cInp.oninput=()=>{block.content=cInp.value;render()};
      cLbl.append(cInp);fields.append(cLbl);
    }
    if(fields.childElementCount)card.append(fields);
    list.append(card);
  }
}
$('resetLayout').onclick=()=>{
  layoutOrder=[...DEFAULT_ORDER];
  invoiceScale=1;
  blockScales={};
  $('scaleLabel').textContent='100%';
  render();
  notify('Layout order and sizes reset to default.');
};
function addRow(description='',qty=1,rate=''){
  const row=document.createElement('div');
  row.className='row';
  row.innerHTML='<input placeholder="Item or service" maxlength="220" required><input type="number" step=".01" min=".01" max="999999" required inputmode="decimal"><input type="number" step=".01" min="0" max="999999999" required placeholder="0.00" inputmode="decimal"><button class="plain" type="button" title="Remove item">'+icon('trash')+'</button>';
  const [item,q,r,remove]=row.children;
  item.value=description;
  q.value=qty;
  r.value=rate;
  remove.onclick=()=>{
    row.remove();
    if(!$('rows').childElementCount)addRow().focus();
    render();
  };
  $('rows').append(row);
  return item;
}
$('add').onclick=()=>{addRow().focus();render()};
const uploadHTML=$('upload').innerHTML;
let logo=null, logoRequest=0;
function clearLogo(){
  logoRequest++;
  logo=null;
  $('file').value='';
  $('upload').innerHTML=uploadHTML;
  $('remove').hidden=true;
}
async function loadLogo(file){
  if(!file)return;
  const current=++logoRequest;
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10*1024*1024){
    notify('Choose a PNG, JPG or WebP file up to 10 MB.');return;
  }
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();
    img.src=url;
    await img.decode();
    if(current!==logoRequest)return;
    logo=img;
    img.alt='Change logo';
    $('upload').replaceChildren(img);
    $('remove').hidden=false;
    render();
  }catch{notify('This image could not be opened. Try another file.')}
  finally{URL.revokeObjectURL(url)}
}
$('upload').onclick=()=>$('file').click();
$('file').onchange=e=>{loadLogo(e.target.files[0]);e.target.value=''};
$('remove').onclick=()=>{clearLogo();render()};
$('upload').ondragover=e=>{e.preventDefault();$('upload').classList.add('over')};
$('upload').ondragleave=()=>$('upload').classList.remove('over');
$('upload').ondrop=e=>{e.preventDefault();$('upload').classList.remove('over');loadLogo(e.dataTransfer.files[0])};

const symbols={INR:'₹',USD:'$',EUR:'€',GBP:'£',AED:'AED ',SAR:'SAR ',CAD:'C$',AUD:'A$'};
function calculate(items,discountRate,taxRate,paid){
  // Store currency amounts in minor units. Round each line before adding.
  const lines=items.map(item=>({...item,amount:Math.round(Math.round(item.rate*100)*Math.round(item.qty*100)/100)}));
  const subtotal=lines.reduce((sum,line)=>sum+line.amount,0);
  const discount=Math.round(subtotal*Math.round(discountRate*100)/10000);
  const tax=Math.round((subtotal-discount)*Math.round(taxRate*100)/10000);
  const total=subtotal-discount+tax;
  const advance=Math.round(paid*100);
  return {lines,subtotal,discount,tax,total,advance,due:total-advance};
}
function dateText(id){
  if(!val(id))return '';
  return new Date(val(id)+'T12:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
}
function gather(){
  const items=[...$('rows').children].map((row,index)=>{
    const [desc,q,r,remove]=row.children;
    [desc,q,r,remove].forEach((node,i)=>node.setAttribute('aria-label',['Item description','Quantity','Rate','Remove item'][i]+' '+(index+1)));
    desc.setCustomValidity(desc.value.trim()?'':'Enter an item description.');
    return {desc:desc.value.trim(),qty:+q.value,rate:+r.value};
  });
  for(const key of ['from','to','title','number'])$(key).setCustomValidity(val(key)?'':'Fill in this field.');
  const amounts=calculate(items,+val('discount'),+val('tax'),+val('paid'));
  $('due').min=val('issued');
  $('paid').setCustomValidity(amounts.due<0?'Advance paid exceeds the invoice total.':'');
  const symbol=symbols[val('cur')];
  document.querySelectorAll('.symbol').forEach(node=>node.textContent=symbol);
  const format=new Intl.NumberFormat(val('cur')==='INR'?'en-IN':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  return {...amounts,money:minor=>symbol+format.format(minor/100)};
}

// The same high-resolution A4 pages are used for preview, print, PNG and PDF.
const W=560,H=792,SCALE=3;
function render(){
  const {lines,money,subtotal,discount,tax,total,advance,due}=gather();
  const ink='#1b1c20',grey='#62656c',rule='#e3e3e5',paper='#ffffff';
  const pages=$('pages');
  const title=val('title').toUpperCase()||'INVOICE';
  let ctx,y,page=0,words=[];
  function font(size,bold=false){ctx.font=(bold?'700 ':'400 ')+size+'px Inter, Arial, sans-serif'}
  function text(str,x,base,size=14,bold=false,color=ink,align='left',width=480,spacing=0){
    if(str==null||str==='')return;
    words.push(str);
    font(size,bold);
    ctx.fillStyle=color;
    ctx.textAlign=align;
    ctx.letterSpacing=spacing+'px';
    ctx.fillText(String(str),x,base,width);
    ctx.letterSpacing='0px';
  }
  function box(x,top,w,h,color,r=0){
    ctx.fillStyle=color;ctx.beginPath();
    if(r&&ctx.roundRect)ctx.roundRect(x,top,w,h,r);else ctx.rect(x,top,w,h);
    ctx.fill();
  }
  function line(base){box(38,base,W-76,1,rule)}
  function small(label,x,base){text(label,x,base,11,true,grey,'left',220,1.25)}
  function wrap(value,width,size=13,bold=false){
    if(!value)return [];
    font(size,bold);
    const output=[];
    for(const para of value.split(/\r?\n/)){
      let part='';
      for(const word of para.split(/\s+/)){
        if(part&&ctx.measureText(part+' '+word).width>width){output.push(part);part=''}
        if(part)part+=' ';
        for(const letter of word){
          if(ctx.measureText(part+letter).width>width){output.push(part);part=''}
          part+=letter;
        }
      }
      output.push(part);
    }
    return output;
  }
  // A fan of crossing curves gives each invoice a colour-matched corner detail.
  function ornament(){
    ctx.save();
    ctx.lineWidth=.93;
    ctx.strokeStyle=accent;
    for(let i=0;i<46;i++){
      const t=i/45;
      ctx.globalAlpha=.47+.42*t;
      ctx.beginPath();
      ctx.moveTo(291+t*205,-3);
      ctx.bezierCurveTo(371+t*104,1+t*180,454+t*70,153-t*157,568,83-t*68);
      ctx.stroke();
    }
    ctx.restore();
  }
  function pageStart(){
    let wrap=pages.children[page++];
    let canvas,overlay;
    if(!wrap){
      wrap=document.createElement('div');
      wrap.className='pageWrap';
      canvas=document.createElement('canvas');
      canvas.width=W*SCALE;canvas.height=H*SCALE;
      canvas.setAttribute('role','img');
      overlay=document.createElement('div');
      overlay.className='overlay';
      wrap.append(canvas,overlay);
      pages.append(wrap);
    }else{
      canvas=wrap.querySelector('canvas');
      overlay=wrap.querySelector('.overlay');
      overlay.replaceChildren();
    }
    ctx=canvas.getContext('2d',{alpha:false});
    ctx.setTransform(SCALE,0,0,SCALE,0,0);
    box(0,0,W,H,paper);
    if(logo){
      const maxW=320,maxH=320;
      const ratio=Math.min(maxW/logo.naturalWidth,maxH/logo.naturalHeight);
      const dw=logo.naturalWidth*ratio,dh=logo.naturalHeight*ratio;
      ctx.save();
      ctx.globalAlpha=0.09;
      ctx.drawImage(logo,(W-dw)/2,(H-dh)/2,dw,dh);
      ctx.restore();
    }
    words=[];
    if(page===1){
      ornament();
      y=30;
    }else{
      box(38,39,9,9,accent,1);
      text(title,57,50,19,true,ink,'left',225);
      text('#'+val('number'),522,50,14,false,grey,'right',210);
      line(70);y=93;
    }
  }
  function finish(){
    ctx.canvas.setAttribute('aria-label',words.join(' · '));
  }
  function room(height,withTable=false){
    if(y+height<=739)return;
    finish();pageStart();
    if(withTable)tableHead();
  }
  function party(x,caption,name,fields,showLogo,sc=1){
    let base=y;
    small(caption,x,base);
    base+=Math.round(24*sc);
    const nameSz=17*sc,fieldSz=13*sc;
    for(const s of wrap(name,222,nameSz,true)){
      text(s,x,base,nameSz,true,ink,'left',224,-.35);base+=Math.round(21*sc);
    }
    for(const s of fields.flatMap(f=>wrap(f.split('\n').map(l=>l.trim()).filter(Boolean).join(', '),222,fieldSz))){
      text(s,x,base,fieldSz,false,grey);base+=Math.round(18*sc);
    }
    return base;
  }
  function tableHead(sc=1){
    const th=Math.round(35*sc);
    box(38,y,484,th,'#f2f2f3',5);
    for(const [name,x,align] of [['ITEM DESCRIPTION',51,'left'],['QTY',296,'right'],['RATE',393,'right'],['AMOUNT',509,'right']]){
      text(name,x,y+Math.round(22*sc),Math.max(8.5,10.8*sc),true,'#52545b',align,176,.75);
    }
    y+=th;
  }
  const boxes=[];
  const record=(id,label,pIdx,top,bottom,isCustom=false)=>{
    if(bottom-top>=6)boxes.push({id,label,page:pIdx,top:Math.max(0,top),bottom:Math.min(H,bottom),isCustom});
  };
  pageStart();
  for(const id of layoutOrder){
    const sc=getScale(id);
    if(id==='header'){
      const isTop=page===1&&y<=36;
      const startP=page-1,startY=y;
      if(isTop){
        const sq=Math.max(8,Math.round(11*sc));
        const tSz=Math.round(43*sc);
        const numSz=Math.max(10,15*sc);
        const dtSz=Math.max(9.5,13*sc);
        const lineGap=Math.round(38*sc);
        box(38,y+8,sq,sq,accent,2);
        const titleY=y+8+sq+Math.round(tSz*1.05);
        text(title,36,titleY,tSz,true,ink,'left',303,-1.8*sc);
        const numY=titleY+Math.round(26*sc);
        text('#'+val('number'),39,numY,numSz,false,grey,'left',300);
        const dateY=numY+lineGap;
        text('Issue date',38,dateY,dtSz,false,grey);
        text(dateText('issued'),119,dateY,dtSz,true,ink,'left',125);
        if(val('due')){
          text('Due date',297,dateY,dtSz,false,grey);
          text(dateText('due'),522,dateY,dtSz,true,ink,'right',148);
        }
        const ruleY=dateY+Math.round(21*sc);
        line(ruleY);
        y=ruleY+Math.round(30*sc);
        record(id,BLOCK_LABELS[id],startP,startY,ruleY+8);
      }else{
        room(Math.round(78*sc));
        const bStart=y-6;
        const tSz=Math.round(26*sc);
        const dtSz=Math.max(9.5,12.5*sc);
        text(title,38,y+Math.round(22*sc),tSz,true,ink,'left',260,-0.9);
        text('#'+val('number'),522,y+Math.round(18*sc),Math.max(10,13.5*sc),false,grey,'right',180);
        const dateY=y+Math.round(44*sc);
        text('Issue date',38,dateY,dtSz,false,grey);
        text(dateText('issued'),115,dateY,dtSz,true,ink,'left',125);
        if(val('due')){
          text('Due date',297,dateY,dtSz,false,grey);
          text(dateText('due'),522,dateY,dtSz,true,ink,'right',148);
        }
        const ruleY=dateY+Math.round(16*sc);
        line(ruleY);
        y=ruleY+Math.round(22*sc);
        record(id,BLOCK_LABELS[id],page-1,bStart,ruleY+6);
      }
    }else if(id==='parties'){
      room(Math.round(92*sc));
      const startP=page-1,startY=y-12;
      const endFrom=party(38,'FROM',val('from'),[val('email'),val('address'),val('phone'),val('gst')?'GSTIN '+val('gst'):''],true,sc);
      const endTo=party(297,'BILL TO',val('to'),[val('toEmail'),val('toAddress'),val('toPhone'),val('toGst')?'GSTIN '+val('toGst'):''],false,sc);
      y=Math.max(endFrom,endTo)+Math.round(18*sc);
      if(page-1===startP)record(id,BLOCK_LABELS[id],startP,startY,y-4);
    }else if(id==='items'){
      room(Math.round(80*sc));
      const startP=page-1,startY=y-4;
      tableHead(sc);
      const itemSz=Math.max(9.5,13.5*sc);
      const numSz=Math.max(9.5,13*sc);
      const step=Math.round(18*sc);
      for(const item of lines){
        const chunks=wrap(item.desc||'-',190,itemSz);
        const h=Math.round(46*sc)+step*(chunks.length-1);
        if(y+h>739){finish();pageStart();tableHead(sc)}
        const baseY=y+Math.round(28*sc);
        chunks.forEach((s,i)=>text(s,51,baseY+i*step,itemSz,false,ink,'left',195));
        text(item.qty,296,baseY,numSz,false,ink,'right',46);
        text(money(item.rate*100),393,baseY,numSz,false,ink,'right',90);
        text(money(item.amount),509,baseY,Math.max(9.8,13.3*sc),true,ink,'right',110);
        y+=h;line(y);
      }
      record(id,BLOCK_LABELS[id],page-1,page-1===startP?startY:86,y+4);
    }else if(id==='totals'){
      const totals=[['Subtotal',money(subtotal)]];
      if(+val('discount'))totals.push(['Discount ('+val('discount')+'%)','−'+money(discount)]);
      if(+val('tax'))totals.push(['Tax / GST ('+val('tax')+'%)',money(tax)]);
      if(advance)totals.push(['Total',money(total)],['Advance paid','−'+money(advance)]);
      const rowH=Math.round(25*sc),barH=Math.round(68*sc);
      room(Math.round(98*sc)+totals.length*rowH);
      const startP=page-1,startY=y+2;
      y+=Math.round(26*sc);
      for(const [label,value] of totals){
        text(label,293,y,Math.max(9.5,13*sc),false,grey,'left',117);
        text(value,509,y,Math.max(9.8,13.5*sc),true,ink,'right',118);
        y+=rowH;
      }
      box(38,y,484,barH,ink,7);
      const highlight=highlightColor(accent);
      text(advance?(due===0?'PAID IN FULL':'BALANCE DUE'):'TOTAL DUE',56,y+Math.round(barH*0.58),Math.max(9.5,13*sc),true,paper,'left',165,1.2);
      text(money(Math.max(0,due)),503,y+Math.round(barH*0.66),Math.max(18,30*sc),true,highlight,'right',276,-.8);
      y+=barH+Math.round(30*sc);
      record(id,BLOCK_LABELS[id],startP,startY,y-Math.round(18*sc));
    }else if(id==='payment'||id==='notes'||id==='terms'||id==='signature'){
      const map={
        payment:['PAYMENT',[val('method'),val('payment')].filter(Boolean).join('\n')],
        notes:['NOTES',val('note')],
        terms:['TERMS & CONDITIONS',val('terms')],
        signature:['AUTHORISED BY',val('signature')]
      };
      const [heading,content]=map[id];
      if(!content)continue;
      const bodySz=Math.max(9.5,13*sc),lineH=Math.round(18*sc);
      const parts=wrap(content,484,bodySz);
      room(Math.round(22*sc)+Math.min(parts.length,12)*lineH);
      const startP=page-1,startY=y-12;
      small(heading,38,y);y+=Math.round(20*sc);
      for(const s of parts){room(4);text(s,38,y,bodySz,false,'#44464d');y+=lineH}
      y+=Math.round(17*sc);
      record(id,BLOCK_LABELS[id],page-1,page-1===startP?startY:86,y-8);
    }else if(id.startsWith('custom_')){
      const blk=customBlocks.find(b=>b.id===id);
      if(!blk)continue;
      if(blk.type==='spacer'){
        const h=Math.max(6,Math.round(Math.max(8,Math.min(240,Number(blk.height)||28))*sc));
        room(h);
        const startY=y;
        y+=h;
        record(id,'Spacer ('+h+'px)',page-1,startY,y,true);
      }else if(blk.type==='divider'){
        const h=Math.round(26*sc);
        room(h);
        const startY=y;
        line(y+Math.round(10*sc));box(38,y+Math.round(9*sc),44,3,accent,1.5);
        y+=h;
        record(id,'Divider',page-1,startY,y-4,true);
      }else if(blk.type==='badge'){
        const h=Math.round(46*sc);
        room(h);
        const startY=y;
        if(blk.content){small(blk.content.toUpperCase(),38,y+2);y+=Math.round(14*sc)}
        const bSz=Math.max(9,11.5*sc),bh=Math.round(28*sc);
        font(bSz,true);
        const badgeText=(blk.title||'BADGE').toUpperCase();
        const bw=Math.min(484,ctx.measureText(badgeText).width+28);
        box(38,y,bw,bh,accent,6);
        text(badgeText,52,y+Math.round(bh*0.64),bSz,true,'#ffffff','left',bw-24,1.1);
        y+=bh+Math.round(16*sc);
        record(id,blk.title||'Badge',page-1,startY-10,y-8,true);
      }else if(blk.type==='sigline'){
        room(Math.round(68*sc));
        const startY=y-6;
        if(blk.title)small(blk.title.toUpperCase(),38,y);
        y+=Math.round(40*sc);
        box(38,y,190,1,'#a1a5ad');
        y+=Math.round(17*sc);
        if(blk.content)text(blk.content,38,y,Math.max(9.5,13*sc),true,ink,'left',260);
        y+=Math.round(17*sc);
        record(id,blk.title||'Signature line',page-1,startY,y-6,true);
      }else if(blk.type==='kv'){
        const linesKv=(blk.content||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
        const rowH=Math.round(20*sc),fSz=Math.max(9.5,12.5*sc);
        room(Math.round(28*sc)+linesKv.length*rowH);
        const startY=y-12;
        if(blk.title){small(blk.title.toUpperCase(),38,y);y+=Math.round(20*sc)}
        for(const raw of linesKv){
          const sep=raw.indexOf(':');
          const k=sep>=0?raw.slice(0,sep).trim():raw;
          const v=sep>=0?raw.slice(sep+1).trim():'';
          text(k,38,y,fSz,false,grey,'left',190);
          text(v,235,y,fSz,true,ink,'left',287);
          y+=rowH;
        }
        y+=Math.round(14*sc);
        record(id,blk.title||'Key-value info',page-1,startY,y-6,true);
      }else{
        const bodySz=Math.max(9.5,13*sc),lineH=Math.round(18*sc);
        const parts=wrap(blk.content||'',484,bodySz);
        room(Math.round(26*sc)+Math.min(parts.length,12)*lineH);
        const startP=page-1,startY=y-12;
        if(blk.title){small(blk.title.toUpperCase(),38,y);y+=Math.round(20*sc)}
        for(const s of parts){room(4);text(s,38,y,bodySz,false,'#44464d');y+=lineH}
        y+=Math.round(15*sc);
        record(id,blk.title||'Text block',page-1,page-1===startP?startY:86,y-8,true);
      }
    }
  }
  finish();
  while(pages.children.length>page)pages.lastChild.remove();
  [...pages.children].forEach((wrap,n)=>{
    const canvas=wrap.querySelector('canvas');
    ctx=canvas.getContext('2d');
    line(755);box(38,754,36,3,accent);
    if(page>1)text((n+1)+' / '+page,522,776,11,false,grey,'right');
  });
  $('resetLayout').hidden=isDefaultOrder();
  buildOverlays(boxes);
}

function buildOverlays(boxes){
  const pages=$('pages');
  for(let idx=0;idx<boxes.length;idx++){
    const b=boxes[idx];
    const wrap=pages.children[b.page];
    if(!wrap)continue;
    const overlay=wrap.querySelector('.overlay');
    const el=document.createElement('div');
    el.className='dragBlock';
    el.dataset.blockId=b.id;
    el.style.left=(28/W*100)+'%';
    el.style.width=((W-56)/W*100)+'%';
    el.style.top=(b.top/H*100)+'%';
    el.style.height=(Math.max(22,b.bottom-b.top)/H*100)+'%';
    el.title=b.label+': Drag or use ↑/↓ to reorder, −/+ to resize, double-click to edit';

    const bar=document.createElement('div');
    bar.className='dragBar';
    const lbl=document.createElement('span');
    lbl.textContent=b.label;
    bar.append(lbl);

    const mkBtn=(html,title,onClick,disabled=false)=>{
      const btn=document.createElement('button');
      btn.type='button';btn.title=title;btn.setAttribute('aria-label',title);
      btn.disabled=disabled;btn.innerHTML=html;
      btn.onpointerdown=e=>e.stopPropagation();
      btn.onclick=e=>{e.stopPropagation();onClick()};
      return btn;
    };

    const orderIdx=layoutOrder.indexOf(b.id);
    bar.append(mkBtn(icon('up'),'Move up',()=>moveBlockBy(b.id,-1),orderIdx<=0));
    bar.append(mkBtn(icon('down'),'Move down',()=>moveBlockBy(b.id,1),orderIdx<0||orderIdx>=layoutOrder.length-1));
    bar.append(mkBtn('−','Shrink '+b.label,()=>adjustBlockScale(b.id,-0.1)));
    const bScale=blockScales[b.id];
    if(bScale&&Math.abs(bScale-1)>=0.001){
      const sb=document.createElement('span');
      sb.className='szBadge';
      sb.textContent=Math.round(bScale*100)+'%';
      bar.append(sb);
    }
    bar.append(mkBtn('+','Enlarge '+b.label,()=>adjustBlockScale(b.id,0.1)));
    bar.append(mkBtn(icon('edit'),'Edit '+b.label,()=>jumpToEditor(b.id)));
    if(b.isCustom){
      bar.append(mkBtn(icon('x'),'Remove '+b.label,()=>removeCustomBlock(b.id)));
    }
    el.append(bar);
    el.ondblclick=e=>{e.stopPropagation();jumpToEditor(b.id)};
    el.onpointerdown=e=>startDrag(e,b,el);
    overlay.append(el);
  }
}

function startDrag(e,block,el){
  if(e.button!==0||e.target.closest('button'))return;
  e.preventDefault();
  try{el.setPointerCapture(e.pointerId)}catch{}
  const startY=e.clientY;
  let active=false,ghost=null,indicator=null,targetId=null,placeAfter=false;

  function onMove(ev){
    if(!active&&Math.abs(ev.clientY-startY)<4)return;
    if(!active){
      active=true;
      el.classList.add('dragging');
      ghost=document.createElement('div');
      ghost.className='dragGhost';
      ghost.textContent='Move: '+block.label;
      document.body.append(ghost);
      indicator=document.createElement('div');
      indicator.className='dropIndicator';
    }
    ghost.style.left=ev.clientX+'px';
    ghost.style.top=ev.clientY+'px';

    const candidates=[...$('pages').querySelectorAll('.dragBlock')];
    let best=null,bestDist=Infinity,after=false;
    for(const cand of candidates){
      const r=cand.getBoundingClientRect();
      const mid=r.top+r.height/2;
      const d=Math.abs(ev.clientY-mid);
      if(d<bestDist){bestDist=d;best=cand;after=ev.clientY>mid}
    }
    if(best){
      targetId=best.dataset.blockId;
      placeAfter=after;
      const overlay=best.closest('.overlay');
      if(indicator.parentElement!==overlay)overlay.append(indicator);
      const topPct=parseFloat(best.style.top);
      const hPct=parseFloat(best.style.height);
      indicator.style.top=(after?topPct+hPct:topPct)+'%';
    }
  }
  function onUp(){
    try{el.releasePointerCapture(e.pointerId)}catch{}
    el.removeEventListener('pointermove',onMove);
    el.removeEventListener('pointerup',onUp);
    el.removeEventListener('pointercancel',onUp);
    document.removeEventListener('pointermove',onMove);
    document.removeEventListener('pointerup',onUp);
    document.removeEventListener('pointercancel',onUp);
    el.classList.remove('dragging');
    if(ghost)ghost.remove();
    if(indicator)indicator.remove();
    if(active&&targetId&&targetId!==block.id){
      const fromIdx=layoutOrder.indexOf(block.id);
      if(fromIdx>=0){
        layoutOrder.splice(fromIdx,1);
        let toIdx=layoutOrder.indexOf(targetId);
        if(toIdx>=0){
          if(placeAfter)toIdx++;
          layoutOrder.splice(toIdx,0,block.id);
          render();
        }
      }
    }
  }
  el.addEventListener('pointermove',onMove);
  el.addEventListener('pointerup',onUp);
  el.addEventListener('pointercancel',onUp);
  document.addEventListener('pointermove',onMove);
  document.addEventListener('pointerup',onUp);
  document.addEventListener('pointercancel',onUp);
}

function showPreview(on){
  document.body.classList.toggle('preview',on);
  $('editTab').classList.toggle('active',!on);
  $('viewTab').classList.toggle('active',on);
  window.scrollTo(0,0);
}
function zoom(on){
  document.body.classList.toggle('zoomed',on);
  $('expand').innerHTML=icon(on?'shrink':'expand');
  $('expand').title=on?'Exit expanded preview':'Expand preview';
  $('expand').setAttribute('aria-label',$('expand').title);
  document.querySelector('.workspace').scrollTo(0,0);
}
$('editTab').onclick=()=>showPreview(false);
$('viewTab').onclick=()=>showPreview(true);
$('expand').onclick=()=>zoom(!document.body.classList.contains('zoomed'));
function menu(open){
  $('menu').hidden=!open;
  $('options').setAttribute('aria-expanded',open);
}
$('options').onclick=()=>menu($('menu').hidden);
document.addEventListener('click',e=>{
  if(!e.target.closest('#options'))menu(false);
  if(!e.target.closest('#customColorBtn')&&!e.target.closest('#colorPopover'))colorPop(false);
  if(!e.target.closest('#addBlockBtn')&&!e.target.closest('#blockMenu'))blockMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){menu(false);colorPop(false);blockMenu(false);zoom(false)}
});
function localDate(offset){
  const d=new Date();
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function initialise(sample=false,keep=false){
  const saved={};
  if(keep){
    for(const key of ['from','email','address','phone','gst','cur'])saved[key]=val(key);
  }else clearLogo();
  const prev=val('number');
  form.reset();
  $('rows').replaceChildren();
  $('number').value=!sample&&/\d+$/.test(prev)?prev.replace(/\d+$/,n=>String(BigInt(n)+1n).padStart(n.length,'0')):'INV-001';
  $('issued').value=localDate(0);
  $('due').value=localDate(14);
  $('note').value='Thank you for your business!';
  if(sample){
    $('from').value='John Doe';
    $('email').value='john@gmail.com';
    $('to').value='Studio North';
    $('toEmail').value='hello@studionorth.example';
    addRow('UI design',1,18500);
    addRow('Web development',1,24000);
    addRow('Hosting & support',1,7500);
  }else addRow();
  for(const [key,value] of Object.entries(saved))$(key).value=value;
  if(!keep){customBlocks=[];layoutOrder=[...DEFAULT_ORDER];invoiceScale=1;blockScales={};$('scaleLabel').textContent='100%';renderCustomBlocksEditor()}
  form.querySelectorAll(':scope > details').forEach(el=>el.open=el.id!=='sec-blocks'||customBlocks.length>0);
  render();
}
$('fresh').onclick=()=>$('newDialog').showModal();
$('cancel').onclick=()=>$('newDialog').close();
$('clear').onclick=()=>{
  $('newDialog').close();zoom(false);showPreview(false);initialise(false,$('keep').checked);
  $('number').focus();
};
form.onsubmit=e=>e.preventDefault();
let pending=0;
form.oninput=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(render)};
function valid(){
  render();
  const invalid=form.querySelector(':invalid');
  if(!invalid)return true;
  zoom(false);showPreview(false);
  for(let p=invalid.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
  invalid.scrollIntoView({block:'center'});
  invalid.focus({preventScroll:true});invalid.reportValidity();
  return false;
}
function saveFile(blob,ext){
  if(!blob)throw Error('No file data');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=(val('number')+'-'+val('to')).replace(/[^\p{L}\p{N}_.-]/gu,'-').slice(0,110)+'.'+ext;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
// Minimal PDF writer. Each JPEG is embedded directly in a separate A4 page.
function pdfFile(pages){
  const parts=[],offsets=[0],enc=new TextEncoder();
  let length=0;
  function push(data){
    const chunk=typeof data==='string'?enc.encode(data):data;
    parts.push(chunk);length+=chunk.byteLength;
  }
  function object(id,body,stream){
    offsets[id]=length;
    push(id+' 0 obj\n<< '+body+(stream?' /Length '+stream.length:'')+' >>\n');
    if(stream){push('stream\n');push(stream);push('\nendstream\n')}
    push('endobj\n');
  }
  push('%PDF-1.4\n%âãÏÓ\n');
  object(1,'/Type /Catalog /Pages 2 0 R');
  object(2,'/Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+']');
  pages.forEach(({width,height,data},i)=>{
    const id=3+i*3;
    object(id,'/Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /I '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R');
    object(id+1,'/Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',data);
    object(id+2,'',enc.encode('q 595.28 0 0 841.89 0 0 cm /I Do Q'));
  });
  const start=length;
  push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for(const offset of offsets.slice(1))push(String(offset).padStart(10,'0')+' 00000 n \n');
  push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
  return new Blob(parts,{type:'application/pdf'});
}
const blobOf=(canvas,type)=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Encoding failed')),type,.96));
async function download(ext){
  if(!valid())return;
  $('download').disabled=$('options').disabled=true;
  try{
    await document.fonts.ready;
    render();
    const pages=[...$('pages').querySelectorAll('canvas')];
    if(ext==='pdf'){
      const data=await Promise.all(pages.map(async c=>({width:c.width,height:c.height,data:new Uint8Array(await (await blobOf(c,'image/jpeg')).arrayBuffer())})));
      saveFile(pdfFile(data),ext);
    }else{
      const mimeMap={png:'image/png',jpg:'image/jpeg',webp:'image/webp'};
      const mime=mimeMap[ext]||'image/png';
      let target=pages[0];
      if(pages.length>1){
        if(pages.length>10){notify('For more than ten pages, use Download as PDF.');return}
        target=document.createElement('canvas');
        const scale=Math.min(SCALE,Math.sqrt(15000000/(W*H*pages.length)));
        target.width=Math.floor(W*scale);
        const unit=Math.floor(H*scale);
        target.height=unit*pages.length;
        const ctx=target.getContext('2d');
        pages.forEach((c,i)=>ctx.drawImage(c,0,i*unit,target.width,unit));
      }
      const blob=await blobOf(target,mime);
      saveFile(blob,ext);
    }
  }catch{notify('The download failed. Use Print to save a PDF.')}
  finally{$('download').disabled=$('options').disabled=false}
}
$('download').onclick=()=>download('pdf');
document.querySelectorAll('[data-download]').forEach(btn=>{
  btn.onclick=()=>{menu(false);download(btn.dataset.download)};
});
$('menuPrint').onclick=()=>{menu(false);if(valid())window.print()};
$('print').onclick=()=>{if(valid())window.print()};
initialise(true);
document.fonts.ready.then(render);

// Keep currency choices readable on compact screens.
const compact=matchMedia('(max-width: 485px)');
const currencyOptions=[...$('cur').options].map(option=>[option,option.textContent]);
function resizeOptions(){
  for(const [option,label] of currencyOptions){
    option.textContent=compact.matches?label.split('–')[0].trim():label;
  }
}
resizeOptions();
compact.addEventListener('change',resizeOptions);
