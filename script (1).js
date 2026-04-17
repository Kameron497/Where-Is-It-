// PLAY BUTTON
document.getElementById("playBtn").onclick = () => {
    document.getElementById("menu").style.display = "none"; // hide menu
    // start your game loop here if needed
};

// OPTIONS BUTTON (optional functionality)
document.getElementById("optionsBtn").onclick = () => {
    showMessage("Options menu coming soon");
};

// EXIT BUTTON
document.getElementById("exitBtn").onclick = () => {
    showMessage("did you really think you could leave?");
};
const canvas=document.getElementById("game")
const ctx=canvas.getContext("2d")

let keys={}
document.addEventListener("keydown",e=>keys[e.key.toLowerCase()]=true)
document.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false)
/* SANITY */
let sanity = 100

/* GAME STATE */
let inMiniGame=false
let activeMiniGame=null

/* WORLD */
let world={width:2000,height:2000}
let camera={x:2,y:2}

for(let i=0;i<40;i++){
  ctx.fillStyle="rgba(255,255,255,0.02)"
  ctx.fillRect(
    Math.random()*canvas.width,
    Math.random()*canvas.height,
    Math.random()*60,
    Math.random()*20
  )
}

let doors = [
  {x: 300, y: 1500, used: false, ending: "escape"},
  {x: 1800, y: 200, used: false, ending: "trap"},
  {x: 400, y: 1700, used: false, type: "hidden", ending: "void"},
  {x: 1700, y: 300, used: false, type: "hidden", ending: "loop"},
  {x: 1000, y: 1500, used: false, type: "true", ending: "true"}
];

let messageText = "";
let messageTimer = 0;

/* VOID DEATH ANIMATION */
let voidAnimation = false;
let voidTimer = 0;
let voidDoor = null;

let fiveObjectiveMessageShown = false;

let trueEndingAnimation = false;
let trueEndingTimer = 0;
let trueDoorRef = null;

/* PLAYER */
let player={x:300,y:300,speed:2,size:16}
let walkFrame = 0
let walkTimer = 0

/* ENEMY */
let enemy={x:100,y:100,speed:1.1,active:false}
if(enemy.active){
  let dist = Math.hypot(player.x-enemy.x, player.y-enemy.y)

  if(dist < 150){
    enemy.speed = 3
  } else {
    enemy.speed = 1.1
  }
}

/* OBJECTIVES */
let collected=0
let objectives=[
  {x:600,y:500,done:false,type:0},
  {x:1400,y:300,done:false,type:1},
  {x:1800,y:1200,done:false,type:2},
  {x:1000,y:700,done:false,type:3},
  {x:1200,y:1000,done:false,type:4},
  {x:1600,y:800,done:false,type:5}
]

function showMessage(text, duration=120){ // 120 frames ≈ 2 seconds at 60fps
  messageText = text;
  messageTimer = duration;
}

/* AUDIO */
let audioCtx=null
document.addEventListener("click",()=>{
  if(!audioCtx){
    audioCtx=new (window.AudioContext||window.webkitAudioContext)()
  }
  let ambientGain=null

function startAmbient(){
  if(!audioCtx) return

  let noise = audioCtx.createBufferSource()
  let buffer = audioCtx.createBuffer(1, 44100*2, 44100)
  let data = buffer.getChannelData(0)

  for(let i=0;i<data.length;i++){
    data[i] = Math.random()*2-1
  }

  noise.buffer = buffer
  noise.loop = true

  ambientGain = audioCtx.createGain()
  ambientGain.gain.value = 0.04

  noise.connect(ambientGain)
  ambientGain.connect(audioCtx.destination)
  noise.start()
}
document.addEventListener("click",()=>{
  if(!audioCtx){
    audioCtx=new (window.AudioContext||window.webkitAudioContext)()
    startAmbient()
  }
})
})

