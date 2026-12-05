import * as THREE from "three";
import { QUESTIONS } from "./questions.js";

const $ = (id) => document.getElementById(id);
const screens = ["homeScreen","gameScreen","resultScreen","rankingScreen","reviewScreen"];
let deck = [], current = 0, score = 0, lives = 3, correct = 0, wrong = 0;
let timer = 20, timerId = null, locked = false, soundOn = true, audioCtx = null;
let answersLog = [], lastScreen = "homeScreen", hintUsed = false;

function showScreen(id){
  screens.forEach(s => $(s).classList.toggle("active",s===id));
  lastScreen = id;
}
function shuffle(arr){ const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function playTone(freq=180,duration=.12,type="triangle",volume=.035){
  if(!soundOn) return;
  try{
    audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
    const osc=audioCtx.createOscillator(), gain=audioCtx.createGain();
    osc.type=type; osc.frequency.setValueAtTime(freq,audioCtx.currentTime);
    gain.gain.setValueAtTime(volume,audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);
    osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+duration);
  }catch(e){}
}
function soundCorrect(){playTone(520,.1,"sine");setTimeout(()=>playTone(740,.16,"sine"),90);}
function soundWrong(){playTone(110,.24,"sawtooth",.045);setTimeout(()=>playTone(75,.2,"sawtooth",.025),100);}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
function difficultyName(n){return ["","FÁCIL","INTERMEDIÁRIA","EXTREMA"][n]||"EXTREMA";}
function pointsFor(q){return q.difficulty===1?100:q.difficulty===2?200:300;}

