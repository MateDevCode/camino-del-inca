/* ==========================================================
   game.js — Versión A+ final
   Camino a Machu Picchu — Desafío del Dios Sol
   ========================================================== */

/* ----------------------------------------------------------
   1. CONFIGURACIÓN — PERSONAJES Y SPRITES
   ---------------------------------------------------------- */
const personajes = [
  {name:"Chasky Mensajero", intro:"¡Hijo del Qhapaq Ñan! Demuestra tu destreza.", portrait:"sprites/p1.png"},
  {name:"Tejedora Q’eros", intro:"Como los hilos, las figuras se entrelazan. Calcula con cuidado.", portrait:"sprites/p2.png"},
  {name:"Constructor Sacsayhuamán", intro:"Piedra por piedra se construye la perfección.", portrait:"sprites/p3.png"},
  {name:"Amauta Sabio", intro:"La sabiduría ilumina. Resuelve con temple.", portrait:"sprites/p4.png"},
  {name:"Sacerdote del Sol", intro:"Inti observa tu cálculo… no falles.", portrait:"sprites/p5.png"},
  {name:"Arquera de la Niebla", intro:"Mi disparo es certero. Sé tan preciso como yo.", portrait:"sprites/p6.png"},
  {name:"Capitán Inca", intro:"La estrategia es tu mejor arma. Calcula sin prisa.", portrait:"sprites/p7.png"},
  {name:"Astrónomo del Coricancha", intro:"Las sombras revelan proporciones. Analiza bien.", portrait:"sprites/p8.png"},
  {name:"Gran Sapa Inca", intro:"Última prueba antes del templo sagrado. No falles.", portrait:"sprites/p9.png"}
];

/* ----------------------------------------------------------
   2. GENERADORES DE PROBLEMAS — SIEMPRE RESPUESTAS ENTERAS
   ---------------------------------------------------------- */
function R(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }

function genRect(){
  let a=R(2,12), b=R(2,12);
  return { q:`Calcula el área de un rectángulo de lados ${a} y ${b}`, ans:a*b };
}

function genTri(){
  let base=R(2,12), h=R(2,12);
  if((base*h) % 2 !== 0) h++; // asegurar entero
  return { q:`Calcula el área de un triángulo de base ${base} y altura ${h}`, ans:(base*h)/2 };
}

function genPerRect(){
  let a=R(2,12), b=R(2,12);
  return { q:`Calcula el perímetro de un rectángulo de lados ${a} y ${b}`, ans:2*(a+b) };
}

function genComp(){
  let h=R(2,6), w1=R(2,8), w2=R(2,8);
  return { q:`Calcula el área formada por rectángulos de altura ${h} y anchos ${w1} y ${w2}`, ans:h*w1 + h*w2 };
}

const gens = [genRect,genTri,genPerRect,genComp];

/* ----------------------------------------------------------
   3. PROBLEMAS PERSONALIZADOS (SEMANAL)
   ---------------------------------------------------------- */
/* 
   Para añadir tus problemas semanales:
   Agrega EXACTAMENTE 9 problemas de esta forma:

   customProblems = [
     { q:"Área de rectángulo de lados 8 y 9", ans:72 },
     { q:"Perímetro de cuadrado de lado 6", ans:24 },
     ...
   ];
*/
let customProblems = []; // ← tú los pondrás aquí

/* ----------------------------------------------------------
   4. ESTADO DEL JUEGO
   ---------------------------------------------------------- */
let problems = [];
let finalProblem = { q:"Calcula el área del rectángulo sagrado de lados 12 y 8", ans:96 };

let currentLevel = 0;
let totalPoints = 0;
let totalBonus = 0;
let inputAnswer = "";
let levelResults = [];
let timerId = null;
let startTime = 0;

const LEVELS = 9;
const LEVEL_TIME = 90;

/* ----------------------------------------------------------
   5. REFERENCIAS AL DOM
   ---------------------------------------------------------- */
const startScreen = document.getElementById("startScreen");
const gameRoot = document.getElementById("gameRoot");
const finalScreen = document.getElementById("finalScreen");

const startBtn = document.getElementById("startBtn");
const playAgainBtn = document.getElementById("playAgainBtn");