function playFootstep(){
  if(!audioCtx) return
  let osc=audioCtx.createOscillator()
  let gain=audioCtx.createGain()
  osc.frequency.value=80
  gain.gain.value=.03
  osc.connect(gain)
  gain.connect(audioCtx.destination)
  osc.start()
  osc.stop(audioCtx.currentTime+.04)
}

/* MINIGAME VARIABLES */
let spamCount=0
let timer=0
let target=Math.random()*45

/* ---------------- UPDATE ---------------- */
function update(){

  if(trueEndingAnimation){
  trueEndingTimer++;

  // stop player movement
  if(trueEndingTimer < 120){
    showMessage("THE DOOR OPENS...");
  }

  if(trueEndingTimer === 180){
    showMessage("IT WAS WATCHING YOU THE WHOLE TIME");
  }

  if(trueEndingTimer === 400){
     showMessage("you found the true ending")
  }

  if(trueEndingTimer > 900){
  
    location.reload();
  }

  return;
}

if(voidAnimation){
  voidTimer++;

  // pull player toward door
  let dx = voidDoor.x - player.x;
  let dy = voidDoor.y - player.y;
  let dist = Math.hypot(dx, dy);

  if(dist > 2){
    player.x += dx * 0.05;
    player.y += dy * 0.05;
  }

  // END animation after ~2.5 seconds
  if(voidTimer > 150){
    alert("oh.. your dead");
alert("forgot to mention about fake doors");
alert("ok then ENDING: VOID?...");
    location.reload();
  }

  return; // stops normal gameplay
}

  if(inMiniGame){
    runMiniGame()
    return
  }

if(messageTimer > 0){
  messageTimer--;
}

/* DOOR INTERACTION */
doors.forEach(d=>{
  let dist = Math.hypot(player.x - d.x, player.y - d.y);

  if(dist < 25 && keys["e"] && !d.used){

    // TRUE ENDING DOOR
    if(d.type === "true"){
      if(collected >= 5){
        d.used = true;
        trueEndingAnimation = true;
        trueEndingTimer = 0;
        trueDoorRef = d;
      } else {
        showMessage("...it won't open yet");
      }
      return;
    }

    // VOID DOOR
    if(d.ending === "void"){
      d.used = true;
      voidAnimation = true;
      voidTimer = 0;
      voidDoor = d;
      return;
    }

    // LOOP DOOR
    if(d.ending === "loop"){
      d.used = true;
      showMessage("YOU WALK THROUGH...");
      setTimeout(()=>showMessage("... AND FIND YOURSELF BACK AT THE START"), 2000);
      setTimeout(()=>showMessage("ENDING: ENDLESS LOOP"), 4000);
      setTimeout(()=>location.reload(), 5000);
      return;
    }

    // 🔒 ALL OTHER DOORS ARE LOCKED
    showMessage("It's locked...");
  }
});

  let moving=false
  if(keys["w"]){player.y-=player.speed;moving=true}
  if(keys["s"]){player.y+=player.speed;moving=true}
  if(keys["a"]){player.x-=player.speed;moving=true}
  if(keys["d"]){player.x+=player.speed;moving=true}

  if(moving && Math.random()<0.1) playFootstep()

if(enemy.active){
  let dist = Math.hypot(player.x-enemy.x, player.y-enemy.y)

  if(dist < 200){
    sanity -= 0.3
  } else {
    sanity += 0.07
  }

  sanity = Math.max(0, Math.min(100, sanity))
}


if(Math.random() < 0.001 && enemy.active){
  let whispers = [
    "TURN AROUND",
    "IT SEES YOU",
    "RUN",
    "YOU ARE NOT ALONE",
    "CAN YOU HHEAR IT",
    "WHERE IS IT"
  ]
  showMessage(whispers[Math.floor(Math.random()*whispers.length)])
}

// random teleport closer when not seen
if(enemy.active && Math.random() < 0.002){
  enemy.x = player.x + (Math.random()*500 - 300)
  enemy.y = player.y + (Math.random()*500 - 300)
}

if(enemy.active && Math.random() < 0.001){
  let osc = audioCtx.createOscillator()
  let gain = audioCtx.createGain()

  osc.frequency.value = 40 + Math.random()*40
  gain.gain.value = 0.01

  osc.connect(gain)
  gain.connect(audioCtx.destination)

  osc.start()
  osc.stop(audioCtx.currentTime + 0.2)
}

/* ---------------- ROOMS ---------------- */

// Room-specific objectives
let roomObjectives = {
  1: [
    {x:600,y:500,done:false,type:0},
    {x:1400,y:300,done:false,type:1},
    {x:1800,y:1200,done:false,type:2}
  ],
  2: [
    {x:500,y:400,done:false,type:3},
    {x:1200,y:800,done:false,type:4},
    {x:1600,y:600,done:false,type:5}
  ]
};

let currentRoom = 1; // start in Room 1


/* ---------------- FINISH MINI GAME ---------------- */
function finishMiniGame(){
  inMiniGame=false
  spamCount=0
  timer=0
  collected++
  document.getElementById("obj").textContent=collected

  // mark objective as done
  let objectives = roomObjectives[currentRoom]
  objectives.forEach(o=>{ if(o.done) return; if(o === activeMiniGame) o.done=true })

  // enemy activation
  if(collected===1) enemy.active=true

  if(collected === 5 && !fiveObjectiveMessageShown){
  fiveObjectiveMessageShown = true;
showMessage("You hear a clicking noise...");
setTimeout(()=>showMessage("maybe it was a door..."), 2000);
setTimeout(()=>showMessage("But which one?..."), 4000);
}
}

// WALK ANIMATION
if(moving){
  walkTimer++
  if(walkTimer > 10){
    walkFrame = (walkFrame + 1) % 2 // 2-frame animation
    walkTimer = 0
  }
}else{
  walkFrame = 0 // reset when idle
}
  /* camera */
  camera.x=player.x-canvas.width/2
  camera.y=player.y-canvas.height/2

  /* objectives trigger */
  objectives.forEach(o=>{
    if(!o.done){
      let d=Math.hypot(player.x-o.x,player.y-o.y)
      if(d<20 && keys["e"]){
        startMiniGame(o)
      }
    }
  })

  /* enemy */
  if(enemy.active){
    let dx=player.x-enemy.x
    let dy=player.y-enemy.y
    let dist=Math.hypot(dx,dy)
    if(dist>0){
      enemy.x+=dx/dist*enemy.speed
      enemy.y+=dy/dist*enemy.speed
    }
    if(dist<18){
      showMessage("THE ENTITY CAUGHT YOU")
      location.reload()
    }
  }
}

