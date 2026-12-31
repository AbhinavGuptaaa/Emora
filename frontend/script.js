'use strict';
const $ = selector => document.querySelector(selector);
const entry = $('#entry');
const form = $('#analyzer');
const result = $('#result');
const examples = {
  joy: 'I feel so happy and excited',
  sadness: 'I feel lonely and sad now that my best friend has moved away.',
  love: 'I love the way you remember all the little things about me.',
  anger: 'I am furious that they broke their promise again.',
  fear: 'I feel terrified walking down this dark street alone.',
  surprise: 'I was completely amazed when everyone jumped out to surprise me!'
};
const moods = Object.keys(examples);
const capitalize = name => name[0].toUpperCase() + name.slice(1);
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const percent = n => (n>0 && n<.0001) ? '<0.01%' :
  (n<1 && n>.99995) ? '>99.99%' : (100*n).toFixed(2) + '%';
const scrollToView = node => node.scrollIntoView({behavior:reduceMotion.matches?'instant':'smooth',block:'nearest'});
let records = [], current = null, pending = null, toastTimer, checkNumber = 0;

function message(text='', error=false) {
  $('#message').hidden = !text;
  $('#message').textContent = text;
  $('#message').classList.toggle('error',error);
}
function toast(text) {
  clearTimeout(toastTimer);
  $('#toast').hidden = false;
  $('#toast').textContent = text;
  toastTimer = setTimeout(()=>$('#toast').hidden=true,2450);
}
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#theme').innerHTML = icon(dark ? 'sun':'moon');
  $('#theme').setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode');
  $('meta[name="theme-color"]').content = dark ? '#110f20' : '#f7f6ff';
}
setTheme(document.documentElement.dataset.theme==='dark');
$('#theme').onclick = ()=>{
  setTheme(document.documentElement.dataset.theme!=='dark');
  try{localStorage.setItem('emora-theme',document.documentElement.dataset.theme)}catch{}
};

function setStatus(state) {
  $('#healthBtn').dataset.state = state;
  $('#healthBtn span').textContent = {
    online:'Model online', offline:'Offline · Retry', loading:'Checking model…', warming:'Model loading · Retry'
  }[state];
}
async function checkHealth(){
  const key = ++checkNumber;
  setStatus('loading');
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),60000);
  try{
    const response = await fetch('/health',{signal:controller.signal,cache:'no-store'});
    if(!response.ok) throw Error();
    const body = await response.json();
    if(key===checkNumber) setStatus(body.model_loaded===true?'online':'warming');
  }catch{
    if(key===checkNumber) setStatus('offline');
  }finally{clearTimeout(timer)}
}
$('#healthBtn').onclick = checkHealth;
window.addEventListener('online',checkHealth);
window.addEventListener('offline',()=>{checkNumber++;setStatus('offline')});
checkHealth();

function busy(state){
  form.classList.toggle('busy',state);
  form.setAttribute('aria-busy',String(state));
  $('.primary').disabled = state;
  $('.primary span').textContent = state?'Analyzing…':'Analyze emotion';
}
function resetResult(){
  if(pending){pending.abort();pending=null;busy(false)}
  current = null;
  result.hidden = true;
  $('.examples').hidden = false;
  $('#announcement').textContent = '';
  message();
  for(const el of document.querySelectorAll('.lit,.selected')) el.classList.remove('lit','selected');
}
function syncEditor(){
  $('#counter').textContent = entry.value.length.toLocaleString('en-US') + ' / 2,000';
  $('#clipboard').innerHTML = entry.value ? icon('close')+'Clear' : icon('paste')+'Paste';
}
function update(){
  resetResult();
  syncEditor();
  if(entry.value.trim().split(/\s+/).length > 50) message('Long text detected. The model only uses the first 50 tokens.');
}
function writeText(value){
  entry.value=value;
  update();
  entry.focus({preventScroll:true});
  entry.setSelectionRange(value.length,value.length);
}
entry.oninput = update;
entry.onkeydown = e=>{
  if((e.ctrlKey || e.metaKey) && e.key==='Enter' && !e.isComposing){
    e.preventDefault();
    if(!pending) form.requestSubmit();
  }
};
$('#clipboard').onclick = async ()=>{
  if(entry.value){writeText('');return}
  try{
    const value = await navigator.clipboard.readText();
    if(entry.value) return;
    if(!value) return message('Your clipboard is empty.',true);
    if(value.length>2000) return message('This text exceeds 2,000 characters. Paste a shorter passage.',true);
    writeText(value);
  }catch{
    entry.focus();
    message('Paste directly into the box with ⌘V, Ctrl+V or your device’s Paste command.');
  }
};
for(const mood of moods){
  const button = document.createElement('button');
  button.dataset.mood = mood;
  button.innerHTML = face(mood) + capitalize(mood);
  button.title = examples[mood];
  $('#chips').append(button);
  const toy = $('.toy.'+mood);
  button.onclick = toy.onclick = ()=>{
    writeText(examples[mood]);
    toy.classList.add('lit');
    button.classList.add('selected');
    if(innerWidth<=980) scrollToView(form);
  };
  button.onpointerenter = ()=>toy.classList.add('lit');
  button.onpointerleave = ()=>toy.classList.toggle('lit',button.classList.contains('selected') || current?.mood===mood);
}