const levelTitle = document.getElementById("levelTitle");
const pointsUI = document.getElementById("points");
const timerUI = document.getElementById("timer");
const dialogueUI = document.getElementById("dialogue");
const problemText = document.getElementById("problemText");
const answerValue = document.getElementById("answerValue");
const keyboardEl = document.getElementById("keyboard");

const bossPortrait = document.getElementById("bossPortrait");
const bossName = document.getElementById("bossName");

const finalPoints = document.getElementById("finalPoints");
const finalBonusUI = document.getElementById("finalBonus");
const finalUnlock = document.getElementById("finalUnlock");
const finalProblems = document.getElementById("finalProblems");

const submitBtn = document.getElementById("submitBtn");
const hintBtn = document.getElementById("hintBtn");

/* ----------------------------------------------------------
   6. INICIO DEL JUEGO
   ---------------------------------------------------------- */
startBtn.onclick = ()=> {
  startScreen.classList.add("hidden");
  gameRoot.classList.remove("hidden");
  resetGameState();
  generateProblems();
  startLevel();
};

/* ----------------------------------------------------------
   7. GENERACIÓN DE PROBLEMAS NUEVOS
   ---------------------------------------------------------- */
function generateProblems(){
  problems = [];

  if(customProblems.length === 9){
    for(let p of customProblems){
      if(Number.isInteger(p.ans)) problems.push(p);
    }
  }

  let i=0;
  while(problems.length < 9){
    let p = gens[i % gens.length]();
    if(Number.isInteger(p.ans)) problems.push(p);
    i++;
  }
}

/* ----------------------------------------------------------
   8. CREAR TECLADO NUMÉRICO
   ---------------------------------------------------------- */
function buildKeyboard(){
  keyboardEl.innerHTML = "";
  const nums = [1,2,3,4,5,6,7,8,9,0];

  nums.forEach(n=>{
    const b = document.createElement("button");
    b.className = "key";
    b.textContent = n;
    b.onclick = ()=>{ inputAnswer+=n; answerValue.textContent=inputAnswer; };
    keyboardEl.appendChild(b);
  });

  const del = document.createElement("button");
  del.className = "key";
  del.textContent = "⌫";
  del.onclick = ()=>{ inputAnswer=inputAnswer.slice(0,-1); answerValue.textContent=inputAnswer; };
  keyboardEl.appendChild(del);

  const clr = document.createElement("button");
  clr.className = "key";
  clr.textContent = "C";
  clr.onclick = ()=>{ inputAnswer=""; answerValue.textContent=""; };
  keyboardEl.appendChild(clr);
}

/* ----------------------------------------------------------
   9. TIMER — tiempo 0 NO falla nivel
   ---------------------------------------------------------- */
function startTimer(){
  clearInterval(timerId);
  startTime = Date.now();
  timerUI.textContent = LEVEL_TIME;

  timerId = setInterval(()=>{
    let elapsed = Math.floor((Date.now()-startTime)/1000);
    let left = Math.max(0, LEVEL_TIME - elapsed);
    timerUI.textContent = left;

    if(left === 40){
      dialogueUI.textContent = "Quedan 40s, puedes pedir pista (-10pts)";
    }

    if(left <= 0){
      clearInterval(timerId);
      timerId = null;
    }

  },300);
}

/* ----------------------------------------------------------
   10. INICIAR NIVEL
   ---------------------------------------------------------- */
function startLevel(){
  inputAnswer="";
  answerValue.textContent="";

  if(currentLevel < LEVELS){
    let p = problems[currentLevel];
    let char = personajes[currentLevel];

    levelTitle.textContent = `Nivel ${currentLevel+1} — ${char.name}`;
    bossName.textContent = char.name;
    bossPortrait.style.backgroundImage = `url('${char.portrait}')`;

    problemText.textContent = p.q;
    dialogueUI.textContent = char.intro;

    buildKeyboard();
    startTimer();
    updateHUD();
  }

  else if(currentLevel === LEVELS){
    checkFinalUnlock();
  }

  else {
    showSummary();
  }
}

/* ----------------------------------------------------------
   11. SUBMIT DE RESPUESTA
   ---------------------------------------------------------- */
