
(function(){
 const $=id=>document.getElementById(id);
 const root=$('portal');
 if(!root)return;
 const state={category:null,subject:null,chapter:null,tests:[]};
 const categories={
  "Class 12 Board":{icon:"🎓",desc:"Board examination practice",subjects:[
   {name:"Physics",icon:"⚛️",desc:"Chapter-wise practice"},
   {name:"Chemistry",icon:"⚗️",desc:"Chapter-wise practice"},
   {name:"Biology",icon:"🧬",desc:"Chapter-wise practice"}
  ]},
  "NEET":{icon:"🩺",desc:"Medical entrance preparation",subjects:[
   {name:"Physics",icon:"⚛️",desc:"Chapter-wise practice"},
   {name:"Chemistry",icon:"⚗️",desc:"Chapter-wise practice"},
   {name:"Biology",icon:"🧬",desc:"Chapter-wise practice"}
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
   '<div class="portal-grid">'+Object.entries(categories).map(([name,c])=>buttonCard(name,c.icon,c.desc,'category:'+name,false)).join('')+'</div>';
  showPortal();
 }
 function showCategory(name){
  state.category=name;state.subject=null;state.chapter=null;
  const c=categories[name];
  root.innerHTML=shell('SELECT A SUBJECT',name,'Choose a subject to explore available tests.','yes')+
   '<div class="portal-grid">'+c.subjects.map(s=>buttonCard(s.name,s.icon,s.desc,'subject:'+s.name,false)).join('')+'</div>';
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
   content+='<h3 class="portal-section-title">Chapter-wise Tests</h3><div class="portal-grid portal-folder-grid">'+buttonCard('Reproduction','📁','Combined chapter · 3 topics · 1 test','unit:reproduction',false)+'</div>';
  }else if(isClass12||isNeet){
   content+='<h3 class="portal-section-title">Chapter-wise Tests</h3><div class="portal-empty">Coming Soon</div>';
  }else if(isUG){
   content+='<h3 class="portal-section-title">Topic-wise Tests</h3><div class="portal-empty">Coming Soon</div>';
  }
  root.innerHTML=shell('SUBJECT',name,'Choose a test or chapter to continue.','yes')+'<div id="portal-content">'+content+'</div>';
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
   state.chapter='Reproduction';
   const res=await fetch('tests.json?v=20261212-3');
   if(!res.ok)return;
   const tests=await res.json();
   const folderTests=tests.filter(t=>t.subject==='Class 12 Biology');
   const escText=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
   const cards=folderTests.map(t=>'<button type="button" class="portal-test portal-file-card" data-action="open-test:'+escText(t.id)+'"><span class="portal-file-icon">📄</span><span class="portal-file-copy"><strong>'+escText(t.title)+'</strong><small>'+Number(t.totalQuestions||0)+' Questions · '+Number(t.durationMinutes||0)+' Minutes</small></span><span class="portal-arrow">↗</span></button>').join('');
   root.innerHTML=shell('BIOLOGY · REPRODUCTION FOLDER','Reproduction','Choose a practice test to open.','yes')+
    '<div id="portal-content"><h3 class="portal-section-title">Practice Tests</h3><div class="portal-folder-files">'+(cards||'<div class="portal-empty">Coming Soon</div>')+'</div></div>';
   showPortal();
  } else if(kind==='open-test'){
   const res=await fetch('tests.json?v=20261212-3');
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
