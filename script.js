let questions=[], answers={}, current=0, started=false, ended=false, remaining=0, duration=0, interval=null, activeTest=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function showCatalog(){clearInterval(interval);$('subjects').classList.add('hide');$('catalog').classList.remove('hide');$('intro').classList.add('hide');$('questions').classList.add('hide');$('questions').innerHTML='';$('result').classList.add('hide');$('summary').innerHTML='';$('reviewList').innerHTML='';document.querySelector('.bottom').classList.add('hide');$('timer').classList.add('hide');$('progress').classList.add('hide');window.scrollTo(0,0);}
async function loadCatalog(){
 const response=await fetch('tests.json?v=20261211-3'); if(!response.ok) throw new Error('Test list unavailable');
 const tests=await response.json();
 $('testList').innerHTML=tests.map(t=>`<article class="qcard"><div class="row"><div><div class="muted">TEST ${esc(t.id)}</div><h3>${esc(t.title)}</h3><div class="muted">${esc(t.subject)} · ${t.totalQuestions} Questions · ${t.durationMinutes} Minutes</div><p class="muted">${esc(t.description||'Practice test')}</p></div><button class="btn" data-test="${esc(t.id)}">Open Test</button></div></article>`).join('') || '<p class="muted">Abhi koi test upload nahi hua.</p>';
 $('testList').querySelectorAll('[data-test]').forEach(b=>b.addEventListener('click',()=>openTest(tests.find(t=>t.id===b.dataset.test))));
}
async function openTest(test){
 if(!test)return; activeTest=test;clearInterval(interval);interval=null;
 const r=await fetch(test.questionsFile+'?v=20261211-3'); if(!r.ok) throw new Error('Question file not found');
 questions=await r.json();answers={};current=0;started=false;ended=false;duration=Number(test.durationMinutes||60)*60;remaining=duration;
 $('catalog').classList.add('hide');$('intro').classList.remove('hide');$('questions').classList.add('hide');$('questions').innerHTML='';$('result').classList.add('hide');$('summary').innerHTML='';$('reviewList').innerHTML='';
 $('reviewTabs').querySelectorAll('button').forEach(b=>{const key=b.dataset.filter;b.textContent=key==='correct'?'✓ Correct':key==='wrong'?'✕ Incorrect':'– Skipped';b.classList.toggle('active',key==='correct');});
 $('testTitle').textContent='TEST '+test.id+' — '+test.title;
 $('timeInstruction').textContent='Time limit: '+test.durationMinutes+' minutes.';
 $('timer').textContent=formatTime(remaining);$('timer').classList.remove('hide');$('progress').classList.remove('hide');$('bar').style.width='0%';
 document.querySelector('.bottom').classList.add('hide');window.scrollTo({top:0,behavior:'auto'});
}
window.openTestDirect=async function(test){await openTest(test);started=true;$('intro').classList.add('hide');$('questions').classList.remove('hide');document.querySelector('.bottom').classList.remove('hide');interval=setInterval(tick,1000);render();};

