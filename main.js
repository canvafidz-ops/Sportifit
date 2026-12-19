(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* ---- jam buka (Senin–Sabtu 09.00–17.00 WIB, Minggu tutup) ---- */
function wibNow(){
  try{
    var p=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Jakarta',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
    var o={};p.forEach(function(x){o[x.type]=x.value});
    var d={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[o.weekday];
    return {d:d,m:(+o.hour)*60+(+o.minute)};
  }catch(e){var n=new Date();return {d:n.getDay(),m:n.getHours()*60+n.getMinutes()}}
}
function refreshStatus(){
  var t=wibNow(),open=t.d>=1&&t.d<=6&&t.m>=540&&t.m<1020,txt;
  if(open)txt='Buka sekarang · tutup 17.00 WIB';
  else if(t.d===0)txt='Tutup hari ini (Minggu) · buka Senin 09.00 WIB';
  else if(t.d>=1&&t.d<=6&&t.m<540)txt='Tutup · buka hari ini 09.00 WIB';
  else txt='Tutup · buka '+(t.d===6?'Senin':'besok')+' 09.00 WIB';
  $$('.status').forEach(function(el){el.classList.toggle('open',open);el.classList.toggle('closed',!open);var s=$('b',el);if(s)s.textContent=txt});
  $$('.hrs tr').forEach(function(tr){tr.classList.toggle('today',+tr.getAttribute('data-d')===t.d)});
}
window.refreshStatus=refreshStatus;

/* ---- lightbox ---- */
var dlg,lbItems=[],lbI=0;
function lbBuild(){
  if(dlg)return;
  dlg=document.createElement('dialog');dlg.className='lb';dlg.setAttribute('aria-label','Pratinjau foto');
  dlg.innerHTML='<div class="in"><img alt=""><div class="bar"><button type="button" data-lbx="prev" aria-label="Foto sebelumnya">‹</button><span></span><button type="button" data-lbx="next" aria-label="Foto berikutnya">›</button><button type="button" data-lbx="close" aria-label="Tutup">✕</button></div></div>';
  document.body.appendChild(dlg);
  dlg.addEventListener('click',function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-lbx');if(a==='close'||e.target===dlg||e.target.className==='in')dlg.close();else if(a==='prev')lbShow(lbI-1);else if(a==='next')lbShow(lbI+1)});
  dlg.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')lbShow(lbI-1);if(e.key==='ArrowRight')lbShow(lbI+1)});
}
function lbShow(i){
  if(!lbItems.length)return;lbI=(i+lbItems.length)%lbItems.length;
  var b=lbItems[lbI],im=$('img',dlg);im.src=b.getAttribute('data-lb');im.alt=b.getAttribute('data-alt')||'';
  $('span',dlg).textContent=(b.getAttribute('data-alt')||'')+'  ('+(lbI+1)+'/'+lbItems.length+')';
}
function lbOpen(btn){
  lbBuild();var g=btn.closest('[data-lbg]')||document;
  lbItems=$$('[data-lb]',g).filter(function(x){return !x.hidden&&!x.closest('[hidden]')});
  lbI=Math.max(0,lbItems.indexOf(btn));
  if(!dlg.open){if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
  lbShow(lbI);
}

/* ---- filter, pencarian ---- */
function chipFilter(chip){
  var box=chip.closest('[data-filter]');if(!box)return;
  var tgt=$(box.getAttribute('data-filter')),f=chip.getAttribute('data-f');
  $$('.chip',box).forEach(function(c){c.classList.toggle('on',c===chip);c.setAttribute('aria-pressed',c===chip)});
  $$('[data-c]',tgt).forEach(function(it){it.hidden=!(f==='*'||it.getAttribute('data-c')===f)});
}
function norm(s){return (s||'').toLowerCase()}
function pSearch(inp){
  var tgt=$(inp.getAttribute('data-psearch'));if(!tgt)return;
  var q=norm(inp.value).trim(),shown=0;
  $$('.pr',tgt).forEach(function(p){var ok=!q||norm(p.getAttribute('data-t')).indexOf(q)>-1;p.hidden=!ok;if(ok)shown++});
  $$('.cat-h',tgt).forEach(function(h){
    var n=h.nextElementSibling,any=false;
    if(n)$$('.pr',n).forEach(function(p){if(!p.hidden)any=true});
    h.hidden=!any;if(n)n.hidden=!any;
  });
  var e=$('.empty',tgt.parentNode);if(e)e.style.display=shown?'none':'block';
}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function rp(n){return 'Rp '+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function globalSearch(inp){
  var out=$('#pres'),src=$('#pdata');if(!out||!src)return;
  var data;try{data=JSON.parse(src.textContent)}catch(e){return}
  var q=norm(inp.value).trim();
  if(q.length<2){out.innerHTML='';return}
  var r=data.filter(function(p){return norm(p.code+' '+p.name+' '+p.cat+' '+p.spec).indexOf(q)>-1}).slice(0,60);
  if(!r.length){out.innerHTML='<p class="mut">Belum ada produk yang cocok di daftar ini. Tanyakan langsung lewat WhatsApp — daftar produk kami lebih luas dari yang tampil di sini.</p>';return}
  out.innerHTML='<div class="pl">'+r.map(function(p){
    return '<article class="pr"><span class="cd">'+esc(p.code||p.group)+'</span><h3>'+esc(p.name)+'</h3><p class="sp2">'+esc(p.group+' · '+p.cat)+'</p><div class="pc">'+(p.now?'<span class="now">'+rp(p.now)+'</span>':'')+'</div><a class="btn sm ghost" href="'+esc(p.page)+'">Lihat kategori</a></article>'}).join('')+'</div>';
}

function tSearch(inp){
  var q=norm(inp.value).trim(),n=0;
  $$('#tlist .rc').forEach(function(c){var ok=!q||norm(c.textContent).indexOf(q)>-1;c.hidden=!ok;if(ok)n++});
  var e=$('#tempty');if(e)e.style.display=n?'none':'block';
}
/* ---- video facade ---- */
function ytLoad(btn){
  var box=btn.closest('.yt'),id=box.getAttribute('data-yt');
  box.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1" title="Video profil Sportofit" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
}

/* ---- form -> WhatsApp ---- */
function waSubmit(f){
  var n=f.getAttribute('data-wa'),lines=[f.getAttribute('data-intro')||'Halo Sportofit,'];
  $$('[name]',f).forEach(function(el){var v=(el.value||'').trim();if(v)lines.push((el.getAttribute('data-l')||el.name)+': '+v)});
  var url='https://wa.me/'+n+'?text='+encodeURIComponent(lines.join('\n'));
  window.open(url,'_blank','noopener');
}

document.addEventListener('click',function(e){
  var t=e.target;
  var b=t.closest&&t.closest('[data-lb]');if(b){e.preventDefault();lbOpen(b);return}
  var c=t.closest&&t.closest('.chip[data-f]');if(c){chipFilter(c);return}
  var y=t.closest&&t.closest('.yt button');if(y){ytLoad(y);return}
  var bg=t.closest&&t.closest('.burger');if(bg){var nv=$('#nav');var o=nv.classList.toggle('open');bg.setAttribute('aria-expanded',o);return}
  var na=t.closest&&t.closest('#nav a');if(na){$('#nav').classList.remove('open');var bb=$('.burger');if(bb)bb.setAttribute('aria-expanded','false')}
});
document.addEventListener('input',function(e){
  var t=e.target;
  if(t.matches&&t.matches('[data-psearch]'))pSearch(t);
  if(t.matches&&t.matches('[data-gsearch]'))globalSearch(t);
  if(t.matches&&t.matches('[data-tsearch]'))tSearch(t);
});
document.addEventListener('submit',function(e){var f=e.target;if(f.matches&&f.matches('form[data-wa]')){e.preventDefault();waSubmit(f)}});

function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
ready(function(){refreshStatus();setInterval(refreshStatus,60000)});
})();
