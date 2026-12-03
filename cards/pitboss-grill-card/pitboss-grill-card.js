(()=>{var ft={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"},d=i=>String(i).replace(/[&<>"]/g,t=>ft[t]),x=i=>{let t=parseFloat(i);return Number.isFinite(t)?t:null},_=(i,t,e)=>Math.min(e,Math.max(t,i)),R=i=>new Date(i).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}),P=i=>i<90?`${i}s ago`:`${Math.round(i/60)}m ago`,f=i=>i==null?"--":`${Math.round(i)}\xB0`;var D=600,v=200,G=10,gt=34,xt=6e4,H={grill:"#FF8A5B",probe:"#FFD666",target:"#9aa0a6"},bt=i=>i.reduce(([t,e],s)=>[Math.min(t,s),Math.max(e,s)],[1/0,-1/0]);function yt(i,t,e){let s=new Map;for(let[n,a]of i){let l=Math.floor((n-t)/e),o=s.get(l)??{t:0,v:0,n:0};o.t+=n,o.v+=a,o.n+=1,s.set(l,o)}let r=[...s.keys()].sort((n,a)=>n-a).map(n=>{let{t:a,v:l,n:o}=s.get(n);return[a/o,l/o]});return i.length>0&&r.push(i[i.length-1]),r}function _t(i){let t=s=>Math.min(v,Math.max(0,s)),e=`M${i[0][0].toFixed(1)} ${i[0][1].toFixed(1)}`;for(let s=0;s<i.length-1;s++){let r=i[s-1]??i[s],n=i[s],a=i[s+1],l=i[s+2]??a,o=n[0]+(a[0]-r[0])/6,c=t(n[1]+(a[1]-r[1])/6),m=a[0]-(l[0]-n[0])/6,h=t(a[1]-(l[1]-n[1])/6);e+=`C${o.toFixed(1)} ${c.toFixed(1)} ${m.toFixed(1)} ${h.toFixed(1)} ${a[0].toFixed(1)} ${a[1].toFixed(1)}`}return e}function vt(i){return i.map(([t,e],s)=>s===0?`M${t.toFixed(1)} ${e.toFixed(1)}`:`L${t.toFixed(1)} ${i[s-1][1].toFixed(1)}L${t.toFixed(1)} ${e.toFixed(1)}`).join("")}var N=(i,t)=>`fill="none" stroke="${i}" stroke-width="${t}" stroke-linejoin="round" vector-effect="non-scaling-stroke"`;function j(i){let t=[...i.temp,...i.probe].map(([,p])=>p);if(t.length<2)return null;let e=i.target.map(([,p])=>p),[s,r]=bt([...t,...e]),n=Math.floor((s-G)/10)*10,a=Math.ceil((r+G)/10)*10,l=i.end-i.start,o=p=>(p-i.start)/l*D,c=p=>v-(p-n)/(a-n)*v,m=Math.max(xt,l/gt),h=(p,g)=>{let y=yt(p,i.start,m).map(([A,I])=>[o(A),c(I)]);return y.length<2?"":`<path d="${_t(y)}" ${N(g,3)} stroke-linecap="round"/>`},u=(p,g)=>{if(p.length<2)return"";let y=p.map(([A,I])=>[o(A),c(I)]);return`<path d="${vt(y)}" ${N(g,2)} stroke-dasharray="6 5"/>`},$=[0,.5,1].map(p=>{let g=(p*v).toFixed(0);return`<line x1="0" x2="${D}" y1="${g}" y2="${g}" stroke="#F4E7C5" stroke-opacity=".12" vector-effect="non-scaling-stroke"/>`}).join(""),F=`<svg viewBox="0 0 ${D} ${v}" preserveAspectRatio="none">${$}${u(i.target,H.target)}${h(i.probe,H.probe)}${h(i.temp,H.grill)}</svg>`,mt=[[0,a],[50,Math.round((a+n)/2)],[100,n]].map(([p,g])=>`<span class="yl" style="top:calc(${p}% - ${p===100?12:p===0?0:6}px)">${g}\xB0</span>`).join(""),ut=`<span>${R(i.start)}</span><span>${R((i.start+i.end)/2)}</span><span>now</span>`;return{plot:F,axisY:mt,axisX:ut}}var wt={title:"Pit Boss",path:"/pitboss-grill",grill:"climate.backyard_smokey_grill_temperature",probe_target:"number.backyard_smokey_probe_1_target",online:"binary_sensor.smokey_online",power:"switch.backyard_smokey_module_power",prime:"switch.backyard_smokey_prime",fast_updates:"button.backyard_smokey_request_fast_updates",weather:"weather.forecast_home",temp:"sensor.smokey_grill_temp_steady",probe:"sensor.smokey_probe_1_steady",target:"sensor.smokey_target_steady",auger:"binary_sensor.backyard_smokey_auger",fan:"binary_sensor.backyard_smokey_fan",igniter:"binary_sensor.backyard_smokey_igniter",errors:{"binary_sensor.backyard_smokey_no_pellets":"No pellets","binary_sensor.backyard_smokey_auger_error":"Auger","binary_sensor.backyard_smokey_fan_error":"Fan","binary_sensor.backyard_smokey_high_temperature_error":"High temp","binary_sensor.backyard_smokey_igniter_error":"Igniter","binary_sensor.backyard_smokey_probe_1_error":"Probe 1","binary_sensor.backyard_smokey_probe_2_error":"Probe 2","binary_sensor.backyard_smokey_startup_error":"Startup"},presets:[225,250,275,300,350,400],hours:6,grill_min:100,grill_max:500,probe_max:250},k=[{key:"auger",entity:"auger",label:"Auger",icon:"mdi:screw-lag"},{key:"fan",entity:"fan",label:"Fan",icon:"mdi:fan"},{key:"igniter",entity:"igniter",label:"Igniter",icon:"mdi:flash"}],Y=[1,3,6,12,24],U=i=>({...wt,...i});var X=100,q=72,w=135,L=270,$t=86,kt=90,Tt=93,T=(i,t)=>{let e=t*Math.PI/180;return[X+i*Math.cos(e),X+i*Math.sin(e)]},V=(i,t,e)=>_((i-t)/(e-t),0,1),K=(i,t,e)=>w+L*V(i,t,e);function W(i,t,e){let[s,r]=T(i,t),[n,a]=T(i,e),l=e-t>180?1:0;return`M${s.toFixed(2)} ${r.toFixed(2)} A${i} ${i} 0 ${l} 1 ${n.toFixed(2)} ${a.toFixed(2)}`}var St=({min:i,max:t,majorStep:e,minorStep:s})=>{let r="";for(let n=i;n<=t+.001;n+=s){let a=(n-i)/e,l=Math.abs(a-Math.round(a))<.001,o=K(n,i,t),[c,m]=T($t,o),[h,u]=T(l?Tt:kt,o);r+=`<line x1="${c.toFixed(1)}" y1="${m.toFixed(1)}" x2="${h.toFixed(1)}" y2="${u.toFixed(1)}" stroke="#F4E7C5" stroke-opacity="${l?.55:.25}" stroke-width="${l?1.6:1}"/>`}return r};function O({id:i,min:t,max:e,majorStep:s,minorStep:r,colors:[n,a]}){return`<svg viewBox="0 0 200 200">
    <defs>
      <linearGradient id="${i}grad" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stop-color="${n}"/><stop offset="1" stop-color="${a}"/>
      </linearGradient>
    </defs>
    <path d="${W(q,w,w+L)}" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="12" stroke-linecap="round"/>
    <path id="${i}arc" fill="none" stroke="url(#${i}grad)" stroke-width="12" stroke-linecap="round"/>
    ${St({min:t,max:e,majorStep:s,minorStep:r})}
    <g id="${i}mark" class="rot"><line x1="160" y1="100" x2="186" y2="100" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
    <text id="${i}v" x="100" y="108" class="dv" text-anchor="middle">--</text>
    <text id="${i}s" x="100" y="128" class="ds" text-anchor="middle"></text>
  </svg>`}function z(i,t,{value:e,setpoint:s,min:r,max:n}){let a=i.getElementById(`${t}arc`),l=i.getElementById(`${t}mark`);if(a){let o=e==null?0:V(e,r,n);a.setAttribute("d",o>.005?W(q,w,w+L*o):"")}if(l){let o=!!s;l.style.opacity=o?1:0,o&&(l.style.transform=`rotate(${K(s,r,n).toFixed(1)}deg)`)}}var Et=180*1e3,Ct=i=>i.state!=="unavailable"&&i.state!=="unknown",S=class{constructor(){this.hass=null,this.lastGood=new Map}update(t){this.hass=t}exists(t){return!!this.hass?.states[t]}get(t){let e=this.hass?.states[t];if(!e)return;if(Ct(e))return this.lastGood.set(t,{state:e,at:Date.now()}),e;let s=this.lastGood.get(t);return s&&Date.now()-s.at<Et?{...s.state,stale:!0}:e}isDown(t){let e=this.hass?.states[t];return!e||e.state==="unavailable"}isOn(t){return this.get(t)?.state==="on"}number(t){let e=this.get(t);return e?x(e.state):null}attributes(t){return this.get(t)?.attributes??{}}};function J(i,{onAction:t,onMoreInfo:e}){let s=null,r=!1,n=()=>clearTimeout(s);i.addEventListener("pointerdown",a=>{let l=a.target.closest("[data-entity]");r=!1,n(),l&&(s=setTimeout(()=>{r=!0,e(l.dataset.entity)},500))}),["pointerup","pointercancel","pointerleave","scroll"].forEach(a=>i.addEventListener(a,n,!0)),i.addEventListener("contextmenu",a=>{a.target.closest("[data-entity]")&&a.preventDefault()}),i.addEventListener("click",a=>{if(r){r=!1;return}let l=a.target.closest("[data-action]");if(l){t(l.dataset.action,l.dataset.value);return}let o=a.target.closest("[data-entity]");o&&e(o.dataset.entity)})}var Mt=[2e3,4500,8e3,13e3,2e4,3e4,45e3],Ft=7e3,E=class{constructor({reader:t,readActual:e,callService:s,refresh:r,rerender:n}){this.reader=t,this.readActual=e,this.callService=s,this.refresh=r,this.rerender=n,this.items=new Map,this.verifyTimers=[],this.expireTimer=null}shown(t,e){let s=this.items.get(t);return s?e===s.value||Date.now()-s.at>6e4?(this.discard(t),{value:e,pending:!1}):{value:s.value,pending:!0}:{value:e,pending:!1}}request(t,{value:e,entityId:s,service:r,delayMs:n}){this.discard(t);let a={value:e,at:Date.now(),entityId:s,service:r,tries:0,retry:null,debounce:null};this.items.set(t,a),a.debounce=setTimeout(()=>this.send(t),n),clearTimeout(this.expireTimer),this.expireTimer=setTimeout(this.rerender,60500),this.rerender()}afterChange(){this.verifyTimers.forEach(clearTimeout),this.verifyTimers=Mt.map(t=>setTimeout(()=>this.verify(),t)),this.refresh(!0)}send(t){let e=this.items.get(t);if(!e)return;if(clearTimeout(e.retry),this.reader.isDown(e.entityId)){e.retry=setTimeout(()=>this.send(t),3e3);return}e.tries+=1;let[s,r,n]=e.service;this.callService(s,r,n).then(()=>this.afterChange()).catch(()=>{e.tries<5?e.retry=setTimeout(()=>this.send(t),3e3):this.items.get(t)===e&&(this.discard(t),this.rerender())})}verify(){for(let[t,e]of this.items){let s=Date.now()-e.at>Ft,r=this.readActual(t)!==e.value;s&&r&&e.tries<5&&!this.reader.isDown(e.entityId)&&this.send(t)}this.items.size>0&&this.refresh(!1)}discard(t){let e=this.items.get(t);e&&(clearTimeout(e.retry),clearTimeout(e.debounce),this.items.delete(t))}dispose(){for(let t of[...this.items.keys()])this.discard(t);this.verifyTimers.forEach(clearTimeout),clearTimeout(this.expireTimer)}};function Q({online:i,errorLabels:t,powerOn:e,temp:s,target:r,reconnecting:n,syncing:a}){let l="Online",o="ok";return i?t.length>0?(l=t.length===1?`${t[0]} error`:`${t.length} errors`,o="bad"):e?s!=null&&r!=null&&(s<r-10?(l="Heating up",o="heat"):s>r+10?l="Cooling down":l="At temp"):(l="Module off",o=""):(l="Offline",o=""),n?{label:"Reconnecting\u2026",tone:""}:a?{label:"Syncing\u2026",tone:o}:{label:l,tone:o}}function Z(i,t,e){return i?t==="heating"?"Heating":t==="fan"?"Fan":t?t.charAt(0).toUpperCase()+t.slice(1):e??"--":"--"}var C=`
:host { display: block; }
ha-card { background: transparent; box-shadow: none; border: none; }

.wrap {
  container-type: inline-size;
  --ember: #FF6B3D; --flame: #FF8A5B; --mustard: #FFD666; --cream: #F4E7C5; --ok: #7CFFCB; --bad: #FF6B6B;
  color: var(--cream);
  padding: clamp(8px, 2.2vw, 36px) clamp(8px, 2.6vw, 48px) clamp(16px, 3vw, 48px);
  box-sizing: border-box;
}

/* Anything with data-entity opens its more-info dialog on tap or long press. */
[data-entity] { cursor: pointer; -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }

/* ---- Header ---- */
header { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 4px 10px; }
.title { display: flex; align-items: center; gap: 10px; font-size: 1.25rem; font-weight: 700; color: var(--primary-text-color); }
.title ha-icon { color: var(--flame); --mdc-icon-size: 28px; }

.pill {
  padding: 6px 14px; border-radius: 999px; background: #1c1410cc; border: 1px solid #ff8a5b55;
  color: var(--cream); font-weight: 600; font-size: .85rem; display: flex; align-items: center; gap: 8px;
}
.dot { width: 9px; height: 9px; border-radius: 50%; background: #8a8079; }
.pill.ok .dot { background: var(--ok); }
.pill.heat .dot { background: var(--flame); animation: pulse 1.4s infinite; }
.pill.bad { border-color: var(--bad); }
.pill.bad .dot { background: var(--bad); }

/* ---- Layout ---- */
.grid { display: grid; grid-template-columns: 1fr; gap: clamp(10px, 1.4vw, 20px); }
.side { display: contents; }

@container (min-width: 760px) {
  .grid { grid-template-columns: 1.7fr 1fr; }
  .full { grid-column: 1 / -1; }
}
@container (min-width: 900px) {
  .grid { grid-template-columns: 1.25fr 1fr; align-items: stretch; }
  .side { display: flex; flex-direction: column; gap: clamp(10px, 1.4vw, 20px); min-width: 0; }
  .full { grid-column: auto; }
  .side .chartpanel { flex: 1; }
  .side .chart { flex: 1; min-height: 180px; height: auto; }
  .dials { justify-content: center; }
  .dial { max-width: 320px; }
  .dv { font-size: 36px; }
  .stepper button { width: 52px; height: 52px; }
  .stepper .tv { font-size: 1.4rem; }
  .chip { padding: 8px 16px; }
  .btn { padding: 16px 8px; font-size: 1rem; }
}

/* ---- Panels ---- */
.panel {
  border-radius: 20px; padding: 14px; display: flex; flex-direction: column; gap: 12px; min-width: 0;
  border: 1px solid #ff8a5b3d; background: linear-gradient(160deg, #3b2418d9, #1c1410d9);
  box-shadow: 0 8px 24px #0004; backdrop-filter: blur(6px);
}
.panel h3 { margin: 0; font-size: .78rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--mustard); }

/* ---- Dials ---- */
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.col { display: flex; flex-direction: column; align-items: center; gap: 8px; min-width: 0; }
.col .cap { font-size: .72rem; letter-spacing: .14em; color: var(--mustard); font-weight: 600; display: flex; align-items: center; gap: 6px; }
.col .cap ha-icon { --mdc-icon-size: 16px; color: var(--flame); }
.dial { width: 100%; max-width: 230px; }
.dial svg { width: 100%; height: auto; display: block; }
.rot { transform-origin: 100px 100px; transition: transform .7s cubic-bezier(.3, 1.2, .5, 1); }
.dv { font-size: 34px; font-weight: 700; fill: var(--cream); font-family: inherit; }
.ds { font-size: 10px; letter-spacing: .1em; fill: #F4E7C5; fill-opacity: .65; font-family: inherit; }
.offline .dial { opacity: .45; }

/* ---- Steppers and presets ---- */
.stepper {
  width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 6px;
  background: #ffffff0d; border: 1px solid #ffffff1a; border-radius: 14px; padding: 4px;
}
.stepper button {
  width: 44px; height: 44px; flex: none; border-radius: 11px; border: none;
  background: linear-gradient(160deg, #ff7a4a, #d9482a); color: #fff; font-size: 1.5rem; line-height: 1;
  cursor: pointer; touch-action: manipulation;
}
.stepper button:active { filter: brightness(.85); }
.stepper .mid { text-align: center; min-width: 0; }
.stepper .lbl { font-size: .62rem; letter-spacing: .14em; opacity: .65; }
.stepper .tv { font-size: 1.2rem; font-weight: 700; }
.stepper .tv.pend { color: var(--flame); }

.presets { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; justify-content: center; }
.presets::-webkit-scrollbar { display: none; }
.chip {
  flex: none; padding: 7px 13px; border-radius: 999px; border: 1px solid #ffffff22; background: #ffffff0d;
  color: var(--cream); font-size: .85rem; font-weight: 600; cursor: pointer; touch-action: manipulation;
}
.chip.on { background: var(--flame); border-color: var(--flame); color: #1c1410; }

/* ---- Buttons ---- */
.btns { display: flex; gap: 8px; }
.btn {
  flex: 1; padding: 12px 8px; border-radius: 14px; border: 1px solid #ffffff22; background: #ffffff0d;
  color: var(--cream); font-weight: 600; font-size: .9rem; cursor: pointer; touch-action: manipulation;
  display: flex; align-items: center; justify-content: center; gap: 6px;
}
.btn.on ha-icon { color: var(--ok); }
.btn.arm { background: var(--bad); border-color: var(--bad); color: #1c1410; }

/* ---- Errors ---- */
.errs { display: flex; flex-wrap: wrap; gap: 6px; }
.errs:empty { display: none; }
.err { padding: 4px 10px; border-radius: 999px; background: #ff6b6b33; color: var(--bad); font-weight: 600; font-size: .78rem; }

/* ---- Hardware tiles: auger, fan, igniter ---- */
.acts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.act {
  display: flex; align-items: center; gap: 8px; min-width: 0; padding: 8px 10px; border-radius: 14px;
  border: 1px solid #ffffff1a; background: #ffffff0d; opacity: .55;
}
.act[hidden] { display: none; }
.act ha-icon { --mdc-icon-size: 22px; flex: none; }
.act .k { display: block; font-size: .62rem; letter-spacing: .14em; text-transform: uppercase; opacity: .7; }
.act .v { display: block; font-weight: 700; font-size: .9rem; }
.act.on { opacity: 1; border-color: #ff8a5b66; background: #ff8a5b1f; }
.act.on ha-icon { color: var(--flame); }
.act.fan.on ha-icon { animation: spin 1s linear infinite; }
.act.auger.on ha-icon { animation: pulse 1s infinite; }
.act.igniter.on ha-icon { color: var(--ember); animation: pulse .8s infinite; }

/* ---- Info row ---- */
.info { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: .8rem; }
.info span { display: flex; align-items: center; gap: 5px; }
.info ha-icon { --mdc-icon-size: 16px; color: var(--flame); }

/* ---- Cook history ---- */
.hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ranges { display: flex; gap: 4px; }
.ranges .chip { padding: 3px 9px; font-size: .72rem; }
.chartpanel { display: flex; flex-direction: column; }
.chart { position: relative; height: 140px; margin-left: 34px; }
.chart svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.yl { position: absolute; left: -34px; font-size: .68rem; opacity: .6; }
.xl { display: flex; justify-content: space-between; margin: 4px 0 0 34px; font-size: .68rem; opacity: .6; }
.empty { opacity: .6; text-align: center; padding: 48px 0; }
.legend { display: flex; flex-wrap: wrap; gap: 14px; font-size: .78rem; }
.legend span::before { content: ''; display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 5px; background: var(--c); }

@keyframes pulse { 50% { opacity: .3; } }
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .act ha-icon, .pill .dot { animation: none !important; }
  .rot { transition: none; }
}
`,tt=`
.wrap { padding: 0; }
.mini { padding: 12px; gap: 10px; }
.mini .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.mini .title { font-size: 1.05rem; color: var(--cream); }
.mini .title ha-icon { --mdc-icon-size: 22px; }
.mini .pill { padding: 4px 10px; font-size: .75rem; }
.mini .dial { max-width: 132px; }
.mini .dv { font-size: 32px; }
.mini .ds { font-size: 11px; }
.mini .col { gap: 6px; }
.mini .stepper button { width: 38px; height: 38px; font-size: 1.3rem; }
.mini .stepper .tv { font-size: 1.05rem; }
.mini .btn { padding: 9px 6px; font-size: .82rem; }
.mini .two { gap: 6px; }
.mini .acts { gap: 6px; }
.mini .act { padding: 6px 8px; gap: 6px; }
.mini .act .k { display: none; }
.mini .act .v { font-size: .8rem; }
`;var At=["#FFD666","#FF5A36"],It=["#FFE29A","#FFB020"],et=({entity:i,action:t,label:e,valueId:s,noun:r})=>`
  <div class="stepper">
    <button data-action="${t}-down" data-entity="${d(i)}" aria-label="Lower ${r}">&minus;</button>
    <div class="mid" data-entity="${d(i)}"><div class="lbl">${e}</div><div class="tv" id="${s}">--</div></div>
    <button data-action="${t}-up" data-entity="${d(i)}" aria-label="Raise ${r}">+</button>
  </div>`,it=({caption:i,icon:t,dialEntity:e,dial:s,stepperHtml:r})=>`
  <div class="col">
    ${i?`<div class="cap"><ha-icon icon="${t}"></ha-icon>${i}</div>`:""}
    <div class="dial" data-entity="${d(e)}">${s}</div>
    ${r}
  </div>`,st=(i,t)=>{let e=O({id:"g",min:i.grill_min,max:i.grill_max,majorStep:100,minorStep:t?50:25,colors:At}),s=O({id:"p",min:0,max:i.probe_max,majorStep:50,minorStep:t?25:10,colors:It});return`
    <div class="two">
      ${it({caption:t?"":"GRILL",icon:"mdi:fire",dialEntity:i.grill,dial:e,stepperHtml:et({entity:i.grill,action:"grill",label:"SET",valueId:"gt",noun:"target"})})}
      ${it({caption:t?"":"PROBE",icon:"mdi:thermometer-probe",dialEntity:i.probe,dial:s,stepperHtml:et({entity:i.probe_target,action:"probe",label:"DONE AT",valueId:"pt",noun:"probe target"})})}
    </div>`},rt=i=>`<div class="pill" id="status" data-entity="${d(i.online)}"><span class="dot"></span><span id="status-text"></span></div>`,nt=i=>`<div class="title"><ha-icon icon="mdi:grill"></ha-icon><span>${d(i.title)}</span></div>`,at=i=>`<button class="btn" id="btn-power" data-action="power" data-entity="${d(i.power)}"><ha-icon icon="mdi:power"></ha-icon><span>Power</span></button>`,Rt=i=>`<button class="btn" id="btn-prime" data-action="prime" data-entity="${d(i.prime)}"><ha-icon icon="mdi:download"></ha-icon><span>Prime</span></button>`,ot=i=>`
  <div class="acts">
    ${k.map(t=>`
      <div class="act ${t.key}" id="act-${t.key}" data-entity="${d(i[t.entity])}" hidden>
        <ha-icon icon="${t.icon}"></ha-icon>
        <div><span class="k">${t.label}</span><span class="v" id="act-${t.key}-state">--</span></div>
      </div>`).join("")}
  </div>`,lt=i=>`
  <ha-card><div class="wrap" id="wrap">
    <header>${nt(i)}${rt(i)}</header>
    <div class="grid">
      <section class="panel dials">
        ${st(i,!1)}
        <div class="presets">
          ${i.presets.map(t=>`<button class="chip" data-action="preset" data-value="${t}">${t}&deg;</button>`).join("")}
        </div>
      </section>
      <div class="side">
        <section class="panel">
          <div class="btns">${at(i)}${Rt(i)}</div>
          <div class="errs" id="errs"></div>
          ${ot(i)}
          <div class="info">
            <span data-entity="${d(i.grill)}"><ha-icon icon="mdi:fan"></ha-icon><b id="action">--</b></span>
            <span data-entity="${d(i.weather)}"><ha-icon icon="mdi:weather-partly-cloudy"></ha-icon><b id="weather">--</b></span>
            <span data-entity="${d(i.grill)}"><ha-icon icon="mdi:update"></ha-icon><b id="updated">--</b></span>
          </div>
        </section>
        <section class="panel full chartpanel">
          <div class="hd">
            <h3>Cook history</h3>
            <div class="ranges">
              ${Y.map(t=>`<button class="chip" data-action="range" data-value="${t}">${t}h</button>`).join("")}
            </div>
          </div>
          <div class="chart" id="chart"></div><div class="xl" id="chart-times"></div>
          <div class="legend">
            <span style="--c:#FF8A5B" data-entity="${d(i.temp)}">GRILL <b id="legend-grill"></b></span>
            <span style="--c:#FFD666" data-entity="${d(i.probe)}">PROBE <b id="legend-probe"></b></span>
            <span style="--c:#9aa0a6" data-entity="${d(i.target)}">TARGET</span>
          </div>
        </section>
      </div>
    </div>
  </div></ha-card>`,ct=i=>`
  <ha-card><div class="wrap" id="wrap"><div class="panel mini">
    <div class="top">${nt(i)}${rt(i)}</div>
    ${st(i,!0)}
    <div class="errs" id="errs"></div>
    ${ot(i)}
    <div class="btns">
      ${at(i)}
      <button class="btn" data-action="open"><ha-icon icon="mdi:open-in-new"></ha-icon><span>Full page</span></button>
    </div>
  </div></div></ha-card>`;var Dt=6e4,Ht=3e4,dt=3e3,pt=700,B={min:180,max:500,step:5},ht=5,b=class extends HTMLElement{setConfig(t){this.config=U(t),this.hours=this.config.hours,this.history=null,this.armed=null,this.pending?.dispose(),this.reader=new S,this.pending=new E({reader:this.reader,readActual:e=>this.readActual(e),callService:(e,s,r)=>this.hass.callService(e,s,r),refresh:e=>this.refreshGrill(e),rerender:()=>this.render()}),this.root||(this.root=this.attachShadow({mode:"open"}),J(this.root,{onAction:(e,s)=>this.onAction(e,s),onMoreInfo:e=>this.openMoreInfo(e)})),this.root.innerHTML=`<style>${this.styles()}</style>${this.template()}`,this.hass&&this.reader.update(this.hass)}get hass(){return this._hass}set hass(t){let e=!this._hass;this._hass=t,this.reader?.update(t),this.root&&(this.render(),e&&this.onFirstHass())}getCardSize(){return 6}getGridOptions(){return{columns:"full",rows:"auto"}}connectedCallback(){this.historyTimer=setInterval(()=>this.loadHistory(),Dt),this.pollTimer=setInterval(()=>{document.visibilityState==="visible"&&this.refreshGrill(!1)},Ht),this.hass&&this.onFirstHass()}disconnectedCallback(){clearInterval(this.historyTimer),clearInterval(this.pollTimer),clearTimeout(this.armTimer),this.pending?.dispose()}styles(){return C}template(){return lt(this.config)}$(t){return this.root.getElementById(t)}setText(t,e){let s=this.$(t);s&&(s.textContent=e)}setClass(t,e){let s=this.$(t);s&&(s.className=e)}toggleClass(t,e,s){this.$(t)?.classList.toggle(e,s)}openMoreInfo(t){this.dispatchEvent(new CustomEvent("hass-more-info",{bubbles:!0,composed:!0,detail:{entityId:t}}))}onFirstHass(){this.loadHistory(),this.refreshGrill(!0)}refreshGrill(t){let{config:e,reader:s}=this;if(!this.hass||s.isDown(e.grill))return;let r=[e.grill,e.probe_target].filter(a=>s.get(a));r.length>0&&this.hass.callService("homeassistant","update_entity",{entity_id:r}).catch(()=>{});let n=s.get(e.fast_updates);t&&n&&n.state!=="unavailable"&&this.hass.callService("button","press",{entity_id:e.fast_updates}).catch(()=>{})}readActual(t){let{config:e,reader:s}=this;return t==="grill"?x(s.attributes(e.grill).temperature):s.number(e.probe_target)}onAction(t,e){switch(t){case"grill-down":case"grill-up":case"preset":return this.changeGrillTarget(t,e);case"probe-down":case"probe-up":return this.changeProbeTarget(t);case"power":case"prime":return this.toggleSwitch(t);case"range":return this.setHistoryRange(Number(e));default:return}}changeGrillTarget(t,e){let{config:s,reader:r,pending:n}=this,a=r.attributes(s.grill),l=a.min_temp||B.min,o=a.max_temp||B.max,c=a.target_temp_step||B.step,m=n.shown("grill",this.readActual("grill")).value??l,h=t==="preset",u=h?Number(e):_(m+(t==="grill-up"?c:-c),l,o);n.request("grill",{value:u,entityId:s.grill,service:["climate","set_temperature",{entity_id:s.grill,temperature:u}],delayMs:h?0:pt})}changeProbeTarget(t){let{config:e,reader:s,pending:r}=this,n=s.attributes(e.probe_target),a=n.min??0,l=n.max??250,o=r.shown("probe",this.readActual("probe")).value??0,c=_(o+(t==="probe-up"?ht:-ht),a,l);r.request("probe",{value:c,entityId:e.probe_target,service:["number","set_value",{entity_id:e.probe_target,value:c}],delayMs:pt})}toggleSwitch(t){let e=this.config[t];if(this.armed?.which===t&&Date.now()<this.armed.until){if(this.armed=null,!this.reader.isDown(e)){let r=this.reader.get(e)?.state==="on"?"turn_off":"turn_on";this.hass.callService("switch",r,{entity_id:e}).then(()=>this.pending.afterChange()).catch(()=>{})}}else this.armed={which:t,until:Date.now()+dt},clearTimeout(this.armTimer),this.armTimer=setTimeout(()=>{this.armed=null,this.render()},dt+100);this.render()}setHistoryRange(t){this.hours=t,this.loadHistory(),this.render()}async loadHistory(){if(!this.hass)return;if(this.loadingHistory){this.historyOutdated=!0;return}this.loadingHistory=!0;let{config:t}=this;try{let e=new Date,s=new Date(e-this.hours*36e5),r=[t.temp,t.probe,t.target],n=await this.hass.callWS({type:"history/history_during_period",start_time:s.toISOString(),end_time:e.toISOString(),entity_ids:r,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),a=l=>(n?.[l]??[]).map(o=>[o.lu!=null?o.lu*1e3:Date.parse(o.last_updated||o.last_changed),x(o.s!=null?o.s:o.state)]).filter(([o,c])=>c!=null&&Number.isFinite(o));this.history={temp:a(t.temp),probe:a(t.probe),target:a(t.target),start:s.getTime(),end:e.getTime()},this.drawChart(),this.render()}catch{let e=this.$("chart");e&&(e.innerHTML='<div class="empty">History unavailable</div>')}finally{this.loadingHistory=!1,this.historyOutdated&&(this.historyOutdated=!1,this.loadHistory())}}drawChart(){let t=this.$("chart");if(!t||!this.history)return;let e=j(this.history);if(!e){t.innerHTML='<div class="empty">No data for this range</div>',this.$("chart-times").innerHTML="";return}t.innerHTML=e.plot+e.axisY,this.$("chart-times").innerHTML=e.axisX}render(){if(!this.hass||!this.root)return;let{config:t,reader:e,pending:s}=this,r=e.isOn(t.online),n=e.isOn(t.power),a=e.isOn(t.prime),l=e.get(t.grill),o=l?.attributes??{},c=e.number(t.temp),m=e.number(t.probe),h=s.shown("grill",e.number(t.target)??x(o.temperature)),u=s.shown("probe",e.number(t.probe_target)),$=Object.keys(t.errors).filter(F=>e.isOn(F));this.toggleClass("wrap","offline",!r),this.paintStatus({online:r,powerOn:n,temp:c,grillTarget:h,probeTarget:u,errorIds:$}),this.paintDials({temp:c,probeTemp:m,grillTarget:h,probeTarget:u}),this.paintControls({powerOn:n,primeOn:a,errorIds:$}),this.paintActivity(),this.paintInfo({online:r,grillState:l,grillAttrs:o}),this.paintHistoryControls({temp:c,probeTemp:m})}paintStatus({online:t,powerOn:e,temp:s,grillTarget:r,probeTarget:n,errorIds:a}){let{config:l,reader:o}=this,{label:c,tone:m}=Q({online:t,errorLabels:a.map(h=>l.errors[h]),powerOn:e,temp:s,target:r.value,reconnecting:t&&(o.isDown(l.grill)||o.isDown(l.power)),syncing:r.pending||n.pending});this.setClass("status",`pill ${m}`.trim()),this.setText("status-text",c)}paintDials({temp:t,probeTemp:e,grillTarget:s,probeTarget:r}){let{config:n}=this;z(this.root,"g",{value:t,setpoint:s.value,min:n.grill_min,max:n.grill_max}),this.setText("gv",f(t)),this.setText("gs",s.value==null?"":`SET ${f(s.value)}`),this.setText("gt",f(s.value)),this.toggleClass("gt","pend",s.pending),this.root.querySelectorAll("[data-action=preset]").forEach(a=>{a.classList.toggle("on",s.value===Number(a.dataset.value))}),z(this.root,"p",{value:e,setpoint:r.value,min:0,max:n.probe_max}),this.setText("pv",f(e)),this.setText("ps",r.value?`DONE AT ${f(r.value)}`:"NO TARGET"),this.setText("pt",f(r.value)),this.toggleClass("pt","pend",r.pending)}paintControls({powerOn:t,primeOn:e,errorIds:s}){let{config:r}=this,n=o=>this.armed?.which===o&&Date.now()<this.armed.until,a=(o,c)=>n(o)?" arm":c?" on":"";this.setClass("btn-power",`btn${a("power",t)}`),this.setButtonLabel("btn-power",n("power")?"Tap to confirm":t?"Turn off":"Turn on"),this.setClass("btn-prime",`btn${a("prime",e)}`),this.setButtonLabel("btn-prime",n("prime")?"Tap to confirm":e?"Stop priming":"Prime auger");let l=this.$("errs");l&&(l.innerHTML=s.map(o=>`<span class="err" data-entity="${d(o)}">${d(r.errors[o])}</span>`).join(""))}setButtonLabel(t,e){let s=this.$(t)?.lastElementChild;s&&(s.textContent=e)}paintActivity(){let{config:t,reader:e}=this;for(let s of k){let r=this.$(`act-${s.key}`);if(!r)continue;let n=e.get(t[s.entity]);if(r.hidden=!n,!n)continue;let a=n.state==="on",l=n.state==="on"||n.state==="off";r.classList.toggle("on",a),this.setText(`act-${s.key}-state`,a?"On":l?"Off":"--")}}paintInfo({online:t,grillState:e,grillAttrs:s}){let{config:r,reader:n}=this;this.setText("action",Z(t,s.hvac_action,e?.state));let a=n.get(r.weather);if(a){let{temperature:o,wind_speed:c,wind_speed_unit:m}=a.attributes,h=String(a.state).replace(/-/g," "),u=c!=null?` \xB7 ${Math.round(c)}${m??"mph"}`:"";this.setText("weather",`${Math.round(x(o)??0)}\xB0 ${h}${u}`)}else this.setText("weather","--");let l=e?.last_updated;this.setText("updated",l?P(Math.max(0,Math.round((Date.now()-Date.parse(l))/1e3))):"--")}paintHistoryControls({temp:t,probeTemp:e}){this.root.querySelectorAll("[data-action=range]").forEach(s=>{s.classList.toggle("on",Number(s.dataset.value)===this.hours)}),this.setText("legend-grill",t==null?"":f(t)),this.setText("legend-probe",e==null?"":f(e))}};var M=class extends b{getCardSize(){return 4}getGridOptions(){return{columns:12,rows:"auto"}}styles(){return C+tt}template(){return ct(this.config)}loadHistory(){}onAction(t,e){if(t==="open"){window.history.pushState(null,"",this.config.path),window.dispatchEvent(new CustomEvent("location-changed"));return}return super.onAction(t,e)}};customElements.get("pitboss-grill-card")||(customElements.define("pitboss-grill-card",b),customElements.define("pitboss-grill-mini-card",M),window.customCards=window.customCards||[],window.customCards.push({type:"pitboss-grill-card",name:"Pit Boss Grill",description:"Full-page pellet grill control"},{type:"pitboss-grill-mini-card",name:"Pit Boss Grill (mini)",description:"Compact pellet grill control"}));})();
