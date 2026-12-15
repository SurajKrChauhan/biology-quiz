
(function(){
 const $=id=>document.getElementById(id);
 const root=$('portal');
 if(!root)return;
 const state={category:null,subject:null,chapter:null,tests:[]};
 const categories={
  "Class 12 Board":{icon:"🎓",desc:"Board examination practice",subjects:[
   {name:"Biology",icon:"🧬",desc:"Chapter-wise practice"},
   {name:"Physics",icon:"⚛️",desc:"Chapter-wise practice"},
   {name:"Chemistry",icon:"⚗️",desc:"Chapter-wise practice"}
  ]},
  "NEET":{icon:"🩺",desc:"Medical entrance preparation",subjects:[
   {name:"Biology",icon:"🧬",desc:"Chapter-wise practice"},
   {name:"Physics",icon:"⚛️",desc:"Chapter-wise practice"},
   {name:"Chemistry",icon:"⚗️",desc:"Chapter-wise practice"}
  ]},
  "UG":{icon:"🏛️",desc:"Undergraduate entrance preparation",subjects:[
   {name:"Polity",icon:"🏛️",desc:"Topic-wise practice"},
   {name:"History",icon:"📜",desc:"Topic-wise practice"},
   {name:"Geography",icon:"🌍",desc:"Topic-wise practice"},
   {name:"Economics",icon:"📊",desc:"Topic-wise practice"},
   {name:"Ecology",icon:"🌿",desc:"Topic-wise practice"},
   {name:"Science & Technology",icon:"🔬",desc:"Topic-wise practice"}
  ]}
 };
 const biologyChapters=[
  "Sexual Reproduction in Flowering Plants",
  "Human Reproduction",
  "Reproductive Health"
 ];
 function buttonCard(title,icon,desc,action,coming){
  return '<button type="button" class="portal-card '+(coming?'is-coming':'')+'" '+(coming?'disabled':'')+(action?' data-action="'+action+'"':'')+'><span class="portal-icon" aria-hidden="true">'+icon+'</span><span class="portal-card-copy"><h3>'+title+'</h3><p>'+desc+'</p></span><span class="portal-arrow" aria-hidden="true">'+(coming?'COMING SOON':'↗')+'</span></button>';
 }
 function shell(kicker,title,desc,back){
  return '<div class="portal-shell">'+(back?'<button class="btn secondary portal-back" type="button" data-action="back">← Back</button>':'')+
   '<div class="portal-hero"><div class="portal-kicker">'+kicker+'</div><h2>'+title+'</h2><p>'+desc+'</p></div><div id="portal-content"></div></div>';
 }
 function showHome(){
  state.category=null;state.subject=null;state.chapter=null;
  root.innerHTML=shell('LEARN · PRACTICE · EXCEL','The Mock Test','Choose your learning path and start practising.','')+
   '<div class="portal-grid portal-wide-grid">'+Object.entries(categories).map(([name,c])=>buttonCard(name,c.icon,c.desc,'category:'+name,false)).join('')+'</div>';
  showPortal();
 }
 function showCategory(name){
  state.category=name;state.subject=null;state.chapter=null;
  const c=categories[name];
  root.innerHTML=shell('SELECT A SUBJECT',name,'Choose a subject to explore available tests.','yes')+
   '<div class="portal-grid '+(name==='Class 12 Board'||name==='NEET'?'portal-wide-grid':'')+'">'+c.subjects.map(s=>buttonCard(s.name,s.icon,s.desc,'subject:'+s.name,false)).join('')+'</div>';
  showPortal();
 }
 async function showSubject(name){
  state.subject=name;state.chapter=null;
  const isClass12=state.category==='Class 12 Board';
  const isBio=isClass12&&name==='Biology';
  const isNeet=state.category==='NEET';
  const isUG=state.category==='UG';
  let content='';
  content+='<h3 class="portal-section-title">'+(isUG?'Complete Subject Test':'Full Syllabus Test')+'</h3><div class="portal-empty">Coming Soon</div>';
  if(isBio){
   content+='<h3 class="portal-section-title">Chapter-wise Tests</h3><div class="portal-grid portal-folder-grid">'+
   buttonCard('Reproduction','🌸','Combined chapter · 3 topics · 1 test','unit:reproduction',false)+
   buttonCard('Genetics and Evolution','🧬','Coming Soon','',true)+
   buttonCard('Biology and Human Welfare','🫀','Coming Soon','',true)+
   buttonCard('Biotechnology and its Applications','🧫','Coming Soon','',true)+
   buttonCard('Ecology and Environment','🌿','Coming Soon','',true)+
   '</div>';
  }else if(isClass12||isNeet){
   content+='<h3 class="portal-section-title">Chapter-wise Tests</h3><div class="portal-empty">Coming Soon</div>';
  }else if(isUG){
   content+='<h3 class="portal-section-title">Topic-wise Tests</h3><div class="portal-empty">Coming Soon</div>';
  }
  root.innerHTML=shell('SUBJECT',name,'Choose a test or chapter to continue.','yes')+'<div id="portal-content">'+content+'</div>';
  showPortal();
 }
 async function showReproductionFolder(){
  state.chapter='Reproduction';
  let tests=[];
  try{
   const res=await fetch('tests.json?v=20261215-1');
   if(res.ok)tests=await res.json();
  }catch(error){console.error('Reproduction tests could not be loaded',error);}
  const cards=tests.map(t=>{
   if(t.id==='001') return '<button type="button" class="portal-test portal-test-file portal-file-card" data-action="open-test:001"><span class="portal-file-icon" aria-hidden="true">📄</span><span class="portal-file-copy"><strong>Unit VI: Reproduction ✓</strong><small>155 Objective Questions · 90 Minutes</small></span><span class="portal-arrow">Open test →</span></button>';
   if(t.id==='002') return '<button type="button" class="portal-test portal-test-file portal-file-card easy-reproduction-card" data-action="open-test:002"><span class="portal-file-icon" aria-hidden="true">📘</span><span class="portal-file-copy"><span class="easy-badge">EASY · TEST 002</span><strong>Reproduction Chapter 1</strong><small>200 Objective Questions · 90 Minutes</small></span><span class="portal-arrow">Open test →</span></button>';
   if(t.id==='003') return '<button type="button" class="portal-test portal-test-file portal-file-card" data-action="open-test:003"><span class="portal-file-icon" aria-hidden="true">📗</span><span class="portal-file-copy"><span class="easy-badge">MEDIUM & HARD · TEST 003</span><strong>Reproductive 003 Test</strong><small>200 Objective Questions · 90 Minutes</small></span><span class="portal-arrow">Open test →</span></button>';
   return '<button type="button" class="portal-test portal-test-file portal-file-card" data-action="open-test:'+t.id+'"><span class="portal-file-icon" aria-hidden="true">📄</span><span class="portal-file-copy"><strong>'+t.title+'</strong><small>'+t.totalQuestions+' Objective Questions · '+t.durationMinutes+' Minutes</small></span><span class="portal-arrow">Open test →</span></button>';
  }).join('');
  root.innerHTML=shell('BIOLOGY · CHAPTER FOLDER','Reproduction','Choose a test to begin.','yes')+
   '<div id="portal-content"><div class="portal-folder-files">'+(cards||'<p class="portal-empty">No tests available.</p>')+'</div></div>';
  showPortal();
 }
 function showChapter(index){
  state.chapter=biologyChapters[index];
  root.innerHTML=shell('CHAPTER',state.chapter,'Select a test to begin.','yes')+
   '<div id="portal-content"><div class="portal-test-grid"><div class="portal-test coming">Coming Soon</div></div></div>';
  showPortal();
 }
 function showPortal(){root.classList.remove('hide');$('subjects').classList.add('hide');$('catalog').classList.add('hide');$('intro').classList.add('hide');$('questions').classList.add('hide');$('result').classList.add('hide');document.querySelector('.bottom').classList.add('hide');$('timer').classList.add('hide');$('progress').classList.add('hide');window.scrollTo({top:0,behavior:'auto'});}
 window.showPortalHome=showHome;
 root.addEventListener('click',async e=>{
  const b=e.target.closest('[data-action]');if(!b)return;
  const a=b.dataset.action;
  const [kind,...parts]=a.split(':');
  const value=parts.join(':');
  if(kind==='category')showCategory(value);
  else if(kind==='subject')showSubject(value);
  else if(kind==='unit'&&value==='reproduction'){
   showReproductionFolder();
  } else if(kind==='open-test'){
   const res=await fetch('tests.json?v=20261215-1');
   if(!res.ok)return;
   const tests=await res.json();
   const test=tests.find(t=>t.id===value);
   if(test){root.classList.add('hide');await window.openTest(test);}
  }
  else if(kind==='chapter')showChapter(Number(value));
  else if(a==='back'){
   if(state.chapter!==null)showSubject(state.subject);
   else if(state.subject!==null)showCategory(state.category);
   else showHome();
  }else if(a==='existing-test'){
   const res=await fetch('tests.json?v=20261212-1');
   if(!res.ok) return;
   const tests=await res.json();const test=tests.find(t=>t.id===b.dataset.testId);
   if(test){root.classList.add('hide');await window.openTest(test);}
  }
 });
 showHome();
})();
