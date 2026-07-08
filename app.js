// Maasai Mara — Interactive Explorer JS
(function(){
  document.addEventListener('DOMContentLoaded', init);

  function init(){
    document.body.classList.add('loaded');
    setupCursor();
    setupNav();
    setupProgress();
    setupReveal();
    setupParallax();
    setupWordReveal();
    setupCounters();
    setupModals();
    setupSpecies();
    setupBirds();
    setupMap();
    setupTrack();
    setupTabs();
    setupTimeline();
    setupCalendar();
    setupGallery();
    setupEcosystem();
    setupFilters();
  }

  /* Custom cursor */
  function setupCursor(){
    if(matchMedia('(hover:none)').matches) return;
    const c = document.createElement('div'); c.className='cursor';
    const d = document.createElement('div'); d.className='cursor-dot';
    document.body.append(c,d);
    let mx=0,my=0,cx=0,cy=0;
    window.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;d.style.left=mx+'px';d.style.top=my+'px'});
    function loop(){cx+=(mx-cx)*.18;cy+=(my-cy)*.18;c.style.left=cx+'px';c.style.top=cy+'px';requestAnimationFrame(loop)}
    loop();
    document.addEventListener('mouseover',e=>{
      if(e.target.closest('a,button,.card,.map-pin,.tl-card,.eco-zone,.cal-month,.g,.video-thumb')) c.classList.add('hover');
    });
    document.addEventListener('mouseout',e=>{
      if(e.target.closest('a,button,.card,.map-pin,.tl-card,.eco-zone,.cal-month,.g,.video-thumb')) c.classList.remove('hover');
    });
  }

  /* Nav hide/show + mobile */
  function setupNav(){
    const nav = document.querySelector('.nav'); if(!nav) return;
    let last=0;
    window.addEventListener('scroll',()=>{
      const y=window.scrollY;
      nav.classList.toggle('scrolled', y>60);
      if(y>last && y>200) nav.classList.add('hidden'); else nav.classList.remove('hidden');
      last=y;
    });
    const btn = document.querySelector('.menu-btn');
    const ul = document.querySelector('.nav ul');
    if(btn) btn.addEventListener('click',()=>ul.classList.toggle('open'));
    document.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>ul && ul.classList.remove('open')));
  }

  /* Progress bar */
  function setupProgress(){
    const bar = document.createElement('div'); bar.className='progress'; document.body.append(bar);
    window.addEventListener('scroll',()=>{
      const h=document.documentElement.scrollHeight-window.innerHeight;
      bar.style.width=(window.scrollY/h*100)+'%';
    });
  }

  /* Reveal on scroll */
  function setupReveal(){
    const els = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(es=>{
      es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
    },{threshold:.12});
    els.forEach(el=>io.observe(el));
  }

  /* Parallax */
  function setupParallax(){
    const els = document.querySelectorAll('[data-parallax]');
    window.addEventListener('scroll',()=>{
      els.forEach(el=>{
        const speed = parseFloat(el.dataset.parallax)||.3;
        const r = el.getBoundingClientRect();
        const y = (r.top + window.scrollY - window.scrollY) * speed * -1;
        // simple offset based on element position
        const offset = (window.scrollY - el.offsetTop) * speed;
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    });
  }

  /* Word-by-word reveal */
  function setupWordReveal(){
    document.querySelectorAll('[data-words]').forEach(h=>{
      const txt = h.textContent.trim();
      h.innerHTML = txt.split(/\s+/).map((w,i)=>`<span class="word" style="transition-delay:${i*120}ms">${w}&nbsp;</span>`).join('');
      const io = new IntersectionObserver(es=>{
        es.forEach(e=>{ if(e.isIntersecting){ h.querySelectorAll('.word').forEach(w=>w.classList.add('in')); io.disconnect(); }});
      },{threshold:.3});
      io.observe(h);
    });
  }

  /* Counters */
  function setupCounters(){
    const els = document.querySelectorAll('[data-count]');
    const io = new IntersectionObserver(es=>{
      es.forEach(e=>{
        if(!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix||'';
        const dec = parseInt(el.dataset.decimals||'0');
        const dur = 1800; const start=performance.now();
        function step(t){
          const p=Math.min(1,(t-start)/dur);
          const eased = 1-Math.pow(1-p,3);
          const v = target*eased;
          el.textContent = (dec? v.toFixed(dec): Math.floor(v).toLocaleString()) + suffix;
          if(p<1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    },{threshold:.4});
    els.forEach(el=>io.observe(el));
  }

  /* Modals */
  function setupModals(){
    document.querySelectorAll('[data-modal-close],.modal').forEach(el=>{
      el.addEventListener('click',e=>{
        if(e.target===el || e.target.hasAttribute('data-modal-close')){
          el.closest('.modal').classList.remove('open');
        }
      });
    });
  }
  window.openModal = function(id){ const m=document.getElementById(id); if(m) m.classList.add('open'); };

  /* Interactive Map */
  function setupMap(){
    document.querySelectorAll('.map-wrap').forEach(wrap=>{
      // popovers
      const pop = wrap.querySelector('.popover');
      wrap.querySelectorAll('.map-pin').forEach(pin=>{
        pin.addEventListener('click',e=>{
          e.stopPropagation();
          const title = pin.dataset.title;
          const desc = pin.dataset.desc;
          const link = pin.dataset.link;
          if(!pop) return;
          pop.innerHTML = `<h4>${title}</h4><p>${desc}</p>${link?`<a href="${link}">Explore →</a>`:''}`;
          pop.style.left = pin.style.left;
          pop.style.top = pin.style.top;
          pop.classList.add('show');
        });
      });
      wrap.addEventListener('click',e=>{ if(!e.target.closest('.map-pin,.popover')) pop && pop.classList.remove('show'); });
      // zoom controls
      const svg = wrap.querySelector('.map-svg-inner');
      let scale = 1;
      const zin = wrap.querySelector('[data-zoom="in"]');
      const zout = wrap.querySelector('[data-zoom="out"]');
      function apply(){ if(svg) svg.style.transform=`scale(${scale})`; wrap.querySelectorAll('.map-pin').forEach(p=>p.style.transform=`translate(-50%,-50%) scale(${1/scale})`); }
      if(zin) zin.addEventListener('click',()=>{scale=Math.min(2.4,scale+.25);apply()});
      if(zout) zout.addEventListener('click',()=>{scale=Math.max(.6,scale-.25);apply()});
      // toggle
      const tog = wrap.querySelector('.map-toggle');
      if(tog) tog.addEventListener('click',()=>{
        const cur = tog.textContent.includes('Habitat')?'Density':'Habitat';
        tog.textContent = cur+' View';
        wrap.classList.toggle('density');
      });
    });
  }

  /* Species data */
  const species = [
    {name:"African Lion",cat:["big5","predators"],habitat:"Savannah",status:"Vulnerable",img:"https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=800",desc:"Apex predator of the Mara, lions live in prides ruled by powerful coalitions."},
    {name:"African Leopard",cat:["big5","predators"],habitat:"Acacia Woodland",status:"Vulnerable",img:"https://images.unsplash.com/photo-1456926631375-92c8ce872def?w=800",desc:"Elusive and solitary, leopards drag kills high into trees."},
    {name:"African Elephant",cat:["big5","herbivores"],habitat:"Marsh & Plains",status:"Endangered",img:"https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=800",desc:"The largest land mammal, vital ecosystem engineers."},
    {name:"Black Rhinoceros",cat:["big5","herbivores"],habitat:"Bush & Plains",status:"Critically Endangered",img:"https://images.unsplash.com/photo-1584844115436-473eb4a4f6e9?w=800",desc:"A rare and protected resident of the Mara."},
    {name:"African Buffalo",cat:["big5","herbivores"],habitat:"Plains & Marsh",status:"Near Threatened",img:"https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=800",desc:"Formidable herds roam the plains in tight defensive groups."},
    {name:"Cheetah",cat:["predators"],habitat:"Open Savannah",status:"Vulnerable",img:"https://images.unsplash.com/photo-1541707519942-08fd2f81135f?w=800",desc:"The world's fastest land animal, reaching 110 km/h in pursuit."},
    {name:"Spotted Hyena",cat:["predators"],habitat:"Plains",status:"Least Concern",img:"https://images.unsplash.com/photo-1623938152405-fe51d3ec5d6f?w=800",desc:"Intelligent and social, hyenas live in matriarchal clans."},
    {name:"Wildebeest",cat:["herbivores"],habitat:"Plains",status:"Least Concern",img:"https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=800",desc:"Stars of the Great Migration — 1.5 million strong."},
    {name:"Plains Zebra",cat:["herbivores"],habitat:"Plains",status:"Near Threatened",img:"https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=800",desc:"Companions to wildebeest on the great migration journey."},
    {name:"Giraffe",cat:["herbivores"],habitat:"Acacia Woodland",status:"Vulnerable",img:"https://images.unsplash.com/photo-1547721064-da6cfb341d50?w=800",desc:"The tallest mammal, browsing acacia tops."},
    {name:"Hippopotamus",cat:["herbivores"],habitat:"Mara River",status:"Vulnerable",img:"https://images.unsplash.com/photo-1612531385446-f7e6d131e1d0?w=800",desc:"Massive river-dwellers, surprisingly aggressive."},
    {name:"Nile Crocodile",cat:["predators","reptiles"],habitat:"Mara River",status:"Least Concern",img:"https://images.unsplash.com/photo-1599582909646-2ce6fdaee93f?w=800",desc:"Ambush predators of the Mara River crossings."}
  ];

  function setupSpecies(){
    const grid = document.getElementById('species-grid'); if(!grid) return;
    render(species);
    function render(list){
      grid.innerHTML = list.map((s,i)=>`
        <div class="card reveal" data-idx="${i}">
          <div class="badge">${s.habitat}</div>
          <img loading="lazy" src="${s.img}" alt="${s.name}">
          <div class="meta">
            <h3>${s.name}</h3>
            <p>${s.desc} <br><em>${s.status}</em></p>
          </div>
        </div>`).join('');
      grid.querySelectorAll('.card').forEach(c=>{
        setTimeout(()=>c.classList.add('in'),50);
        c.addEventListener('click',()=>showPanel(species[c.dataset.idx]));
      });
    }
    const search = document.getElementById('species-search');
    const filters = document.querySelectorAll('[data-species-filter]');
    let activeCat='all', q='';
    function apply(){
      let list = species.filter(s=>activeCat==='all'||s.cat.includes(activeCat));
      if(q) list = list.filter(s=>s.name.toLowerCase().includes(q));
      render(list);
    }
    if(search) search.addEventListener('input',e=>{q=e.target.value.toLowerCase();apply()});
    filters.forEach(b=>b.addEventListener('click',()=>{
      filters.forEach(x=>x.classList.remove('active'));b.classList.add('active');
      activeCat=b.dataset.speciesFilter;apply();
    }));
    function showPanel(s){
      let p = document.getElementById('species-panel');
      if(!p){
        p = document.createElement('aside'); p.id='species-panel'; p.className='side-panel';
        document.body.append(p);
      }
      p.innerHTML = `<button class="close" onclick="this.parentElement.classList.remove('open')">✕</button>
        <span class="eyebrow">${s.habitat}</span>
        <h2>${s.name}</h2>
        <img src="${s.img}" alt="${s.name}">
        <p>${s.desc}</p>
        <p style="margin-top:14px"><strong>Conservation status:</strong> ${s.status}</p>
        <p><strong>Habitat:</strong> ${s.habitat}</p>`;
      requestAnimationFrame(()=>p.classList.add('open'));
    }
  }

  /* Birds */
  const birds = [
    {name:"Lilac-Breasted Roller",cat:["ground"],img:"https://images.unsplash.com/photo-1551983289-3252b047e1aa?w=600",habitat:"Savannah"},
    {name:"African Fish Eagle",cat:["raptors"],img:"https://images.unsplash.com/photo-1551031761-4b75ba3f9bb0?w=600",habitat:"Mara River"},
    {name:"Secretary Bird",cat:["ground","raptors"],img:"https://images.unsplash.com/photo-1610631066894-26ad59a09c4f?w=600",habitat:"Plains"},
    {name:"Marabou Stork",cat:["waterbirds"],img:"https://images.unsplash.com/photo-1591608971362-f08b2a75731a?w=600",habitat:"Wetlands"},
    {name:"Saddle-Billed Stork",cat:["waterbirds","migratory"],img:"https://images.unsplash.com/photo-1593118241890-ee27a743cf5e?w=600",habitat:"Marsh"},
    {name:"Kori Bustard",cat:["ground"],img:"https://images.unsplash.com/photo-1601299298755-83e7b75b1b59?w=600",habitat:"Plains"},
    {name:"Bateleur Eagle",cat:["raptors"],img:"https://images.unsplash.com/photo-1574068468668-a05a11f871da?w=600",habitat:"Skies"},
    {name:"European Bee-eater",cat:["migratory"],img:"https://images.unsplash.com/photo-1612099282595-9cc91d10f4f6?w=600",habitat:"Woodland"}
  ];
  function setupBirds(){
    const grid = document.getElementById('birds-grid'); if(!grid) return;
    const filters = document.querySelectorAll('[data-bird-filter]');
    function render(list){
      grid.innerHTML = list.map(b=>`
        <div class="card reveal in" style="aspect-ratio:1/1">
          <div class="badge">${b.habitat}</div>
          <img loading="lazy" src="${b.img}" alt="${b.name}">
          <div class="meta"><h3 style="font-size:1.1rem">${b.name}</h3></div>
        </div>`).join('');
    }
    render(birds);
    filters.forEach(b=>b.addEventListener('click',()=>{
      filters.forEach(x=>x.classList.remove('active'));b.classList.add('active');
      const c = b.dataset.birdFilter;
      render(c==='all'?birds:birds.filter(x=>x.cat.includes(c)));
    }));
  }

  /* Track an animal */
  const tracks = {
    Lion:{terr:"32%,55%",desc:"Lion prides patrol large territories across the open plains, especially around the Musiara Marsh and the Mara Triangle.",time:"Early morning, late afternoon",season:"Year-round"},
    Leopard:{terr:"58%,42%",desc:"Solitary leopards rest in Acacia trees along the Talek and Mara Rivers.",time:"Dawn and dusk",season:"Year-round"},
    Elephant:{terr:"45%,62%",desc:"Family herds graze near marshes and water sources across the reserve.",time:"All day, peak at water sources",season:"Year-round"},
    Wildebeest:{terr:"50%,35%",desc:"Massive herds dominate the central plains during migration months.",time:"All day",season:"Aug – Oct"},
    Cheetah:{terr:"62%,55%",desc:"Cheetahs prefer the open shortgrass plains where they can run down prey.",time:"Mid-morning",season:"Year-round"},
    Rhino:{terr:"38%,38%",desc:"Black rhinos are rare and protected, found in dense bush areas.",time:"Early morning",season:"Year-round"},
    Zebra:{terr:"55%,50%",desc:"Plains zebra travel with the migration and form mixed herds with wildebeest.",time:"All day",season:"Aug – Oct"}
  };
  function setupTrack(){
    const list = document.getElementById('track-list'); if(!list) return;
    const info = document.getElementById('track-info');
    const map = document.getElementById('track-map');
    Object.keys(tracks).forEach((k,i)=>{
      const b=document.createElement('button'); b.textContent=k; if(i===0) b.classList.add('active');
      b.addEventListener('click',()=>{
        list.querySelectorAll('button').forEach(x=>x.classList.remove('active'));
        b.classList.add('active'); select(k);
      });
      list.append(b);
    });
    function select(k){
      const t=tracks[k];
      info.innerHTML=`<span class="eyebrow">Field Guide</span><h3 style="margin:6px 0 14px">${k}</h3>
        <p>${t.desc}</p>
        <p style="margin-top:12px"><strong>Best sighting times:</strong> ${t.time}</p>
        <p><strong>Best season:</strong> ${t.season}</p>`;
      // place marker
      let m = map.querySelector('.track-marker');
      if(!m){ m=document.createElement('div'); m.className='map-pin track-marker'; map.append(m); }
      const [x,y] = t.terr.split(',');
      m.style.left=x; m.style.top=y; m.style.background='radial-gradient(circle,#fff 25%,#a23 30%)';
    }
    select('Lion');
  }

  /* Tabs */
  function setupTabs(){
    document.querySelectorAll('.tabs').forEach(t=>{
      const btns = t.querySelectorAll('button');
      const panels = document.querySelectorAll('.tab-panel[data-tab-group="'+t.dataset.tabGroup+'"]');
      btns.forEach(b=>b.addEventListener('click',()=>{
        btns.forEach(x=>x.classList.remove('active')); b.classList.add('active');
        panels.forEach(p=>p.classList.toggle('active',p.dataset.tab===b.dataset.tab));
      }));
    });
  }

  /* Timeline interactive */
  function setupTimeline(){
    document.querySelectorAll('.tl-card').forEach(c=>{
      const more = c.querySelector('.tl-more');
      if(!more) return;
      more.style.display='none';
      c.addEventListener('click',()=>{ more.style.display = more.style.display==='none'?'block':'none'; });
    });
  }

  /* Calendar */
  const months = [
    {m:"Jan",where:"Southern Serengeti",what:"Calving season begins; predators concentrate."},
    {m:"Feb",where:"Ndutu Plains",what:"Peak calving — 8,000 calves born daily."},
    {m:"Mar",where:"Central Serengeti",what:"Herds begin moving north."},
    {m:"Apr",where:"Moru Kopjes",what:"Rains scatter herds across central plains."},
    {m:"May",where:"Western Serengeti",what:"The rut — males battle for mates."},
    {m:"Jun",where:"Grumeti River",what:"First major river crossings."},
    {m:"Jul",where:"Mara River (south)",what:"Herds approach the Kenya border."},
    {m:"Aug",where:"Maasai Mara",what:"Iconic Mara River crossings begin."},
    {m:"Sep",where:"Maasai Mara",what:"Peak Mara — herds spread across reserve."},
    {m:"Oct",where:"Maasai Mara",what:"Last crossings; herds prepare to head south."},
    {m:"Nov",where:"Loliondo & Lobo",what:"Short rains pull herds back south."},
    {m:"Dec",where:"Southern Serengeti",what:"Herds return for calving cycle."}
  ];
  function setupCalendar(){
    const cal = document.getElementById('calendar'); if(!cal) return;
    const detail = document.getElementById('cal-detail');
    months.forEach((mo,i)=>{
      const el = document.createElement('div'); el.className='cal-month'; el.textContent=mo.m;
      el.addEventListener('click',()=>{
        cal.querySelectorAll('.cal-month').forEach(x=>x.classList.remove('active'));
        el.classList.add('active');
        detail.innerHTML=`<span class="eyebrow">${mo.m}</span><h3 style="margin:6px 0 12px">${mo.where}</h3><p>${mo.what}</p>`;
      });
      cal.append(el);
    });
    const cur = new Date().getMonth();
    cal.children[cur].click();
  }

  /* Gallery + lightbox */
  function setupGallery(){
    const gal = document.getElementById('gallery'); if(!gal) return;
    const imgs = Array.from(gal.querySelectorAll('img'));
    let lb = document.getElementById('lightbox');
    if(!lb){
      lb = document.createElement('div'); lb.id='lightbox'; lb.className='lightbox';
      lb.innerHTML=`<button class="lb-btn lb-close">✕</button><button class="lb-btn lb-prev">‹</button><img alt=""><button class="lb-btn lb-next">›</button>`;
      document.body.append(lb);
    }
    let idx=0;
    function open(i){idx=i;lb.querySelector('img').src=imgs[idx].src;lb.classList.add('open')}
    imgs.forEach((im,i)=>im.parentElement.addEventListener('click',()=>open(i)));
    lb.querySelector('.lb-close').onclick=()=>lb.classList.remove('open');
    lb.querySelector('.lb-prev').onclick=()=>open((idx-1+imgs.length)%imgs.length);
    lb.querySelector('.lb-next').onclick=()=>open((idx+1)%imgs.length);
    lb.addEventListener('click',e=>{ if(e.target===lb) lb.classList.remove('open'); });
  }

  /* Ecosystem diagram */
  function setupEcosystem(){
    document.querySelectorAll('.eco-zone').forEach(z=>{
      z.addEventListener('click',()=>{
        const info = document.getElementById('eco-info'); if(!info) return;
        info.innerHTML=`<span class="eyebrow">${z.dataset.zone}</span><h3 style="margin:6px 0 10px">${z.dataset.zone}</h3><p>${z.dataset.desc}</p>`;
      });
    });
  }

  /* Gallery filters */
  function setupFilters(){
    document.querySelectorAll('[data-gallery-filter]').forEach(b=>{
      b.addEventListener('click',()=>{
        document.querySelectorAll('[data-gallery-filter]').forEach(x=>x.classList.remove('active'));
        b.classList.add('active');
        const f=b.dataset.galleryFilter;
        document.querySelectorAll('#gallery .g').forEach(g=>{
          g.style.display=(f==='all'||g.dataset.tag===f)?'':'none';
        });
      });
    });
  }
})();