function showSubjects(){clearInterval(interval);interval=null;questions=[];answers={};current=0;started=false;ended=false;remaining=0;duration=0;activeTest=null;$('subjects').classList.remove('hide');$('catalog').classList.add('hide');$('intro').classList.add('hide');$('questions').classList.add('hide');$('questions').innerHTML='';$('result').classList.add('hide');$('summary').innerHTML='';$('reviewList').innerHTML='';$('timer').classList.add('hide');$('timer').textContent='00:00';$('progress').classList.add('hide');$('bar').style.width='0%';document.querySelector('.bottom').classList.add('hide');$('reviewTabs').querySelectorAll('button').forEach(b=>{const key=b.dataset.filter;b.textContent=key==='correct'?'✓ Correct':key==='wrong'?'✕ Incorrect':'– Skipped';b.classList.toggle('active',key==='correct');});if(window.showPortalHome){window.showPortalHome();return;}window.scrollTo({top:0,behavior:'auto'});}
function formatTime(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function render(){
 const q=questions[current], selected=answers[q.n], locked=ended;
 const feedback=selected?`<div class="feedback ${selected===q.answer?'correct':'wrong'}"><strong>${selected===q.answer?'✓ Correct!':'✗ Incorrect'}</strong><p>Your answer: ${selected}. ${esc(q.opts[selected])}</p><p><strong>Correct answer: ${q.answer}. ${esc(q.correctText)}</strong></p><p>${esc(q.explanation)}</p><p class="lock-note">🔒 This answer is locked until the test is submitted.</p></div>`:'';
 $('questions').innerHTML=`<nav class="question-nav" aria-label="Question navigation">${questions.map((item,index)=>`<button type="button" data-question-index="${index}" class="${index===current?'current ':''}${answers[item.n]===item.answer?'answered-correct':answers[item.n]?'answered-wrong':''}" aria-label="Go to question ${item.n}" ${index===current?'aria-current="step"':''}>${item.n}</button>`).join('')}</nav><article class="qcard"><div class="qhead"><strong>Question ${q.n}</strong><span class="muted">${selected?'🔒 Answer locked':'Not answered'}</span></div><p class="qtext">${esc(q.q)}</p>${['A','B','C','D'].map(k=>`<label class="option ${selected?(k===q.answer?'right-option':(k===selected?'wrong-option':'')):''}"><input type="radio" name="q${q.n}" value="${k}" ${selected===k?'checked':''} ${(!started||locked||!!selected)?'disabled':''}><span><b>${k}.</b> ${esc(q.opts[k])}</span></label>`).join('')}${feedback}</article>`;
 document.querySelectorAll(`input[name="q${q.n}"]`).forEach(el=>el.addEventListener('change',e=>{answers[q.n]=e.target.value;update();render();}));
 document.querySelectorAll('[data-question-index]').forEach(button=>button.addEventListener('click',()=>{current=Number(button.dataset.questionIndex);render();}));
  const nav=$('questions').querySelector('.question-nav'), activeButton=nav?.querySelector('.current');
  if(nav&&activeButton){
    const navRect=nav.getBoundingClientRect(),buttonRect=activeButton.getBoundingClientRect();
    const target=nav.scrollLeft+buttonRect.left-navRect.left-(nav.clientWidth-buttonRect.width)/2;
    nav.scrollTo({left:Math.max(0,Math.min(target,nav.scrollWidth-nav.clientWidth)),behavior:'auto'});
  }
 $('prev').disabled=current===0;$('next').disabled=current===questions.length-1;
}
function update(){const n=Object.keys(answers).length;$('bar').style.width=(n/questions.length*100)+'%';}
function tick(){if(ended)return;remaining=Math.max(0,remaining-1);$('timer').textContent=formatTime(remaining);if(remaining<=0)submitTest(true);}
function renderReview(filter){
 const items=questions.filter(q=>{const a=answers[q.n];return filter==='correct'?a===q.answer:filter==='wrong'?!!a&&a!==q.answer:!a;});
 $('reviewList').innerHTML=items.length?items.map(q=>{const a=answers[q.n],ok=a===q.answer;return `<section class="review-item"><div class="review-qhead"><span class="review-qnum">Q${q.n}</span><div class="review-qtext">${esc(q.q)}</div></div><div class="review-status ${a?(ok?'good':'bad'):'neutral'}">${a?(ok?'✓ CORRECT':'✕ INCORRECT'):'– SKIPPED'}</div><p class="review-answer">${a?'Your answer: '+a+' — '+esc(q.opts[a]):'Your answer: Not attempted'}</p><p class="review-answer"><strong>Correct answer: ${q.answer}. ${esc(q.correctText)}</strong></p><div class="review-explanation" style="display:block!important;margin:16px 0 0!important;padding:16px!important;border:1px solid #55d8f2!important;border-left:5px solid #55d8f2!important;border-radius:14px!important;background:#123b55!important;box-shadow:0 6px 18px rgba(0,0,0,.18)!important;color:#f1fbff!important"><div class="explanation-label" style="display:flex;align-items:center;gap:8px;margin:0 0 10px!important;color:#75e6ff!important;font-size:12px!important;font-weight:900!important;letter-spacing:1.4px!important"><span class="explanation-icon" style="display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#1b5874;color:#8cecff;font-size:15px">✦</span> EXPLANATION</div><p style="margin:0!important;color:#ffffff!important;font-size:14px!important;line-height:1.85!important;font-weight:500!important">${esc(q.explanation)}</p></div></section>`;}).join(''):'<div class="review-empty">Is category mein koi question nahi hai.</div>';
}
function submitTest(auto=false){
 if(ended)return;if(!auto&&!confirm('Submit your test now?'))return;ended=true;clearInterval(interval);$('timer').classList.add('hide');$('progress').classList.add('hide');
 const attempted=Object.keys(answers).length, unanswered=questions.length-attempted;
 const correct=questions.filter(q=>answers[q.n]===q.answer).length, wrong=attempted-correct;
 const pct=(correct/questions.length*100).toFixed(2), accuracy=attempted?(correct/attempted*100).toFixed(2):'0.00';
 $('result').classList.remove('hide');
 $('summary').innerHTML=`<div class="result-hero"><div class="score-ring" style="--score:${pct}%"><span>${pct}%</span></div><div><div class="result-score-label">YOUR FINAL SCORE</div><div class="result-score-main">${correct} <span style="font-size:19px;color:#9eacc5;font-weight:650">/ ${questions.length}</span></div><div class="result-score-note"><strong>${correct} correct</strong> out of ${questions.length} questions · ${attempted} attempted</div></div></div><div class="stats"><div class="stat-correct"><b>${correct}</b><span>✓ Correct answers</span></div><div class="stat-wrong"><b>${wrong}</b><span>✕ Incorrect answers</span></div><div class="stat-skipped"><b>${unanswered}</b><span>– Skipped questions</span></div><div class="stat-score"><b>${pct}%</b><span>Score percentage</span></div><div class="stat-accuracy"><b>${accuracy}%</b><span>Accuracy (attempted)</span></div><div class="stat-attempted"><b>${attempted}/${questions.length}</b><span>Questions attempted</span></div></div><div class="result-time">◷ Time remaining <strong>${$('timer').textContent}</strong></div>`;
 renderReview('correct');
 const reviewCounts={correct,wrong,skipped:unanswered};$('reviewTabs').querySelectorAll('button').forEach(b=>{const key=b.dataset.filter;b.textContent=(key==='correct'?'✓ Correct':key==='wrong'?'✕ Incorrect':'– Skipped')+' · '+reviewCounts[key];b.onclick=()=>{renderReview(key);$('reviewTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));};});
 $('intro').classList.add('hide');$('questions').classList.add('hide');document.querySelector('.bottom').classList.add('hide');
 
}
$('openBiology').addEventListener('click',showCatalog);
$('subjectsHome').addEventListener('click',showSubjects);
$('start').addEventListener('click',()=>{if(started||!questions.length)return;started=true;$('intro').classList.add('hide');$('questions').classList.remove('hide');document.querySelector('.bottom').classList.remove('hide');interval=setInterval(tick,1000);render();});
$('prev').addEventListener('click',()=>{if(current>0){current--;render();}});
$('next').addEventListener('click',()=>{if(current<questions.length-1){current++;render();}});
$('submit').addEventListener('click',()=>submitTest(false));
$('home').addEventListener('click',showSubjects);
$('catalog').classList.add('hide');
loadCatalog().catch(error=>{$('testList').textContent='Tests load nahi ho paaye. Page refresh karein.';console.error(error);});