function startGame(){
  clearInterval(timerId);
  deck = shuffle(QUESTIONS).slice(0,15);
  // Organiza a dificuldade em progressão sem repetir a mesma sequência de categorias.
  deck.sort((a,b)=>a.difficulty-b.difficulty);
  deck = deck.map((q)=>({...q, options:shuffle(q.a.map((label,index)=>({label,correct:index===q.correct})))}));
  current=0;score=0;lives=3;correct=0;wrong=0;answersLog=[];showScreen("gameScreen");renderQuestion();
}
function renderQuestion(){
  clearInterval(timerId);locked=false;hintUsed=false;
  const q=deck[current];
  $("levelName").textContent=`ROUND ${String(Math.floor(current/5)+1).padStart(2,"0")} // ${current<5?"OLD SCHOOL":current<10?"EXTREME TERRITORY":"UNDERGROUND ELITE"}`;
  $("scoreValue").textContent=String(score).padStart(4,"0");
  $("livesValue").textContent="♥ ".repeat(lives).trim()||"—";
  $("questionCounter").textContent=`PERGUNTA ${String(current+1).padStart(2,"0")} / 15`;
  $("categoryLabel").textContent=q.category;
  $("difficultyLabel").textContent=difficultyName(q.difficulty);
  $("questionText").textContent=q.q;
  $("progressBar").style.width=`${(current/15)*100}%`;
  $("feedbackBox").className="feedback-box";$("feedbackBox").textContent="";
  $("nextButton").disabled=true;$("nextButton").textContent=current===14?"VER RESULTADO ▶":"PRÓXIMA ▶";
  $("hintButton").disabled=false;
  const grid=$("answerGrid");grid.innerHTML="";
  q.options.forEach((opt,i)=>{
    const b=document.createElement("button");b.className="answer-button";
    b.innerHTML=`<span class="letter">${String.fromCharCode(65+i)}</span><span></span>`;
    b.querySelector("span:last-child").textContent=opt.label;
    b.addEventListener("click",()=>chooseAnswer(i));
    grid.appendChild(b);
  });
  timer=20;$("timerValue").textContent=timer;
  timerId=setInterval(()=>{
    timer--;$("timerValue").textContent=timer;
    if(timer<=5){$("timerValue").style.color="#ef3340";playTone(260,.045,"square",.012);}
    if(timer<=0){clearInterval(timerId);chooseAnswer(-1);}
  },1000);
}
function chooseAnswer(index){
  if(locked)return;
  locked=true;clearInterval(timerId);
  const q=deck[current], buttons=[...$("answerGrid").querySelectorAll("button")];
  const selected=index>=0?q.options[index]:null;
  const isCorrect=!!selected?.correct;
  buttons.forEach((b,i)=>{
    b.disabled=true;
    if(q.options[i].correct)b.classList.add("correct");
    else if(i===index)b.classList.add("wrong");
  });
  if(isCorrect){
    const base=pointsFor(q);
    const timeBonus=Math.max(0,timer)*5;
    const hintPenalty=hintUsed?Math.floor(base*.25):0;
    const gained=Math.max(25,base+timeBonus-hintPenalty);
    score+=gained;correct++;soundCorrect();
    $("feedbackBox").className="feedback-box visible good";
    $("feedbackBox").innerHTML=`<strong>RESPOSTA CORRETA · +${gained} PTS</strong><br>${q.explanation}`;
  }else{
    lives--;wrong++;soundWrong();
    const chosen=selected?selected.label:"Tempo esgotado";
    $("feedbackBox").className="feedback-box visible";
    $("feedbackBox").innerHTML=`<strong>${index<0?"TEMPO ESGOTADO":"RESPOSTA INCORRETA"}</strong><br>Resposta correta: <strong>${q.options.find(o=>o.correct).label}</strong>. ${q.explanation}`;
    $("livesValue").textContent="♥ ".repeat(lives).trim()||"—";
  }
  $("scoreValue").textContent=String(score).padStart(4,"0");
  $("timerValue").style.color="";
  answersLog.push({question:q.q,category:q.category,chosen:selected?.label||"Tempo esgotado",answer:q.options.find(o=>o.correct).label,correct:isCorrect,explanation:q.explanation});
  $("nextButton").disabled=false;
  if(lives<=0){$("nextButton").textContent="FIM DE JOGO ▶";}
}
function nextQuestion(){
  if(!locked)return;
  if(lives<=0||current===14){finishGame();return;}
  current++;renderQuestion();
}
function finishGame(){
  clearInterval(timerId);showScreen("resultScreen");
  $("finalScore").textContent=String(score).padStart(4,"0");
  $("correctCount").textContent=correct;$("wrongCount").textContent=wrong;
  $("accuracyValue").textContent=`${Math.round(correct/Math.max(1,correct+wrong)*100)}%`;
  $("resultTitle").textContent=lives<=0?"FIM DA LINHA":"SUA MARCA NO UNDERGROUND";
  $("resultMessage").textContent=score>=2500?"Conhecimento brutal. Você domina os corredores do underground.":score>=1400?"Boa campanha. Seu conhecimento extremo está em evolução.":"O underground ainda guarda segredos. Estude os clássicos e volte mais forte.";
  saveScore();
}
function saveScore(){
  const scores=JSON.parse(localStorage.getItem("dmq_scores")||"[]");
  scores.push({score,correct,wrong,date:new Date().toLocaleDateString("pt-BR")});
  scores.sort((a,b)=>b.score-a.score);
  localStorage.setItem("dmq_scores",JSON.stringify(scores.slice(0,10)));
}
function showRanking(){
  const scores=JSON.parse(localStorage.getItem("dmq_scores")||"[]");
  const list=$("rankingList");list.innerHTML="";
  if(!scores.length){list.innerHTML='<p class="intro">Nenhum resultado registrado. Inicie uma partida para entrar no ranking.</p>';}
  scores.forEach((s,i)=>{
    const row=document.createElement("div");row.className="rank-row";
    row.innerHTML=`<span class="rank-position">#${i+1}</span><span><span class="rank-name">PLAYER ${String(i+1).padStart(2,"0")}</span><br><span class="rank-date">${s.date} · ${s.correct} ACERTOS</span></span><strong class="rank-score">${s.score}</strong>`;
    list.appendChild(row);
  });
  showScreen("rankingScreen");
}
function showReview(){
  const list=$("reviewList");list.innerHTML="";
  const errors=answersLog.filter(a=>!a.correct);
  if(!errors.length){list.innerHTML='<p class="intro">Nenhum erro nesta partida. Execução impecável.</p>';}
  errors.forEach((a,i)=>{
    const item=document.createElement("article");item.className="review-item";
    const h=document.createElement("h3");h.textContent=`${i+1}. ${a.question}`;
    const p1=document.createElement("p");p1.className="wrong-answer";p1.textContent=`Sua resposta: ${a.chosen}`;
    const p2=document.createElement("p");p2.className="right";p2.textContent=`Resposta correta: ${a.answer}`;
    const p3=document.createElement("p");p3.textContent=a.explanation;
    item.append(h,p1,p2,p3);list.appendChild(item);
  });
  showScreen("reviewScreen");
}
$("startButton").addEventListener("click",startGame);
$("nextButton").addEventListener("click",nextQuestion);
$("rankingButton").addEventListener("click",showRanking);
$("rankingBackButton").addEventListener("click",()=>showScreen("homeScreen"));
$("playAgainButton").addEventListener("click",startGame);
$("homeButton").addEventListener("click",()=>showScreen("homeScreen"));
$("reviewButton").addEventListener("click",showReview);
$("reviewBackButton").addEventListener("click",()=>showScreen("resultScreen"));
$("soundToggle").addEventListener("click",()=>{soundOn=!soundOn;$("soundToggle").textContent=soundOn?"♫":"♪";toast(soundOn?"Efeitos sonoros ativados":"Efeitos sonoros desativados");if(soundOn)playTone(500,.1);});
$("hintButton").addEventListener("click",()=>{
  if(hintUsed||locked)return;hintUsed=true;
  const q=deck[current];
  $("feedbackBox").className="feedback-box visible";
  $("feedbackBox").textContent=`DICA: pense no contexto histórico da categoria ${q.category.toLowerCase()}. Usar a dica reduz a pontuação do acerto.`;
  $("hintButton").disabled=true;
});

// Cenário Three.js: partículas, anéis e geometria metálica abstrata.
function initScene(){
  const host=$("scene");if(!host)return;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,100);
  camera.position.set(0,0,15);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
  host.appendChild(renderer.domElement);
  const group=new THREE.Group();scene.add(group);
  const torusMat=new THREE.MeshBasicMaterial({color:0x8d1824,wireframe:true,transparent:true,opacity:.22});
  for(let i=0;i<4;i++){
    const torus=new THREE.Mesh(new THREE.TorusGeometry(3.5+i*.8,.012,8,120),torusMat);
    torus.rotation.set(i*.4,i*.7,i*.25);group.add(torus);
  }
  const geo=new THREE.BufferGeometry(),count=750,positions=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    positions[i*3]=(Math.random()-.5)*35;
    positions[i*3+1]=(Math.random()-.5)*22;
    positions[i*3+2]=(Math.random()-.5)*25;
  }
  geo.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const particles=new THREE.Points(geo,new THREE.PointsMaterial({color:0xb7a9a9,size:.025,transparent:true,opacity:.55}));
  scene.add(particles);
  const clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);const t=clock.getElapsedTime();
    group.rotation.x=Math.sin(t*.08)*.18;group.rotation.y=t*.025;
    particles.rotation.y=t*.006;particles.rotation.x=Math.sin(t*.05)*.025;
    renderer.render(scene,camera);
  }animate();
  addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
}
initScene();