/* ---------------- MINIGAMES ---------------- */
function startMiniGame(objective){
  inMiniGame=true
  activeMiniGame=objective.type
  objective.done=true
  spamCount=0
  timer=0
  target=Math.random()*100
}

function runMiniGame(){
  timer++

  if(activeMiniGame===0){ // SPAM SPACE
    if(keys[" "]){spamCount++; keys[" "]=false}
    if(spamCount>=20) finishMiniGame()
  }
  if(activeMiniGame===1){ // STOP TIMER
    if(keys[" "]){
      if(Math.abs(timer-target)<1000) finishMiniGame()
      else failMiniGame()
    }
  }
  if(activeMiniGame===2){ // MEMORY W+A+D
    if(keys["w"] && keys["a"] && keys["d"]) finishMiniGame()
  }
  if(activeMiniGame===3){ // SPAM F
    if(keys["f"]){spamCount++; keys["f"]=false}
    if(spamCount>=25) finishMiniGame()
  }
  if(activeMiniGame===4){ // ARROW UP + DOWN
    if(keys["arrowup"] && keys["arrowdown"]) finishMiniGame()
  }
  if(activeMiniGame===5){ // Q+E
    if(keys["q"] && keys["e"]) finishMiniGame()
  }
}

/* ---------------- FINISH / FAIL ---------------- */
function finishMiniGame(){
  inMiniGame=false
  spamCount=0
  timer=0
  collected++
  document.getElementById("obj").textContent=collected
  if(collected===1) enemy.active=true
  if(collected>=6){
    showMessage("Find the correct door.. Good luck")
  
  }
}