function validateResponse(body, text){
  const scores = body.all_probabilities ?? body.all_probabilites;
  const validScore = x=>Number.isFinite(x) && x>=0 && x<=1;
  if(!moods.includes(body.predicted_emotion) || !validScore(body.confidence) ||
      !scores || !moods.every(m=>validScore(scores[m]))) {
    throw new Error('The server returned an incomplete prediction. Check /docs for the response fields.');
  }
  return {text, mood:body.predicted_emotion, score:body.confidence, scores};
}
function display(record,restored=false){
  current=record;
  const {mood,score,scores}=record;
  const title=capitalize(mood);
  $('#winner').innerHTML=face(mood);
  $('#resultTitle').textContent=title;
  $('#resultLabel').textContent=restored?'From history':'Top emotion';
  const confidence = $('.confidence strong');
  confidence.textContent=percent(score);
  if(!reduceMotion.matches){
    const start=performance.now();
    function countUp(now){
      if (current!==record) return;
      const progress=Math.max(0, Math.min((now-start)/840,1));
      confidence.textContent=percent(score*(1-Math.pow(1-progress,3)));
      if(progress<1) requestAnimationFrame(countUp);
    }
    requestAnimationFrame(countUp);
  }
  $('#bars').replaceChildren();
  const sorted=[...moods].sort((a,b)=>scores[b]-scores[a]);
  sorted.forEach((m,i)=>{
    const row=document.createElement('div');
    row.className='bar';
    row.dataset.mood=m;
    row.innerHTML='<span>'+face(m)+capitalize(m)+'</span><div><b></b></div><strong></strong>';
    row.querySelector('strong').textContent=percent(scores[m]);
    row.querySelector('b').style.width=(100*scores[m])+'%';
    row.querySelector('b').style.animationDelay=(.14+i*.07)+'s';
    $('#bars').append(row);
  });
  for(const t of orbit.querySelectorAll('.toy')) t.classList.toggle('lit',t.dataset.mood===mood);
  result.hidden=false;
  $('.examples').hidden=true;
  $('#announcement').textContent=title+' with '+percent(score)+' confidence.';
  requestAnimationFrame(()=>{if(!result.hidden){result.focus({preventScroll:true});scrollToView(result)}});
}

form.onsubmit = async e=>{
  e.preventDefault();
  if(pending) return;
  const text=entry.value.trim();
  if(!/[a-zA-Z]/.test(text)){
    entry.focus();
    return message('Enter an English sentence with at least one letter.',true);
  }
  resetResult();
  const ctrl=new AbortController();
  pending=ctrl;
  busy(true);
  const wait=setTimeout(()=>{if(pending===ctrl) message('Still waiting for the model. A sleeping server may take a minute to start.')},4500);
  const timeout=setTimeout(()=>ctrl.abort(),90000);
  try{
    const response=await fetch('/predict',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:ctrl.signal
    });
    if(pending!==ctrl) return;
    if(!response.ok){
      if(response.status===503){checkNumber++;setStatus('warming')}
      const errors={
        422:'The server couldn’t read this text. Try a shorter sentence in English.',
        503:'The model is still loading. Please try again in a moment.',
        429:'Too many requests. Wait a few seconds and try again.'
      };
      throw new Error(errors[response.status] || 'Prediction failed (HTTP '+response.status+'). Check the server and try again.');
    }
    const body=await response.json();
    if(pending!==ctrl) return;
    const record=validateResponse(body,text);
    records=[record,...records].slice(0,10);
    checkNumber++;
    setStatus('online');
    message();
    display(record);
  }catch(err){
    if(pending!==ctrl) return;
    if(err.name==='AbortError' || err instanceof TypeError){
      checkNumber++;
      setStatus('offline');
      message('Couldn’t reach the prediction server. Check your connection and try again.',true);
    }else if(err instanceof SyntaxError) message('Expected JSON from /predict. Check that FastAPI is running.',true);
    else message(err.message,true);
  }finally{
    clearTimeout(wait);clearTimeout(timeout);
    if(pending===ctrl){pending=null;busy(false)}
  }
};
$('#again').onclick=()=>{writeText('');scrollToView($('.intro'))};
$('#copyBtn').onclick=async ()=>{
  if(!current) return;
  const {mood,score,scores}=current;
  const report=['Emora • '+capitalize(mood)+' ('+percent(score)+')',...moods.map(m=>capitalize(m)+' '+percent(scores[m]))].join('\n');
  try{await navigator.clipboard.writeText(report);toast('Result copied')}
  catch{toast('Clipboard unavailable. Select the result to copy it.')}
};
function renderHistory(){
  $('#historyNote').textContent=records.length ? 'Select a result to reopen it. Only this tab’s last 10 results are kept.' : 'No results yet. Analyze some text to see it here.';
  $('#clearAll').hidden=!records.length;
  $('#records').replaceChildren();
  for(const record of records){
    const item=document.createElement('button');
    item.innerHTML=face(record.mood)+'<span>'+capitalize(record.mood)+' · '+percent(record.score)+'<small></small></span>'+icon('arrow');
    item.querySelector('small').textContent=record.text;
    item.onclick=()=>{
      $('#history').close();
      resetResult();
      entry.value=record.text;
      syncEditor();
      display(record,true);
    };
    $('#records').append(item);
  }
}
$('#aboutBtn').onclick=()=>$('#about').showModal();
$('#historyBtn').onclick=()=>{renderHistory();$('#history').showModal()};
$('#clearAll').onclick=()=>{records=[];renderHistory();$('#history [data-close]').focus()};
for(const d of document.querySelectorAll('dialog')){
  d.querySelector('[data-close]').onclick=()=>d.close();
  d.onclick=e=>{
    if(e.target!==d) return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) d.close();
  };
}
syncEditor();
