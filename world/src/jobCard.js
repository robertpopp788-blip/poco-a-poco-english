import { mood, saying, chats } from "./jobTalk.js";

const labels = {
  happy:["Happy","Feliz"], hungry:["Hungry","Con hambre"], tired:["Tired","Con sueño"],
  unpaid:["Unpaid","Sin pago"], collector:["Tax collector","Recaudador"], late:["Overdue","Vencido"], paid:["Paid","Pagado"]
};

export function jobCard({el,eco,api,esc,jobs}) {
  const dialog = document.createElement("dialog");
  const bubble = document.createElement("div");
  const {two,bilingual} = api, care = window.POCO_PETS;
  dialog.className = "work-card";
  dialog.setAttribute("aria-labelledby","crew-title");
  bubble.className = "work-voice";
  bubble.setAttribute("role","status");
  bubble.hidden = true;
  el.append(dialog,bubble);
  let active, pair, delay=0, exchange=0;
  const say = ([en,es]) => {
    bubble.innerHTML = esc(en)+(bilingual ? "<small lang=es>"+esc(es)+"</small>" : "");
    bubble.hidden=false;
  };
  const button = (id,en,es,extra="") => '<button type="button" data-work="'+id+'" '+extra+'>'+esc(two(en,es))+'</button>';
  const cancel = () => button("back","Cancel","Cancelar");

  function render() {
    const w=active, state=mood(w,eco,api);
    const tax=w.job==="collector";
    const title=tax ? two(...labels.collector) : two(w.en,w.es);
    const status=two(...labels[state]);
    const food=tax || state==="hungry" ? "" : " · "+two("Fed","Ya comió");
    const report=jobs.report(1)[0];
    const line=report?.date===api.today() && report.lines.slice().reverse().find(l=>l.pet===w.pet && l.job===w.job);
    const due=tax && jobs.tax().total;
    const pay=tax ? two(due+" carrots due",due+" zanahorias por pagar") : two(w.wage+" carrots/day",w.wage+" zanahorias al día");
    const summary=tax ? "" : (line ? two(line.en,line.es) : two("Waiting for the next shift","En espera del próximo turno"));
    const buttons = button("talk","Talk","Platicar") + (tax ? button("bill","View bill","Ver cuenta") :
      button("feed","Feed","Alimentar") + button("change","Change job","Cambiar trabajo") + button("fire","Fire","Despedir"));
    dialog.innerHTML = `<header><img width="54" height="54" alt="" src="art/items/${tax ? "tax_collector" : "job_"+esc(w.job)}.png"><div><strong id="crew-title">${esc(title)}</strong>
      <div class="work-stats">${esc(tax && state==="collector" ? pay : status+food)}${tax && state==="collector" ? "" : "<br>"+esc(pay)}</div></div>
      <button type="button" data-work="close" aria-label="${two("Close","Cerrar")}">×</button></header>
      ${summary ? "<p><b>"+two("Today","Hoy")+"</b> "+esc(summary)+"</p>" : ""}<div class="work-options">${buttons}</div>`;
    dialog.append(bubble);
  }
  function close() {
    active=null;
    bubble.hidden=true;
    el.append(bubble);
    dialog.close();
    el.classList.remove("talking-to-crew");
  }
  function open(w) {
    active=w;
    pair=null; delete bubble.dataset.chat;
    render();
    say(saying(w,eco,api));
    el.classList.add("talking-to-crew");
    dialog.showModal();
  }
  dialog.oncancel = e=>{e.preventDefault();close();};
  dialog.onclick = e=>{
    const b=e.target.closest("button"), w=active;
    if (!w) return;
    if (!b) {
      const r=dialog.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) close();
      return;
    }
    const id=b.dataset.work, options=dialog.querySelector(".work-options");
    if (id==="close") return close();
    if (id==="back") return render();
    if (id==="talk") return say(saying(w,eco,api));
    if (id==="bill") { close(); return jobs.taxPage(); }
    if (id==="feed") {
      const cost=care.types.get(w.pet).meal;
      const pet=care.find(eco,w.pet), {missed,reserve}=care.mood(pet,api.today());
      if (!missed && reserve>=care.capacity(eco)) return say(["I’m full. Thanks for checking!", "Ya comí. ¡Gracias por preguntar!"]);
      if (eco.carrots<cost) return say(["We need a few more carrots.", "Nos faltan unas zanahorias."]);
      options.innerHTML=button("meal",(missed?"Feed":"Stock a meal")+" · "+cost+" carrots",
        (missed?"Dar de comer":"Guardar comida")+" · "+cost+" zanahorias")+cancel();
    } else if (id==="meal") {
      if (care.feed(eco,w.pet,api.today(),1)) {
        api.save();
        render();
        say(["Thanks for the carrots!", "¡Gracias por las zanahorias!"]);
        const alert=el.querySelector('[data-eco="warning"]');
        if (alert) {
          const warning=care.warning(eco,api.today(),two);
          if (warning) alert.textContent=warning; else alert.remove();
        }
      }
    } else if (id==="fire") {
      options.innerHTML=button("confirm","End this job?","¿Terminar este trabajo?")+cancel();
    } else if (id==="confirm") {
      close(); jobs.fire(w.pet);
    } else if (id==="change") {
      const available=jobs.jobs.filter(j=>!jobs.why(j.id));
      if (!available.length) return say(["There are no open jobs right now.", "Ahorita no hay vacantes."]);
      options.innerHTML=available.map(j=>button("assign",j.en+" · "+j.wage,j.es+" · "+j.wage,'data-role="'+esc(j.id)+'"')).join("")+cancel();
    } else if (id==="assign") {
      const j=jobs.jobs.find(j=>j.id===b.dataset.role);
      options.innerHTML=button("start",j.en+" · Pay "+j.wage+" carrots now",j.es+" · Pagar "+j.wage+" zanahorias ahora",
        'data-role="'+esc(j.id)+'"'+(eco.carrots<j.wage ? " disabled" : ""))+cancel();
    } else if (id==="start") {
      const role=b.dataset.role;
      if (jobs.why(role) || !jobs.team().workers.some(p=>p.pet===w.pet && p.job===w.job)) return close();
      close();
      if (jobs.fire(w.pet) && !jobs.hire(w.pet,role)) jobs.page();
    }
  };

  // One shared bubble for short exchanges, with a cooldown between encounters.
  function banter(a,b) {
    pair=[a,b]; delay=4.8;
    exchange=(exchange+1)%chats.length;
    bubble.dataset.chat="first";
    say(chats[exchange][0]);
  }
  function draw(project,hide,dt) {
    if (!active && !pair) return;
    if (pair) {
      delay-=dt;
      if (delay<=0 || hide) {
        pair=null; bubble.hidden=true; delete bubble.dataset.chat;
        return;
      }
      if (delay<2.4 && bubble.dataset.chat==="first") {
        bubble.dataset.chat="reply";
        say(chats[exchange][1]);
      }
    }
    const speaker=active || pair[delay<2.4 ? 1 : 0];
    project(speaker.root.position,speaker.job==="collector" ? 2.15 : 1.62,bubble);
  }
  function reset() {
    pair=null; delete bubble.dataset.chat;
    if (active) close();
    bubble.hidden=true;
  }
  return {open,reset,draw,banter,dialog,get active(){return active;},get pair(){return pair;},
    stop(){reset(); dialog.remove(); bubble.remove();}};
}
