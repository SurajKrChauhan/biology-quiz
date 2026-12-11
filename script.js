fetch('questions.json').then(response => {
 if (!response.ok) throw new Error('Could not load questions.json');
 return response.json();
}).then(questions => {
const answers = {};
let current=0, started=false, ended=false, remaining=90*60, interval=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){
 const q=questions[current], selected=answers[q.n], locked=ended;
 const feedback=selected?`<div class="feedback ${selected===q.answer?'correct':'wrong'}"><strong>${selected===q.answer?'✓ Correct!':'✗ Incorrect'}</strong><p>Your answer: ${selected}. ${esc(q.opts[selected])}</p><p><strong>Correct answer: ${q.answer}. ${esc(q.correctText)}</strong></p><p>${esc(q.explanation)}</p></div>`:'';
 $("questions").innerHTML=`<article class="qcard"><div class="qhead"><strong>Question ${q.n} / 155</strong><span class="muted">${selected?'Answered':'Not answered'}</span></div><p class="qtext">${esc(q.q)}</p>${["A","B","C","D"].map(k=>`<label class="option ${selected?(k===q.answer?'right-option':(k===selected?'wrong-option':'')):''}"><input type="radio" name="q${q.n}" value="${k}" ${selected===k?'checked':''} ${(!started||locked)?'disabled':''}><span><b>${k}.</b> ${esc(q.opts[k])}</span></label>`).join('')}${feedback}</article>`;
 document.querySelectorAll(`input[name="q${q.n}"]`).forEach(el=>el.addEventListener('change',e=>{answers[q.n]=e.target.value;update();render();}));
 $("prev").disabled=current===0;$("next").disabled=current===154;$("status").textContent="";
}
function update(){const n=Object.keys(answers).length;$("bar").style.width=(n/155*100)+'%';}
function tick(){if(ended)return;remaining=Math.max(0,remaining-1);$("timer").textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');if(remaining<=0)submitTest(true);}
function renderReview(filter){
 const items=questions.filter(q=>{const a=answers[q.n];return filter==="correct"?a===q.answer:filter==="wrong"?!!a&&a!==q.answer:!a;});
 $("reviewList").innerHTML=items.length?items.map(q=>{const a=answers[q.n],ok=a===q.answer;return "<section class=\"review-item\"><b>Q"+q.n+". "+esc(q.q)+"</b><p class=\""+(a?(ok?"good":"bad"):"bad")+"\">"+(a?(ok?"✓ Correct":"✗ Incorrect")+" · Your answer: "+a+" — "+esc(q.opts[a]):"Skipped · Not attempted")+"</p><p><strong>Correct answer: "+q.answer+". "+esc(q.correctText)+"</strong></p><p><strong>Explanation:</strong> "+esc(q.explanation)+"</p></section>";}).join(""):"<div class=\"review-empty\">Is category mein koi question nahi hai.</div>";
}
function submitTest(auto=false){
 if(ended)return;if(!auto&&!confirm('Submit your test now?'))return;ended=true;clearInterval(interval);
 const attempted=Object.keys(answers).length, unanswered=155-attempted;
 const correct=questions.filter(q=>answers[q.n]===q.answer).length, wrong=attempted-correct;
 const pct=(correct/155*100).toFixed(2), accuracy=attempted?(correct/attempted*100).toFixed(2):'0.00';
 $("result").classList.remove('hide');
 $("summary").innerHTML=`<div class="stats"><div><b>${correct}/155</b><span>Correct</span></div><div><b>${wrong}</b><span>Incorrect</span></div><div><b>${unanswered}</b><span>Skipped</span></div><div><b>${pct}%</b><span>Score percentage</span></div><div><b>${accuracy}%</b><span>Accuracy (attempted)</span></div><div><b>${attempted}/155</b><span>Attempted</span></div></div><p><strong>Time remaining:</strong> ${$("timer").textContent}</p>`;
 renderReview("correct");
 $("reviewTabs").querySelectorAll("button").forEach(b=>b.onclick=()=>{renderReview(b.dataset.filter);$("reviewTabs").querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));});
 $("intro").classList.add("hide");$("questions").classList.add("hide");document.querySelector(".bottom").classList.add("hide");
 $("submit").disabled=true;$("next").disabled=true;$("prev").disabled=true;$("status").textContent=auto?'Time is up — test auto-submitted':'Test submitted';render();$("result").scrollIntoView({behavior:'smooth'});
}
$("start").addEventListener('click',()=>{if(started)return;started=true;$("intro").classList.add('hide');interval=setInterval(tick,1000);render();document.getElementById('questions').scrollIntoView({behavior:'smooth',block:'start'});});
$("prev").addEventListener('click',()=>{if(current>0){current--;render();$("questions").scrollIntoView({behavior:"smooth",block:"start"})}});
$("next").addEventListener('click',()=>{if(current<154){current++;render();window.scrollTo(0,0)}});
$("submit").addEventListener('click',()=>submitTest(false));
$("review").addEventListener('click',()=>{$("result").classList.add('hide');$("questions").classList.remove('hide');document.querySelector(".bottom").classList.remove('hide');current=0;render();window.scrollTo(0,0)});
update();

}).catch(error => { const area=document.getElementById('questions'); if(area) area.textContent='Questions load nahi ho paaye. Page refresh karein.'; console.error(error); });