function failMiniGame(){
  inMiniGame=false
  spamCount=0
  timer=0
}

/* Draw */
function draw(){
  ctx.fillStyle="#0a0a0a"
  ctx.fillRect(0,0,canvas.width,canvas.height)

  ctx.save()
  ctx.translate(-camera.x,-camera.y)

  ctx.fillStyle="#111"
  ctx.fillRect(0,0,world.width,world.height)

  /* objectives */
  objectives.forEach(o=>{
    if(!o.done){
      ctx.fillStyle="yellow"
      ctx.fillRect(o.x-6,o.y-6,12,12)
    }


    /* DRAW DOORS */
doors.forEach(d=>{
  ctx.fillStyle = d.used ? "#222" : "#00ffcc";
  ctx.fillRect(d.x - 10, d.y - 14, 20, 28);

  // slight glow
  ctx.fillStyle = "rgba(0,255,200,0.2)";
  ctx.fillRect(d.x - 15, d.y - 20, 30, 40);
});
  })
  

/* player (animated) */
ctx.fillStyle="00ffff"

// head
ctx.fillRect(player.x-3,player.y-10,6,6)

// body
ctx.fillRect(player.x-4,player.y-4,8,10)

// legs (animated)
if(walkFrame === 0){
  ctx.fillRect(player.x-4,player.y+6,3,6) // left forward
  ctx.fillRect(player.x+1,player.y+6,3,6) // right back
}else{
  ctx.fillRect(player.x-5,player.y+6,3,6) // left back
  ctx.fillRect(player.x+2,player.y+6,3,6) // right forward
}

/* MESSAGE ABOVE PLAYER */
if(messageTimer > 0){
  ctx.font = "14px monospace";
  ctx.textAlign = "center";

  // measure text width for background
  let textWidth = ctx.measureText(messageText).width;

  let x = player.x;
  let y = player.y - 20; // above head

  // background box
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(x - textWidth/2 - 6, y - 14, textWidth + 12, 18);

  // text
  ctx.fillStyle = Math.random() > 0.9 ? "#ff0000" : "#ffffff";
  ctx.fillText(messageText, x, y);
}

/* TRUE ENDING LIGHT ANIMATION */
if(trueEndingAnimation && trueDoorRef){

  let progress = trueEndingTimer / 300;

  // growing white light from door
  ctx.fillStyle = "rgba(255,255,255," + Math.min(1, progress) + ")";
  ctx.beginPath();
  ctx.arc(
    trueDoorRef.x - camera.x,
    trueDoorRef.y - camera.y,
    50 + progress * 800,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // screen wash (full white fade)
  if(progress > 0.5){
    ctx.fillStyle = "rgba(255,255,255," + (progress - 0.5) * 2 + ")";
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }
}

 /* TERRIFYING ENEMY */
if(enemy.active){

  let dist = Math.hypot(player.x - enemy.x, player.y - enemy.y)

  // glitch flicker
  let jitterX = (Math.random() - 0.5) * 6
  let jitterY = (Math.random() - 0.5) * 6

  // size grows when close
  let size = 12 + Math.max(0, 60 - dist) * 0.3

  // body (dark core)
  ctx.fillStyle = "#110000"
  ctx.fillRect(enemy.x - size/2 + jitterX, enemy.y - size/2 + jitterY, size, size)

  // outer glow / aura
  ctx.fillStyle = "rgba(255,0,0,0.2)"
  ctx.fillRect(enemy.x - size, enemy.y - size, size*2, size*2)

  // eyes (flickering)
  ctx.fillStyle = Math.random() > 0.5 ? "#ff0000" : "#ffffff"
  ctx.fillRect(enemy.x - 4 + jitterX, enemy.y - 2 + jitterY, 2, 2)
  ctx.fillRect(enemy.x + 2 + jitterX, enemy.y - 2 + jitterY, 2, 2)

  // mouth (glitching)
  if(Math.random() > 0.7){
    ctx.fillRect(enemy.x - 3 + jitterX, enemy.y + 3 + jitterY, 6, 2)
  }

  // creepy limbs (randomized)
  ctx.strokeStyle = "rgba(255,0,0,0.5)"
  ctx.lineWidth = 1

  for(let i=0;i<4;i++){
    ctx.beginPath()
    ctx.moveTo(enemy.x, enemy.y)

    let angle = Math.random() * Math.PI * 2
    let length = 10 + Math.random()*20

    ctx.lineTo(
      enemy.x + Math.cos(angle)*length,
      enemy.y + Math.sin(angle)*length
    )
    ctx.stroke()
  }

  // screen distortion when VERY close
  if(dist < 80){
    for(let i=0;i<10;i++){
      ctx.fillStyle="rgba(255,255,255,0.08)"
      ctx.fillRect(
        Math.random()*canvas.width,
        Math.random()*canvas.height,
        canvas.width,
        2
      )
    }
  }
}
/* VOID DOOR ANIMATION */
if(voidAnimation && voidDoor){

  let progress = voidTimer / 150;

  // door opening (growing darkness)
  ctx.fillStyle = "White";
  ctx.fillRect(
    voidDoor.x - 15 - progress*200,
    voidDoor.y - 20 - progress*300,
    30 + progress*400,
    40 + progress*600
  );

  // tentacles
  ctx.strokeStyle = "rgba(0,0,0,0.9)";
  ctx.lineWidth = 7;

  for(let i=0;i<6;i++){
    ctx.beginPath();

    let angle = (Math.PI*2/6)*i + progress*2;
    let length = 30 + Math.sin(voidTimer*0.2 + i)*20;

    ctx.moveTo(voidDoor.x, voidDoor.y);

    ctx.lineTo(
      player.x + Math.cos(angle)*length,
      player.y + Math.sin(angle)*length
    );

    ctx.stroke();
  }

  // dark pull effect on player
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(player.x-8, player.y-8, 16, 16);
}
  ctx.restore()
  if(sanity < 50){
  ctx.fillStyle = "rgba(255,0,0,"+(0.05+(50-sanity)/500)+")"
  ctx.fillRect(0,0,canvas.width,canvas.height)
}

if(sanity < 15){
  // random glitch lines
  for(let i=0;i<5;i++){
    ctx.fillStyle="rgba(255,255,255,0.1)"
    ctx.fillRect(
      Math.random()*canvas.width,
      Math.random()*canvas.height,
      canvas.width,
      2
    )
  }
}


  /* MINI GAME UI */
  if(inMiniGame){
    ctx.fillStyle="black"
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.fillStyle="white"
    ctx.font="30px monospace"

    switch(activeMiniGame){
      case 0: ctx.fillText("SPAM SPACE!",300,250); ctx.fillText(spamCount+"/20",350,300); break;
      case 1: ctx.fillText("STOP THE TIMER",280,250); ctx.fillText(timer.toFixed(0),360,300); break;
      case 2: ctx.fillText("PRESS W+A+D",270,250); break;
      case 3: ctx.fillText("SPAM F!",300,250); ctx.fillText(spamCount+"/25",350,300); break;
      case 4: ctx.fillText("PRESS UP + DOWN",270,250); break;
      case 5: ctx.fillText("PRESS Q + E",300,250); break;
    }
  }
}

/* LOOP */
function loop(){
  update()
  draw()
  requestAnimationFrame(loop)
}
loop()