submitBtn.onclick = ()=> submitAnswer();

function submitAnswer(){
  let elapsed = Math.floor((Date.now()-startTime)/1000);
  let bonus = 0;

  if(currentLevel < LEVELS){
    let p = problems[currentLevel];
    let correct = (Number(inputAnswer) === p.ans);

    if(correct){
      bonus = computeBonus(elapsed);
      totalPoints += 50 + bonus;
      totalBonus += bonus;
      dialogueUI.textContent = `¡Correcto! +50 pts, Bonus: +${bonus}`;
    } else {
      dialogueUI.textContent = "Incorrecto, pero puedes seguir.";
    }

    levelResults.push({
      level: currentLevel+1,
      q: p.q,
      your: inputAnswer || "(vacío)",
      correct,
      pts: correct?50:0,
      bonus
    });

    currentLevel++;
    setTimeout(startLevel,800);
  }

  else {
    // FINAL ANSWER
    let correct = (Number(inputAnswer)===finalProblem.ans);

    levelResults.push({
      level: "Final",
      q: finalProblem.q,
      your: inputAnswer||"(vacío)",
      correct,
      pts: correct?50:0,
      bonus: 0
    });

    dialogueUI.textContent = correct
      ? "INTI: Digno heredero. Has superado el desafío."
      : "INTI: No fue suficiente esta vez.";

    setTimeout(showSummary,1200);
  }
}

/* ----------------------------------------------------------
   12. BONUS SEGÚN TIEMPO
   ---------------------------------------------------------- */
function computeBonus(el){
  if(el<=30) return 30;
  if(el<=60) return 20;
  if(el<=90) return 10;
  return 0;
}

/* ----------------------------------------------------------
   13. DESBLOQUEO DEL NIVEL FINAL
   ---------------------------------------------------------- */
function checkFinalUnlock(){
  let allCorrect = levelResults.length===9 && levelResults.every(r=>r.correct);
  let enoughBonus = totalBonus >= 50;

  if(allCorrect && enoughBonus){
    levelTitle.textContent = "Nivel 10 — INTI (Dios Sol)";
    bossName.textContent = "INTI";
    bossPortrait.style.backgroundImage = "url('sprites/inti_big.png')";
    problemText.textContent = finalProblem.q;

    inputAnswer="";
    answerValue.textContent="";
    buildKeyboard();

    dialogueUI.textContent = "INTI: Solo los dignos responden este desafío.";
    currentLevel = 10;
  }

  else showSummary();
}

/* ----------------------------------------------------------
   14. MOSTRAR RESUMEN FINAL
   ---------------------------------------------------------- */
function showSummary(){
  gameRoot.classList.add("hidden");
  finalScreen.classList.remove("hidden");

  finalPoints.textContent = `Puntos totales: ${totalPoints}`;
  finalBonusUI.textContent = `Bonus total: ${totalBonus}`;

  let unlocked = levelResults.length>=9 &&
                 levelResults.slice(0,9).every(r=>r.correct) &&
                 totalBonus >= 50;

  finalUnlock.textContent = unlocked
    ? "✔ Nivel Final desbloqueado"
    : "✘ Nivel Final NO desbloqueado";

  // oculta el final si NO se jugó
  let list = "<ul>";
  for(let r of levelResults){
    if(r.level==="Final" && !unlocked) continue; 
    list += `<li><b>Nivel ${r.level}:</b> ${r.q} — Resp: ${r.your} — Pts:${r.pts} — Bonus:${r.bonus}</li>`;
  }
  list += "</ul>";
  finalProblems.innerHTML = list;
}

/* ----------------------------------------------------------
   15. JUGAR OTRA VEZ
   ---------------------------------------------------------- */
playAgainBtn.onclick = ()=>{
  finalScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
};

/* ----------------------------------------------------------
   16. UTILIDADES
   ---------------------------------------------------------- */
function updateHUD(){
  pointsUI.textContent = `Puntos: ${totalPoints}`;
}

function resetGameState(){
  currentLevel = 0;
  totalPoints = 0;
  totalBonus = 0;
  levelResults = [];
  inputAnswer = "";
}
