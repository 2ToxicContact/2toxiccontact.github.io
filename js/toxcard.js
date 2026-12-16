(function(){const o=document.getElementById("tox"),e=a=>String(a??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),c=a=>new Date(a).toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"}),d=5,x={alta:"Alta de la ToxCard",mes:"30 días sin sanciones",sancion:"Sanción del staff",anulacion:"Sanción anulada por el staff",oportunidad:"Otra oportunidad del staff"};let r=[],l="todas",_="",p=new Set;const f=(a,t="")=>`<span class="pips ${t}" role="img" aria-label="${a} de ${d} puntos">${Array.from({length:d},(s,n)=>`<i class="${n<a?"on":""}"></i>`).join("")}</span>`,S=a=>a.incompatible?"Incompatible":a.puntos>=d?"Al máximo":a.puntos<=1?"En riesgo":"En regla",y=a=>{let t=2166136261;for(const s of String(a.id||""))t=Math.imul(t^s.charCodeAt(0),16777619)>>>0;return t.toString(16).toUpperCase().padStart(8,"0").replace(/(.{4})/,"$1·")},m=a=>a.movs.filter(t=>t.tipo==="sancion");function g(a){const t=a.movs;return t.length?`<ol class="tlog">${t.map(s=>{const n=s.delta>0?`+${s.delta}`:s.delta<0?String(s.delta).replace("-","−"):"±0";return`<li class="tlog__i tlog__i--${s.tipo}${s.anulada?" is-anulada":""}">
        <span class="tlog__d ${s.delta>0?"mas":s.delta<0?"menos":""}">${n}</span>
        <div><p class="tlog__t">${e(x[s.tipo]||s.tipo)}${s.anulada?" <em>· anulada</em>":""}</p>
          ${s.razon?`<p class="tlog__r">${e(s.razon)}</p>`:""}</div>
        <time datetime="${e(s.creado)}">${c(s.creado)}</time></li>`}).join("")}</ol>`:'<p class="tox__nada">Sin movimientos.</p>'}function C(a){const t=a.personaje||a.usuario||"Sin nombre";return`<article class="carnet ${a.incompatible?"is-incompatible":""}" aria-label="Su ToxCard">
      <div class="carnet__cara">
        <header class="carnet__top">
          <span class="carnet__marca"><img src="assets/emblem.webp" alt="" width="30" height="25"><span>TOX<b>CARD</b></span></span>
          <span class="carnet__rp">2Toxic RP</span>
        </header>
        <div class="carnet__cuerpo">
          <div>
            <p class="carnet__lbl">Titular</p>
            <p class="carnet__nombre">${e(t)}</p>
            <p class="carnet__sub">${a.usuario?`@${e(a.usuario)}`:""}${a.casa?` · ${e(a.casa)}`:""}</p>
          </div>
          <div class="carnet__puntos">
            <span class="carnet__num">${a.puntos}<small>/${d}</small></span>
            <span class="carnet__lbl">puntos</span>
          </div>
        </div>
        ${f(a.puntos,"pips--xl")}
        <footer class="carnet__pie">
          <span><b>Estado</b>${e(S(a))}</span>
          <span><b>Desde</b>${c(a.desde)}</span>
          <span><b>${a.proximo?"Próximo punto":"Nº"}</b>${a.proximo?c(a.proximo):e(y(a))}</span>
        </footer>
      </div>
    </article>
    <section class="tox__mio">
      <h2 class="tox__h">Su historial</h2>
      ${a.proximo?`<p class="tox__nota">Si no recibe ninguna sanción, el <b>${c(a.proximo)}</b> se le sumará un punto.</p>`:a.incompatible?"":'<p class="tox__nota">Tiene todos los puntos. Siga así.</p>'}
      ${g(a)}
    </section>`}function T(a){const t=m(a).filter(n=>!n.anulada).length,s=p.has(a.id);return`<li class="fila ${a.incompatible?"is-incompatible":""} ${a.mia?"is-mia":""}">
      <button class="fila__b" data-abrir="${e(a.id)}" aria-expanded="${s}">
        <span class="fila__q"><b>${e(a.personaje||a.usuario||"Sin nombre")}</b>${a.mia?"<em>Usted</em>":""}
          <small>${a.usuario?`@${e(a.usuario)}`:""}${a.casa?` · ${e(a.casa)}`:""}</small></span>
        ${f(a.puntos)}
        <span class="fila__e">${a.incompatible?"Incompatible":t?`${t} sanci${t===1?"ón":"ones"}`:"Sin sanciones"}</span>
        <span class="fila__flecha" aria-hidden="true"></span>
      </button>
      ${s?`<div class="fila__det">${g(a)}</div>`:""}
    </li>`}function b(){const a=_.trim().toLowerCase(),t=r.filter(n=>(l==="todas"||l==="sancionadas"&&m(n).some(i=>!i.anulada)||l==="incompatibles"&&n.incompatible)&&(!a||[n.personaje,n.usuario,n.casa].some(i=>String(i||"").toLowerCase().includes(a)))),s=o.querySelector("#lista");s.innerHTML=t.length?`<ul class="filas">${t.map(T).join("")}</ul>`:'<p class="tox__nada">No hay ninguna ToxCard con ese nombre.</p>',o.querySelector("#cuenta").textContent=`${t.length} de ${r.length}`,s.querySelectorAll("[data-abrir]").forEach(n=>n.addEventListener("click",()=>{const i=n.dataset.abrir;p.has(i)?p.delete(i):p.add(i),b();const v=s.querySelector(`[data-abrir="${CSS.escape(i)}"]`);v&&v.focus()}))}function h(){const a=r.find(s=>s.mia),t={todas:r.length,sancionadas:r.filter(s=>m(s).some(n=>!n.anulada)).length,incompatibles:r.filter(s=>s.incompatible).length};o.innerHTML=`${Datos.conectado?"":'<p class="admin__demo">Modo demostración: datos de ejemplo guardados solo en este navegador.</p>'}
      ${a?`<section class="tox__suya">${C(a)}</section>`:""}
      <section class="tox__todas">
        <div class="tox__barra">
          <h2 class="tox__h">Todas las ToxCard <small id="cuenta"></small></h2>
          <input type="search" id="busca" class="tox__busca" placeholder="Buscar por personaje, usuario o casa" aria-label="Buscar ToxCard" value="${e(_)}">
        </div>
        <div class="tox__filtros" role="group" aria-label="Filtrar">${[["todas","Todas"],["sancionadas","Con sanciones"],["incompatibles","Incompatibles"]].map(([s,n])=>`<button class="chip" data-filtro="${s}" aria-pressed="${l===s}">${n} <span>${t[s]}</span></button>`).join("")}</div>
        <div id="lista"></div>
      </section>`,o.querySelector("#busca").addEventListener("input",s=>{_=s.target.value,b()}),o.querySelectorAll("[data-filtro]").forEach(s=>s.addEventListener("click",()=>{l=s.dataset.filtro,h()})),b()}function $(a){o.innerHTML=`<div class="admin__gate tox__gate">${a}</div>`}async function u(){$("<p>Cargando…</p>");let a;try{a=await Datos.sesion()}catch{a=null}if(!a){$(`<p>Entre con su Discord para ver las ToxCard.</p><button class="btn" id="entrar">Entrar con Discord</button>
        ${Datos.conectado?"":'<p class="admin__demo">Modo demostración: entrará con una cuenta de prueba.</p>'}`),o.querySelector("#entrar").addEventListener("click",async()=>{await Datos.entrar()&&u()});return}try{r=await Datos.toxcard.lista()}catch(t){const s=/personaje aprobado/i.test(t.message||"");$(s?'<p>Las ToxCard las ven los jugadores con un personaje aprobado.</p><a class="btn" href="admision.html">Ir a la whitelist</a>':`<p>No se han podido cargar las ToxCard: ${e(t.message||t)}</p><button class="btn btn--line" id="otra">Volver a intentarlo</button>`);const n=o.querySelector("#otra");n&&n.addEventListener("click",u);return}h()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",u):u()})();
