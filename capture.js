/* Clinician-guided measurements. Media stays in this temporary editor. */
(function(root){
'use strict';
function angle(pts,mode='inside'){
 if(pts.length!==3)return null;
 const [a,b,c]=pts, u=a.x-b.x,v=a.y-b.y,x=c.x-b.x,y=c.y-b.y;
 if(![u,v,x,y].every(Number.isFinite)||!Math.hypot(u,v)||!Math.hypot(x,y))return null;
 const raw=Math.atan2(Math.abs(u*y-v*x),u*x+v*y)*180/Math.PI;
 return mode==='straight'?180-raw:raw;
}
if(typeof module!=='undefined'){module.exports={angle};return}
const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
const camera=icon('M3 7h4l2-3h6l2 3h4v13H3zM8 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0');
const movie=icon('M3 6h12v12H3zM15 10l6-4v12l-6-4');
const file=icon('M3 16v4h18v-4M12 15V3M6 9l6-6 6 6');
const labels=['Fixed arm','Joint centre','Moving arm'];
function mount(host,save){
 host.innerHTML=`<div class="cpIntro"><div><small>2D ANGLE ESTIMATE</small><h3>Photo & motion</h3></div><span>On device</span></div>
 <p class="mini">Get consent first. Keep the camera still, square to the movement plane. Include both segments and the joint. Avoid camera tilt or rotation out of plane.</p>
 <div class="cpSources">
 <button type="button" data-pick="still">${camera}Take photo</button><button type="button" data-pick="clip">${movie}Record video</button><button type="button" data-pick="local">${file}Open file</button></div>
 <input hidden id="still" type="file" accept="image/*" capture="environment"><input hidden id="clip" type="file" accept="video/*" capture="environment"><input hidden id="local" type="file" accept="image/*,video/*">
 <p id="cpMsg" role="status" class="mini">Camera buttons use your device’s capture or file picker. Media stays local. Your camera may keep a copy.</p>
 <div class="cpGrid"><div class="cpView"><div class="cpScreen">
 <canvas aria-label="Choose three landmarks on the image. Drag a point to adjust it." id="cpCanvas"></canvas>
 <canvas hidden id="cpLoupe" width="140" height="140"></canvas>
 </div>
 <div class="cpTimeline" hidden><div><button type="button" data-seek="-0.1" aria-label="Back 0.1 seconds">−0.1 s</button><output id="cpTime"></output><button type="button" data-seek="0.1" aria-label="Forward 0.1 seconds">+0.1 s</button></div>
 <input type="range" aria-label="Video time" id="cpSeek" min="0" value="0" step=".01"></div>
 <div class="cpActions"><button type="button" id="cpUndo">Undo point</button><button type="button" id="cpReset">Reset points</button><button type="button" id="cpClose">Clear media</button></div></div>
 <div class="cpRead"><small id="cpType">PRACTICE · UNSAVED</small><strong id="cpValue" aria-live="polite"></strong>
 <select class="field" aria-label="Angle convention" id="cpMode"><option value="inside">Inside angle</option><option value="straight">Straight limb = 0°</option></select>
 <div class="cpSteps">${labels.map((s,i)=>`<span><b>${i+1}</b> ${s}</span>`).join('')}</div>
 <p class="mini" id="cpTip"></p>
 <button type="button" class="btn" id="cpRef">Mark start angle</button>
 <p class="mini" id="cpDelta"></p>
 <button type="button" class="btn go" id="cpSave">Add estimate to assessment</button>
 </div></div>
 <p class="mini">These are projected angles between your marked lines. Straight limb mode subtracts the inside angle from 180°. Change is the absolute difference between two readings, without direction. Verify with a goniometer before making clinical decisions. Switching movement, side or tool discards unsaved media.</p>`;
 const $=s=>host.querySelector(s),canvas=$('#cpCanvas'),ctx=canvas.getContext('2d'),lens=$('#cpLoupe'),mode=$('#cpMode'),msg=$('#cpMsg'),seek=$('#cpSeek');
 let pts=[],src=null,url='',video=false,ref=null,drag=-1,ready=true,sourceType='practice',pointer=null;
 const initial=()=>[{x:180,y:92},{x:310,y:281},{x:543,y:242}];
 pts=initial();
 function reset(){
   if(video&&src){src.onloadeddata=src.onseeked=src.onerror=null;src.pause();src.removeAttribute('src');src.load()}
   if(url)URL.revokeObjectURL(url);
   src=null;url='';ref=null;video=false;pts=[];drag=-1;pointer=null;ready=false;lens.hidden=true;
   $('.cpTimeline').hidden=true;host.querySelectorAll('input[type=file]').forEach(i=>i.value='');
   ctx.clearRect(0,0,canvas.width,canvas.height);
 }
 function draw(){
   const w=canvas.width,h=canvas.height,k=w/Math.max(250,canvas.clientWidth),r=Math.min(k*11,w*.04,h*.06);
   if(!ready)return;
   ctx.clearRect(0,0,w,h);
   if(src)ctx.drawImage(src,0,0,w,h);
   else{
    ctx.fillStyle='#081e37';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#173852';ctx.lineWidth=1;
    for(let i=0;i<w;i+=32){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,h);ctx.stroke()}
    for(let j=0;j<h;j+=32){ctx.beginPath();ctx.moveTo(0,j);ctx.lineTo(w,j);ctx.stroke()}
    ctx.strokeStyle='#214865';ctx.lineCap='round';ctx.lineWidth=68;ctx.beginPath();initial().forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke();
    ctx.fillStyle='#9abbd4';ctx.font='bold 18px system-ui';ctx.fillText('PRACTICE',24,38);
   }
   const val=angle(pts,mode.value);
   ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();pts.forEach(p=>ctx.lineTo(p.x,p.y));
   ctx.strokeStyle='#04172ec9';ctx.lineWidth=5*k;ctx.stroke();ctx.strokeStyle='#66ffe2';ctx.lineWidth=2.5*k;ctx.stroke();
   if(val!==null){
     const [a,b,c]=pts;
     const ang=p=>Math.atan2(p.y-b.y,p.x-b.x);
     const theta=ang(a),diff=Math.atan2(Math.sin(ang(c)-theta),Math.cos(ang(c)-theta));
     const rad=Math.min(4*r,...[a,c].map(p=>Math.hypot(p.x-b.x,p.y-b.y)*.65));
     ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.arc(b.x,b.y,rad,theta,theta+diff,diff<0);ctx.closePath();
     ctx.fillStyle='#28eaca44';ctx.fill();ctx.strokeStyle='#9affec';ctx.lineWidth=k*1.5;ctx.stroke();
   }
   pts.forEach((p,i)=>{
     ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=i===1?'#ffcb65':'#65fbe6';ctx.fill();ctx.strokeStyle='#062440';ctx.lineWidth=1.5*k;ctx.stroke();
     ctx.fillStyle='#052446';ctx.font='bold '+r*1.18+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),p.x,p.y);
   });
   ctx.textAlign='start';ctx.textBaseline='alphabetic';
   $('#cpType').textContent=src?sourceType.toUpperCase()+' · 2D ESTIMATE':'PRACTICE · UNSAVED';
   $('#cpValue').textContent=val==null?'—':Math.round(val)+'°';
   $('#cpTip').textContent=pts.length<3?'Tap '+(pts.length+1)+' · '+labels[pts.length]:val==null?'Separate the points.':'Drag a marker to refine its position.';
   host.querySelectorAll('.cpSteps span').forEach((s,i)=>s.classList.toggle('done',i<pts.length));
   $('#cpUndo').disabled=!pts.length;$('#cpSave').disabled=!src||val==null;
   $('#cpRef').disabled=!src||!video||val==null;
   $('#cpRef').hidden=!video;
   $('#cpClose').disabled=!src;
   $('#cpRef').textContent=ref?'Clear start angle':'Mark start angle';
   $('#cpDelta').textContent=ref?'Start '+Math.round(ref.value)+'° at '+ref.time.toFixed(2)+' s'+(val!=null?' · Change '+Math.round(Math.abs(val-ref.value))+'°':''):video?'Mark a start angle, then scrub to a second position and mark the three points again.':'';
   if(video)$('#cpTime').textContent=src.currentTime.toFixed(2)+' / '+src.duration.toFixed(2)+' s';
 }
 function practice(){reset();canvas.width=720;canvas.height=440;pts=initial();ready=true;draw()}
 function move(e){
   const b=canvas.getBoundingClientRect();
   return {x:canvas.width*Math.min(1,Math.max(0,(e.clientX-b.left)/b.width)),y:canvas.height*Math.min(1,Math.max(0,(e.clientY-b.top)/b.height))};
 }
 function update(e){
   if(pointer!==e.pointerId||drag<0||!ready)return;
   const p=pts[drag]=move(e);draw();
   if(!src)return;
   const l=lens.getContext('2d'),z=canvas.clientWidth/canvas.width*2.6;
   lens.hidden=false;lens.style.left=p.x>canvas.width/2?'8px':'auto';lens.style.right=p.x>canvas.width/2?'auto':'8px';
   l.fillStyle='#071729';l.fillRect(0,0,140,140);l.drawImage(src,70-p.x*z,70-p.y*z,canvas.width*z,canvas.height*z);
   l.fillStyle='#65ffe5';l.fillRect(69,38,2,64);l.fillRect(38,69,64,2);
 }
 canvas.onpointerdown=e=>{
   if(!ready||e.button!==0||pointer!==null)return;
   const p=move(e);let dist=18*canvas.width/canvas.clientWidth;
   drag=-1;pts.forEach((q,i)=>{const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<dist){dist=d;drag=i}});
   if(drag<0&&pts.length<3){drag=pts.length;pts.push(p)}
   if(drag<0)return;
   pointer=e.pointerId;canvas.setPointerCapture(pointer);update(e);
 };
 canvas.onpointermove=update;
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(e.pointerId===pointer){pointer=null;drag=-1;lens.hidden=true}};
 function open(f){
   if(!f)return;
   reset();msg.textContent='Opening on this device…';url=URL.createObjectURL(f);
   video=f.type.startsWith('video/')||/\.(mp4|webm|mov|m4v)$/i.test(f.name);
   sourceType=video?'video':'photo';
   const media=src=video?document.createElement('video'):new Image();
   function fail(){if(src!==media)return;practice();msg.textContent='Could not read the file. Try JPEG, PNG or a short MP4 video.'}
   media.onerror=fail;
   function loaded(){
     if(src!==media)return;
     const w=video?media.videoWidth:media.naturalWidth,h=video?media.videoHeight:media.naturalHeight;
     if(!w||!h||(video&&(!Number.isFinite(media.duration)||!media.duration)))return fail();
     const scale=Math.min(1,1800/Math.max(w,h));canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
     if(video){$('.cpTimeline').hidden=false;seek.max=media.duration;seek.value=0}
     msg.textContent='Only the readings are added to your assessment. The app does not save the media.';
     ready=true;draw();
   }
   if(video){
     media.muted=true;media.playsInline=true;media.preload='auto';media.onloadeddata=loaded;
     media.onseeked=()=>{if(src===media&&!media.seeking){ready=true;draw()}};
   }else media.onload=loaded;
   media.src=url;
 }
 function jump(t){
   if(!video||!src||!Number.isFinite(src.duration))return;
   t=Math.max(0,Math.min(t,Math.max(0,src.duration-.001)));
   if(Math.abs(t-src.currentTime)<.0001)return;
   ready=false;pts=[];drag=-1;pointer=null;lens.hidden=true;
   $('#cpSave').disabled=$('#cpRef').disabled=true;$('#cpValue').textContent='—';
   seek.value=t;src.currentTime=t;
 }
 seek.oninput=()=>jump(seek.valueAsNumber);
 host.querySelectorAll('[data-seek]').forEach(b=>b.onclick=()=>jump(src.currentTime+Number(b.dataset.seek)));
 host.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>$('#'+b.dataset.pick).click());
 host.querySelectorAll('input[type=file]').forEach(i=>i.onchange=()=>open(i.files[0]));
 mode.onchange=()=>{ref=null;draw()};
 $('#cpUndo').onclick=()=>{pts.pop();draw()};
 $('#cpReset').onclick=()=>{pts=[];draw()};
 $('#cpClose').onclick=()=>{practice();msg.textContent='Media cleared. Try dragging the practice markers.'};
 $('#cpRef').onclick=()=>{if(ready&&video){ref=ref?null:{value:angle(pts,mode.value),time:src.currentTime};draw()}};
 $('#cpSave').onclick=()=>{
   const v=angle(pts,mode.value);
   if(!src||!ready||v==null)return;
   if(ref&&src.currentTime<=ref.time){msg.textContent='Select a later position than the start angle, or clear the start angle.';return}
   save({source:sourceType,mode:mode.value,deg:Math.round(v),...(video?{time:+src.currentTime.toFixed(2)}:{}),...(ref?{start:Math.round(ref.value),startTime:+ref.time.toFixed(2),delta:Math.round(Math.abs(v-ref.value))}:{})});
 };
 practice();
 return reset;
}
root.MotionCapture={mount};
})(typeof window==='undefined'?globalThis:window);
