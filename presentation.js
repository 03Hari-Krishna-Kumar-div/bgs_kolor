/* ===== SCENE CONFIGURATION ===== */
var scenes = [
  {id:'title',                x:0,      y:0,     z:0.9,  r:0,   d:2.2, label:'THE HUMAN QUESTION'},
  {id:'salary',               x:1200,   y:300,   z:1.1,  r:-2,  d:1.6},
  {id:'value',                x:2000,   y:0,     z:0.95, r:2,   d:1.4},
  {id:'human-limits',         x:3200,   y:-600,  z:0.9,  r:0,   d:1.8, label:'HUMAN LIMITS'},
  {id:'bottleneck',           x:4200,   y:-400,  z:0.9,  r:0,   d:1.4},
  {id:'asking-judging-acting',x:4800,   y:-800,  z:0.85, r:0,   d:1.5},
  {id:'will-ai-take',         x:1800,   y:1800,  z:0.85, r:0,   d:1.6, label:'AI & JOBS'},
  {id:'worried-overconfident',x:1200,   y:2400,  z:0.6,  r:-3,  d:1.5},
  {id:'wrong-question',       x:2200,   y:2700,  z:0.8,  r:2,   d:1.3},
  {id:'which-part-cheap',     x:2800,   y:2000,  z:1.2,  r:0,   d:2.0},
  {id:'rs-5000',              x:4500,   y:2000,  z:1.2,  r:0,   d:1.2, label:'LIVE CHALLENGE'},
  {id:'7-days',               x:4200,   y:2600,  z:1.2,  r:3,   d:1.2},
  {id:'rs-1000',              x:4800,   y:2600,  z:1.2,  r:-3,  d:1.2},
  {id:'challenge-overview',   x:4500,   y:2300,  z:0.55, r:0,   d:1.6},
  {id:'nouns',                x:5800,   y:100,   z:0.85, r:0,   d:1.3, label:'EXECUTION'},
  {id:'questions',            x:6600,   y:100,   z:0.85, r:2,   d:1.4},
  {id:'execution-quote',      x:6200,   y:600,   z:1.1,  r:0,   d:1.5},
  {id:'generic-prompt',       x:-1200,  y:1400,  z:0.8,  r:0,   d:1.3, label:'AI DEMO'},
  {id:'contextual-prompt',    x:-400,   y:1400,  z:0.85, r:0,   d:1.5},
  {id:'what-changed',         x:-800,   y:2000,  z:0.65, r:0,   d:1.4},
  {id:'direction-missing',    x:-800,   y:2500,  z:1.2,  r:0,   d:2.0},
  {id:'ai-ecosystem',         x:-2500,  y:-800,  z:0.4,  r:0,   d:2.0, label:'AI ECOSYSTEM'},
  {id:'ten-ten',              x:-2000,  y:-1400, z:0.8,  r:0,   d:1.5},
  {id:'ai-design',            x:-1800,  y:-500,  z:1.3,  r:0,   d:1.3},
  {id:'opencode',             x:-1400,  y:-500,  z:1.3,  r:0,   d:1.3},
  {id:'multi-agent',          x:-1000,  y:-500,  z:1.3,  r:0,   d:1.3},
  {id:'cost-collapsing',      x:-2500,  y:100,   z:0.95, r:0,   d:1.6},
  {id:'risk-overview',        x:-3200,  y:2200,  z:0.75, r:0,   d:1.6, label:'DANGER'},
  {id:'one-x-ten-thousand',   x:-2600,  y:2800,  z:1.0,  r:0,   d:2.0},
  {id:'without-judgment',     x:-3000,  y:3400,  z:1.0,  r:0,   d:1.8},
  {id:'updates',              x:-3500,  y:-2000, z:0.55, r:0,   d:1.8, label:'FINAL QUESTION'},
  {id:'when-updated',         x:-3000,  y:-2400, z:1.2,  r:0,   d:2.5},
  {id:'final-message',        x:-500,   y:-2000, z:0.65, r:0,   d:1.8},
  {id:'choose-questions',     x:0,      y:-1500, z:1.0,  r:0,   d:2.0},
  {id:'thank-you',            x:200,    y:-1000, z:0.7,  r:0,   d:2.5}
];

/* ===== DOM REFS ===== */
var world = document.getElementById('world');
var viewport = document.getElementById('viewport');
var parallaxBack = document.getElementById('parallax-back');
var parallaxMid = document.getElementById('parallax-mid');
var particleCanvas = document.getElementById('particle-canvas');
var pCtx = particleCanvas.getContext('2d');
var progressFill = document.getElementById('progress-fill');
var zoneLabels = document.getElementById('zone-labels');
var hud = document.getElementById('hud');

/* ===== CAMERA STATE ===== */
var camera = { x: scenes[0].x, y: scenes[0].y, z: scenes[0].z, r: scenes[0].r || 0 };
var currentScene = 0;
var isAnimating = false;
var overviewActive = false;
var prevOverviewScene = 0;
var navigatorActive = false;
var particleActive = false;
var pRaf = null;
var particles = [];
var typewriterDone = false;
var sceneAnimations = {};
var connCanvas = null;
var connCtx = null;
var connDrawn = false;
var navVersion = 0;
var currentNavTimeline = null;
var originalFinalQuestionHTML = '';
var impactScenes = [6, 9, 10, 11, 12, 28, 31, 33, 34];
function isImpactScene(i) { return impactScenes.indexOf(i) >= 0; }

var chapters = [
  { label:'Introduction',       first:0,  count:3 },
  { label:'Human Limits',       first:3,  count:3 },
  { label:'The Wrong Question', first:6,  count:4 },
  { label:'Live Challenge',     first:10, count:4 },
  { label:'Execution',          first:14, count:3 },
  { label:'Prompt Engineering', first:17, count:4 },
  { label:'AI Ecosystem',       first:21, count:6 },
  { label:'Risks',              first:27, count:3 },
  { label:'Final Question',     first:30, count:2 },
  { label:'Closing',            first:32, count:3 }
];
function getChapterIndex(sceneIdx) {
  for (var i = chapters.length - 1; i >= 0; i--) { if (sceneIdx >= chapters[i].first) return i; }
  return 0;
}

/* ===== ORBIT HELPERS ===== */
function findOrbitEntry(node) {
  return OrbitController.findEntry(node);
}

/* ===== CAMERA ENGINE ===== */
function applyCameraTransform() {
  var vw = window.innerWidth;
  var vh = window.innerHeight;
  world.style.transform = 'translate3d('+(vw/2)+'px,'+(vh/2)+'px,0) scale('+camera.z+') rotate('+(camera.r||0)+'deg) translate3d('+(-camera.x)+'px,'+(-camera.y)+'px,0)';
  var pOffX = (camera.x) * 0.08;
  var pOffY = (camera.y) * 0.08;
  parallaxBack.style.transform = 'translate3d('+(-pOffX)+'px,'+(-pOffY)+'px,0)';
  var mOffX = (camera.x) * 0.25;
  var mOffY = (camera.y) * 0.25;
  parallaxMid.style.transform = 'translate3d('+(-mOffX)+'px,'+(-mOffY)+'px,0)';
}

/* ===== ECOSYSTEM CAMERA TARGET ===== */
function getSceneCameraTarget(index) {
  var s = scenes[index];
  if (index !== 21) return { x: s.x, y: s.y };
  var el = document.getElementById('scene-' + s.id);
  if (!el) return { x: s.x, y: s.y };
  var elements = [];
  var center = el.querySelector('.constellation-center');
  if (center) elements.push(center);
  var nodes = el.querySelectorAll('.tool-node');
  nodes.forEach(function(n) { elements.push(n); });
  var minL = Infinity, minT = Infinity, maxR = -Infinity, maxB = -Infinity;
  for (var i = 0; i < elements.length; i++) {
    var r = elements[i].getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    minL = Math.min(minL, r.left); minT = Math.min(minT, r.top);
    maxR = Math.max(maxR, r.right); maxB = Math.max(maxB, r.bottom);
  }
  if (minL === Infinity) return { x: s.x, y: s.y };
  var cCX = (minL + maxR) / 2, cCY = (minT + maxB) / 2;
  var vw = window.innerWidth, vh = window.innerHeight;
  return {
    x: (cCX - vw / 2) / camera.z + camera.x,
    y: (cCY - vh / 2) / camera.z + camera.y
  };
}

/* ===== SCENE STATE MANAGEMENT ===== */
function setActiveScene(index) {
  document.querySelectorAll('.scene').forEach(function(el) {
    el.classList.remove('is-active', 'is-entering', 'is-leaving');
    el.style.opacity = '';
  });
  var el = document.getElementById('scene-' + scenes[index].id);
  if (el) el.classList.add('is-active');
}

function goToScene(index, playEntrance) {
  if (index < 0 || index >= scenes.length) return;
  if (overviewActive) { exitOverview(); }
  if (currentNavTimeline) { currentNavTimeline.kill(); currentNavTimeline = null; }

  var fromIndex = currentScene;
  var fromEl = document.getElementById('scene-' + scenes[fromIndex].id);
  var targetEl = document.getElementById('scene-' + scenes[index].id);
  if (!fromEl || !targetEl) return;
  var navId = ++navVersion;

  // Clean stale states
  document.querySelectorAll('.scene').forEach(function(el) {
    el.classList.remove('is-entering', 'is-leaving');
  });

  triggerSceneLeave(fromIndex);

  // Measure content bounds BEFORE prepare (avoids GSAP entrance scale distorting rects)
  targetEl.classList.add('is-measuring');
  var bounds = getSceneContentBounds(targetEl);
  targetEl.classList.remove('is-measuring');

  // PREPARE target entrance state while still hidden
  prepareSceneForEnter(index);

  // Calculate safe zoom and camera target
  var s = scenes[index];
  var preferredZ = s.z;
  var finalZ = calculateSafeFitZoom(bounds.width, bounds.height, preferredZ);
  var camTarget = getSceneCameraTarget(index);

  var settled = false;
  var isEntrancePlayed = false;

  function entranceCallback() {
    if (navId !== navVersion) return;
    if (isEntrancePlayed) return;
    isEntrancePlayed = true;
    if (playEntrance !== false) { triggerSceneEnter(index); }
    else { forceSceneFinalState(index); }
  }

  function completeCallback() {
    if (navId !== navVersion) return;
    if (settled) return;
    settled = true;
    fromEl.classList.remove('is-leaving');
    targetEl.classList.remove('is-entering');
    setActiveScene(index);
    currentScene = index;
    currentNavTimeline = null;
    updateProgress();
  }

  if (playEntrance === false) {
    // Instant/final state — used by audit
    gsap.killTweensOf(camera);
    camera.x = camTarget.x; camera.y = camTarget.y; camera.z = finalZ; camera.r = s.r || 0;
    applyCameraTransform();
    fromEl.classList.remove('is-leaving');
    targetEl.classList.remove('is-entering');
    setActiveScene(index);
    currentScene = index;
    forceSceneFinalState(index);
    updateProgress();
    return;
  }

  var dur = reduceMotion ? 0.001 : (s.d || 1.5);

  // Mark states
  fromEl.classList.add('is-leaving');
  targetEl.classList.add('is-entering');

  currentNavTimeline = gsap.timeline({onComplete: completeCallback});

  // Departure fade: from scene over first 30%
  if (!reduceMotion) {
    currentNavTimeline.to(fromEl, {opacity:0, duration:dur*0.30, ease:'power2.in'}, 0);
  } else {
    gsap.set(fromEl, {opacity:0});
  }

  // Camera movement: full duration
  currentNavTimeline.to(camera, {
    x: camTarget.x, y: camTarget.y, z: finalZ, r: s.r || 0,
    duration: dur, ease: 'power3.inOut',
    onUpdate: applyCameraTransform
  }, 0);

  // Entrance trigger
  var entranceTime = reduceMotion ? 0 : (isImpactScene(index) ? dur : dur * 0.80);
  currentNavTimeline.addLabel('sceneEnter', entranceTime);
  currentNavTimeline.call(entranceCallback, null, 'sceneEnter');
}

function nextScene() { goToScene(currentScene + 1); }
function prevScene() { goToScene(currentScene - 1); }
function firstScene() { goToScene(0); }
function lastScene() { goToScene(scenes.length - 1); }

function updateProgress() {
  if (progressFill) {
    progressFill.style.width = ((currentScene + 1) / scenes.length * 100) + '%';
  }
}

/* ===== SCENE LIFECYCLE ===== */
function triggerSceneEnter(index) {
  var scene = scenes[index];
  var el = document.getElementById('scene-' + scene.id);
  if (!el) return;

  var fnName = 'enter_' + scene.id.replace(/-/g,'_');
  if (typeof window[fnName] === 'function') {
    window[fnName](el);
  } else {
    var children = el.querySelectorAll(':scope > .scene-inner > *');
    gsap.to(children, {opacity:1,y:0,duration:0.5,stagger:0.03,ease:'power2.out',delay:0.1});
  }

  if (particleScenes.indexOf(index) >= 0) { startParticles(); }
  else { stopParticles(); }

  if (index === 18) { startTypewriter(); }

  if (index === 31) {
    var fq = document.getElementById('final-question-text');
    if (fq) { animateWordFade(fq, 350); }
  }



}


function triggerSceneLeave(index) {
  var scene = scenes[index];
  var el = document.getElementById('scene-' + scene.id);
  if (particleScenes.indexOf(index) >= 0) { stopParticles(); }
  if (index === 21 && connCtx) { OrbitController.destroy(); connCtx.clearRect(0,0,connCanvas.width,connCanvas.height); connDrawn = false; }
}

var particleScenes = [0, 21];

/* ===== PREPARE SCENE ENTER (set initial states before visibility) ===== */
function resetTypewriter() {
  typewriterDone = false;
  var target = document.getElementById('typewriter-target');
  if (target) { target.innerHTML = ''; target.textContent = ''; }
}

function prepareSceneForEnter(index) {
  var el = document.getElementById('scene-' + scenes[index].id);
  if (!el) return;

  if (index === 18) { resetTypewriter(); }
  if (index === 21) {
    OrbitController.destroy();
    if (connCtx) { connCtx.clearRect(0,0,connCanvas.width,connCanvas.height); }
    connDrawn = false;
    document.querySelectorAll('#constellation .tool-node').forEach(function(n) {
      n.style.transform = ''; n.style.opacity = '';
    });
  }

  switch (scenes[index].id) {
    case 'title':
      gsap.set(el.querySelector('.title-pre'), {x:-40,opacity:0});
      gsap.set(el.querySelector('.title-main'), {scale:0.6,opacity:0});
      gsap.set(el.querySelector('.title-post'), {x:40,opacity:0});
      break;
    case 'salary':
      gsap.set(el.querySelector('.salary-number'), {scale:0.3,opacity:0});
      gsap.set(el.querySelector('.salary-question'), {y:20,opacity:0});
      break;
    case 'value':
      gsap.set(el.querySelector('.value-side-left'), {x:-30,opacity:0});
      gsap.set(el.querySelector('.value-side-right'), {x:30,opacity:0});
      break;
    case 'human-limits':
      gsap.set(el.querySelectorAll('.limit-band-item'), {scale:0.5,opacity:0});
      gsap.set(el.querySelector('.limit-breakout'), {scale:0.3,opacity:0,y:20});
      break;
    case 'bottleneck':
      gsap.set(el.querySelector('.portal-old'), {opacity:0});
      gsap.set(el.querySelectorAll('.portal-item'), {x:-30,opacity:0});
      break;
    case 'what-changed':
      gsap.set(el.querySelector('.concept-extract-lead'), {opacity:0});
      gsap.set(el.querySelectorAll('.concept-block'), {scale:0.5,opacity:0});
      break;
    case 'asking-judging-acting':
      gsap.set(el.querySelectorAll('.pillar-item'), {y:30,opacity:0});
      break;
    case 'worried-overconfident':
      gsap.set(el.querySelector('.worried-side'), {x:-200,opacity:0});
      gsap.set(el.querySelector('.over-side'), {x:200,opacity:0});
      break;
    case 'will-ai-take':
      gsap.set(el.querySelector('.giant-question'), {scale:0.6,opacity:0});
      break;
    case 'wrong-question':
      gsap.set(el.querySelector('.wrong-text'), {scale:2,opacity:0});
      gsap.set(el.querySelector('.wrong-lead'), {opacity:0});
      break;
    case 'which-part-cheap':
      gsap.set(el.querySelector('.cheap-main'), {scale:0.3,opacity:0});
      break;
    case 'rs-5000':
      gsap.set(el.querySelector('.boundary-number'), {scale:0.3,opacity:0});
      break;
    case '7-days':
      gsap.set(el.querySelector('.countdown-number'), {scale:0.3,opacity:0});
      gsap.set(el.querySelector('.countdown-bar-fill'), {width:'0%'});
      break;
    case 'rs-1000':
      gsap.set(el.querySelector('.target-number'), {scale:0.3,opacity:0});
      gsap.set(el.querySelector('.target-ring'), {scale:0,opacity:0});
      break;
    case 'challenge-overview':
      gsap.set(el.querySelectorAll('.challenge-pin'), {scale:0.4,opacity:0});
      gsap.set(el.querySelector('.challenge-question'), {y:20,opacity:0});
      break;
    case 'nouns':
      gsap.set(el.querySelectorAll('.chaos-word'), {scale:0.3,opacity:0});
      break;
    case 'questions':
      gsap.set(el.querySelectorAll('.order-question-item'), {x:20,opacity:0});
      break;
    case 'execution-quote':
      gsap.set(el.querySelector('.monumental-quote-text'), {scale:0.7,opacity:0});
      break;
    case 'generic-prompt':
      gsap.set(el.querySelector('.weak-interface'), {opacity:0});
      break;
    case 'direction-missing':
      gsap.set(el.querySelector('.direction-field'), {opacity:0});
      gsap.set(el.querySelector('.direction-arrow'), {width:'0%',opacity:0});
      gsap.set(el.querySelector('.direction-quotes'), {opacity:0});
      break;
    case 'ai-ecosystem':
      gsap.set(el.querySelectorAll('.tool-node'), {scale:0.3,opacity:0});
      gsap.set(el.querySelector('.constellation-center'), {scale:0.94,opacity:0});
      break;
    case 'ten-ten':
      gsap.set(el.querySelectorAll('.number-obj-value'), {scale:0.2,opacity:0});
      break;
    case 'ai-design': case 'opencode':
      gsap.set(el.querySelectorAll('.transform-box'), {scale:0.5,opacity:0});
      break;
    case 'multi-agent':
      gsap.set(el.querySelector('.agent-task-node'), {scale:0.5,opacity:0});
      gsap.set(el.querySelectorAll('.agent-sub-node'), {scale:0.3,opacity:0});
      gsap.set(el.querySelector('.agent-result'), {opacity:0});
      break;
    case 'cost-collapsing':
      gsap.set(el.querySelectorAll('.compression-layer'), {scaleY:1,opacity:0});
      break;
    case 'one-x-ten-thousand':
      gsap.set(el.querySelectorAll('.eq-part'), {scale:0.2,opacity:0});
      gsap.set(el.querySelector('.error-field'), {opacity:0});
      gsap.set(el.querySelector('.eq-caption'), {opacity:0});
      break;
    case 'risk-overview':
      gsap.set(el.querySelector('.threat-field-heading'), {scale:0.8,opacity:0});
      gsap.set(el.querySelectorAll('.threat-node'), {scale:0.3,opacity:0});
      break;
    case 'without-judgment':
      gsap.set(el.querySelector('.accelerated-risk-text'), {scale:0.5,opacity:0});
      break;
    case 'updates':
      gsap.set(el.querySelectorAll('.update-progress-fill'), {width:'0%'});
      gsap.set(el.querySelectorAll('.update-progress-label'), {y:10,opacity:0});
      break;
    case 'final-message':
      gsap.set(el.querySelectorAll('.final-reveal-p1,.final-reveal-p2'), {y:15,opacity:0});
      break;
    case 'when-updated':
      // Restore original authored HTML for fresh word-fade animation
      var fq = document.getElementById('final-question-text');
      if (fq && originalFinalQuestionHTML) { fq.innerHTML = originalFinalQuestionHTML; }
      break;
    case 'choose-questions':
      gsap.set(el.querySelector('.framework-intro'), {opacity:0});
      gsap.set(el.querySelectorAll('.framework-item'), {y:20,opacity:0});
      gsap.set(el.querySelector('.framework-capstone'), {y:15,opacity:0});
      break;

    case 'thank-you':
      gsap.set(el.querySelector('.thank-you-text'), {scale:0.92,opacity:0});
      break;
    default:
      gsap.set(el.querySelectorAll(':scope > .scene-inner > *'), {y:5,opacity:0});
      break;
  }
}

/* ===== SCENE CONTENT BOUNDS MEASUREMENT ===== */
function getSceneContentBounds(el) {
  var inner = el.querySelector('.scene-inner');
  if (!inner) return {width:600, height:400};

  var elements = [];

  // Scoped: AI ecosystem — measure semantic content only, not constellation border box
  if (el.id === 'scene-ai-ecosystem') {
    var centerEl = el.querySelector('.constellation-center');
    if (centerEl) elements.push(centerEl);
    var toolNodes = el.querySelectorAll('.tool-node');
    toolNodes.forEach(function(n) { elements.push(n); });
  } else {
    // 1. Direct children of .scene-inner (main content blocks)
    var children = inner.children;
    for (var i = 0; i < children.length; i++) {
      elements.push(children[i]);
    }

    // 2. Absolutely positioned .tool-node descendants that may overflow their parent
    var toolNodes = inner.querySelectorAll('.tool-node');
    for (var i = 0; i < toolNodes.length; i++) {
      if (elements.indexOf(toolNodes[i]) === -1) {
        elements.push(toolNodes[i]);
      }
    }
  }

  // 3. Temporarily neutralize GSAP entrance transforms on measured elements
  //    (scale affects getBoundingClientRect dimensions; translate/opacity do not)
  var scaleSaves = [];
  for (var i = 0; i < elements.length; i++) {
    var e = elements[i];
    var s = gsap.getProperty(e, 'scale');
    if (s !== undefined && Math.abs(s - 1) > 0.01) {
      scaleSaves.push({el:e, scale:s});
      gsap.set(e, {scale:1, overwrite:'auto'});
    }
  }

  // 4. Compute union bounding rect
  var minLeft = Infinity, minTop = Infinity;
  var maxRight = -Infinity, maxBottom = -Infinity;

  for (var i = 0; i < elements.length; i++) {
    var child = elements[i];
    var cs = getComputedStyle(child);
    if (cs.display === 'none') continue;
    var rect = child.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    minLeft = Math.min(minLeft, rect.left);
    minTop = Math.min(minTop, rect.top);
    maxRight = Math.max(maxRight, rect.right);
    maxBottom = Math.max(maxBottom, rect.bottom);
  }

  // 5. Restore GSAP entrance transforms
  for (var i = 0; i < scaleSaves.length; i++) {
    gsap.set(scaleSaves[i].el, {scale:scaleSaves[i].scale, overwrite:'auto'});
  }

  if (minLeft === Infinity) {
    return {width:inner.scrollWidth||600, height:inner.scrollHeight||400};
  }

  // Correct for camera transform (getBoundingClientRect includes camera zoom/translate)
  var currentZoom = camera.z || 1;
  var visualW = (maxRight - minLeft) / currentZoom;
  var visualH = (maxBottom - minTop) / currentZoom;

  return {width:visualW, height:visualH};
}

/* ===== SAFE-FIT ZOOM ===== */
function calculateSafeFitZoom(contentW, contentH, preferredZ) {
  var safeW = window.innerWidth * 0.88;
  var safeH = window.innerHeight * 0.80;
  var fitX = safeW / contentW;
  var fitY = safeH / contentH;
  var safeZ = Math.min(fitX, fitY);
  safeZ = Math.max(0.15, Math.min(2.5, safeZ));
  return Math.min(preferredZ, safeZ);
}

/* ===== FORCE FINAL SCENE STATE (for audit) ===== */
function forceSceneFinalState(index) {
  var el = document.getElementById('scene-' + scenes[index].id);
  if (!el) return;
  gsap.set(el.querySelectorAll('.title-pre,.title-main,.title-post'), {x:0,scale:1,opacity:1});
  gsap.set(el.querySelectorAll('.s-question,.giant-question'),       {scale:1,opacity:1});
  gsap.set(el.querySelectorAll('.limit-band-item'),   {scale:1,opacity:1});
  gsap.set(el.querySelector('.limit-breakout'),       {scale:1,opacity:1,y:0});
  gsap.set(el.querySelector('.portal-old'),           {opacity:0.3});
  gsap.set(el.querySelectorAll('.portal-item'),       {x:0,opacity:1});
  gsap.set(el.querySelectorAll('.pillar-item'),       {y:0,opacity:1});
  gsap.set(el.querySelector('.worried-side'),         {x:0,opacity:1});
  gsap.set(el.querySelector('.over-side'),            {x:0,opacity:1});
  gsap.set(el.querySelector('.wrong-text'),           {scale:1,opacity:1});
  gsap.set(el.querySelector('.wrong-lead'),           {opacity:1});
  gsap.set(el.querySelector('.cheap-main'),           {scale:1,opacity:1});
  gsap.set(el.querySelector('.salary-number'),        {scale:1,opacity:1});
  gsap.set(el.querySelector('.salary-question'),      {y:0,opacity:1});
  gsap.set(el.querySelector('.value-side-left'),      {x:0,opacity:1});
  gsap.set(el.querySelector('.value-side-right'),     {x:0,opacity:1});
  gsap.set(el.querySelector('.boundary-number'),      {scale:1,opacity:1});
  gsap.set(el.querySelector('.countdown-number'),     {scale:1,opacity:1});
  gsap.set(el.querySelector('.countdown-bar-fill'),   {width:'30%'});
  gsap.set(el.querySelector('.target-number'),        {scale:1,opacity:1});
  gsap.set(el.querySelector('.target-ring'),          {scale:1,opacity:1});
  gsap.set(el.querySelectorAll('.challenge-pin'),     {scale:1,opacity:1});
  gsap.set(el.querySelector('.challenge-question'),   {y:0,opacity:1});
  gsap.set(el.querySelectorAll('.chaos-word'),        {scale:1,opacity:0.35});
  gsap.set(el.querySelectorAll('.order-question-item'), {x:0,opacity:1});
  gsap.set(el.querySelector('.monumental-quote-text'), {scale:1,opacity:1});
  gsap.set(el.querySelector('.weak-interface'),       {opacity:1});
  gsap.set(el.querySelector('.concept-extract-lead'), {opacity:1});
  gsap.set(el.querySelectorAll('.concept-block'),     {scale:1,opacity:1});
  gsap.set(el.querySelector('.direction-field'),      {opacity:1});
  gsap.set(el.querySelector('.direction-arrow'),      {width:'60%',opacity:1});
  gsap.set(el.querySelector('.direction-quotes'),     {opacity:1});
  gsap.set(el.querySelectorAll('.tool-node'),        {scale:1,opacity:1});
  gsap.set(el.querySelector('.constellation-center'), {scale:1,opacity:1});
  gsap.set(el.querySelectorAll('.number-obj-value'), {scale:1,opacity:1});
  gsap.set(el.querySelectorAll('.transform-box'),    {scale:1,opacity:1});
  gsap.set(el.querySelector('.agent-task-node'),     {scale:1,opacity:1});
  gsap.set(el.querySelectorAll('.agent-sub-node'),   {scale:1,opacity:1});
  gsap.set(el.querySelector('.agent-result'),        {opacity:1});
  gsap.set(el.querySelectorAll('.compression-layer'), {scaleY:1,opacity:1});
  gsap.set(el.querySelectorAll('.eq-part'),          {scale:1,opacity:1});
  gsap.set(el.querySelector('.error-field'),         {opacity:1});
  gsap.set(el.querySelector('.eq-caption'),          {opacity:1});
  gsap.set(el.querySelector('.threat-field-heading'),{scale:1,opacity:1});
  gsap.set(el.querySelectorAll('.threat-node'),      {scale:1,opacity:1});
  gsap.set(el.querySelector('.accelerated-risk-text'),{scale:1,opacity:1});
  gsap.set(el.querySelectorAll('.update-progress-fill'), {width:'80%'});
  gsap.set(el.querySelectorAll('.update-progress-label'), {y:0,opacity:1});
  gsap.set(el.querySelectorAll('.final-reveal-p1,.final-reveal-p2'), {y:0,opacity:1});
  gsap.set(el.querySelector('.framework-intro'),     {opacity:1});
  gsap.set(el.querySelectorAll('.framework-item'),   {y:0,opacity:1});
  gsap.set(el.querySelector('.framework-capstone'),  {y:0,opacity:1});
  gsap.set(el.querySelector('.thank-you-text'),     {scale:1,opacity:1});
  gsap.set(el.querySelectorAll(':scope > .scene-inner > *'), {y:0,opacity:1});
  if (index === 18) {
    var target = document.getElementById('typewriter-target');
    if (target) {
      target.innerHTML = 'I am a college student in Karnataka with ₹5,000 and 7 days. Before suggesting, ask me questions one by one. Challenge my assumptions.';
      highlightContextKeywords();
      gsap.set(target.querySelectorAll('.context-highlight'), {opacity:1,scale:1});
    }
  }
  if (index === 31) {
    var fq = document.getElementById('final-question-text');
    if (fq) {
      // Ensure any word-fade spans are visible
      var wfSpans = fq.querySelectorAll('[data-wf="1"]');
      for (var si = 0; si < wfSpans.length; si++) { wfSpans[si].style.opacity = '1'; }
    }
  }
  if (index === 21 && !connDrawn) { drawConnections(); if(connDrawn) connDrawn = true; }
}

/* ===== SCENE ENTRY ANIMATIONS ===== */
function enter_title(el) {
  var pre = el.querySelector('.title-pre');
  var main = el.querySelector('.title-main');
  var post = el.querySelector('.title-post');
  if (pre) gsap.fromTo(pre, {x:-40,opacity:0}, {x:0,opacity:1,duration:0.8,ease:'power3.out',delay:0.1});
  if (main) gsap.fromTo(main, {scale:0.6,opacity:0}, {scale:1,opacity:1,duration:1.2,ease:'elastic.out(1,0.5)',delay:0.3});
  if (post) gsap.fromTo(post, {x:40,opacity:0}, {x:0,opacity:1,duration:0.8,ease:'power3.out',delay:0.7});
}

function enter_salary(el) {
  var num = el.querySelector('.salary-number');
  if (num) gsap.fromTo(num, {scale:0.3,opacity:0}, {scale:1,opacity:1,duration:1.2,ease:'elastic.out(1,0.5)',delay:0.1});
  var q = el.querySelector('.salary-question');
  if (q) gsap.fromTo(q, {y:20,opacity:0}, {y:0,opacity:1,duration:0.7,ease:'power2.out',delay:0.8});
}

function enter_value(el) {
  var left = el.querySelector('.value-side-left');
  var right = el.querySelector('.value-side-right');
  if (left) gsap.fromTo(left, {x:-30,opacity:0}, {x:0,opacity:1,duration:0.8,ease:'power3.out',delay:0.1});
  if (right) gsap.fromTo(right, {x:30,opacity:0}, {x:0,opacity:1,duration:0.8,ease:'power3.out',delay:0.5});
}

function enter_human_limits(el) {
  var items = el.querySelectorAll('.limit-band-item');
  gsap.fromTo(items, {scale:0.5,opacity:0}, {scale:1,opacity:1,duration:0.6,stagger:0.15,ease:'back.out(1.5)',delay:0.1});
  var breakout = el.querySelector('.limit-breakout');
  if (breakout) gsap.fromTo(breakout, {scale:0.3,opacity:0,y:20}, {scale:1,opacity:1,y:0,duration:1,ease:'elastic.out(1,0.4)',delay:0.6});
}

function enter_bottleneck(el) {
  var old = el.querySelector('.portal-old');
  var items = el.querySelectorAll('.portal-item');
  if (old) gsap.fromTo(old, {opacity:0}, {opacity:1,duration:0.6,delay:0.1,onComplete:function(){
    gsap.to(old, {opacity:0.3, duration:0.5, delay:0.5});
  }});
  gsap.fromTo(items, {x:-30,opacity:0}, {x:0,opacity:1,duration:0.7,stagger:0.2,ease:'power3.out',delay:0.6});
}

function enter_asking_judging_acting(el) {
  var items = el.querySelectorAll('.pillar-item');
  gsap.fromTo(items, {y:30,opacity:0}, {y:0,opacity:1,duration:0.7,stagger:0.2,ease:'power3.out',delay:0.1});
}

function enter_worried_overconfident(el) {
  var worried = el.querySelector('.worried-side');
  var over = el.querySelector('.over-side');
  if (worried) gsap.fromTo(worried, {x:-200,opacity:0}, {x:0,opacity:1,duration:1,ease:'power3.out',delay:0.2});
  if (over) gsap.fromTo(over, {x:200,opacity:0}, {x:0,opacity:1,duration:1,ease:'power3.out',delay:0.4});
}

function enter_will_ai_take(el) {
  var q = el.querySelector('.giant-question');
  if (q) gsap.fromTo(q, {scale:0.6,opacity:0}, {scale:1,opacity:1,duration:1.2,ease:'power3.out',delay:0.1});
}

function enter_wrong_question(el) {
  var lead = el.querySelector('.wrong-lead');
  var text = el.querySelector('.wrong-text');
  if (lead) gsap.fromTo(lead, {opacity:0}, {opacity:1,duration:0.5,delay:0.1});
  if (text) gsap.fromTo(text, {scale:2,opacity:0}, {scale:1,opacity:1,duration:0.9,ease:'power4.out',delay:0.4});
}

function enter_which_part_cheap(el) {
  var q = el.querySelector('.cheap-main');
  if (q) gsap.fromTo(q, {scale:0.3,opacity:0}, {scale:1,opacity:1,duration:1.2,ease:'elastic.out(1,0.5)',delay:0.1});
}

function enter_rs_5000(el) {
  var bn = el.querySelector('.boundary-number');
  if (bn) gsap.fromTo(bn, {scale:0.3,opacity:0}, {scale:1,opacity:1,duration:1.2,ease:'elastic.out(1,0.5)',delay:0.1});
}

function enter_7_days(el) {
  var num = el.querySelector('.countdown-number');
  if (num) gsap.fromTo(num, {scale:0.3,opacity:0}, {scale:1,opacity:1,duration:0.8,ease:'back.out(1.7)',delay:0.1});
  var bar = el.querySelector('.countdown-bar-fill');
  if (bar) gsap.to(bar, {width:'30%',duration:1.2,ease:'power2.out',delay:0.3});
}

function enter_rs_1000(el) {
  var ring = el.querySelector('.target-ring');
  if (ring) gsap.fromTo(ring, {scale:0,opacity:0}, {scale:1,opacity:1,duration:0.7,ease:'back.out(2)',delay:0.1});
  var num = el.querySelector('.target-number');
  if (num) gsap.fromTo(num, {scale:0.3,opacity:0}, {scale:1,opacity:1,duration:1,ease:'elastic.out(1,0.5)',delay:0.4});
}

function enter_challenge_overview(el) {
  var items = el.querySelectorAll('.challenge-pin');
  gsap.fromTo(items, {scale:0.4,opacity:0}, {scale:1,opacity:1,duration:0.6,stagger:0.2,ease:'back.out(1.7)',delay:0.1});
  var q = el.querySelector('.challenge-question');
  if (q) gsap.fromTo(q, {y:20,opacity:0}, {y:0,opacity:1,duration:0.8,ease:'power2.out',delay:0.8});
}

function enter_nouns(el) {
  var words = el.querySelectorAll('.chaos-word');
  gsap.fromTo(words, {scale:0.3,opacity:0}, {scale:1,opacity:function(i){return 0.2+Math.random()*0.3},duration:0.6,stagger:0.1,ease:'back.out(2)',delay:0.1});
}

function enter_questions(el) {
  var items = el.querySelectorAll('.order-question-item');
  gsap.fromTo(items, {x:20,opacity:0}, {x:0,opacity:1,duration:0.5,stagger:0.12,ease:'power2.out',delay:0.1});
}

function enter_execution_quote(el) {
  var qt = el.querySelector('.monumental-quote-text');
  if (qt) gsap.fromTo(qt, {scale:0.7,opacity:0}, {scale:1,opacity:1,duration:1.2,ease:'power3.out',delay:0.1});
}

function enter_generic_prompt(el) {
  var ui = el.querySelector('.weak-interface');
  if (ui) gsap.fromTo(ui, {opacity:0}, {opacity:1,duration:0.6,delay:0.1});
  var noise = el.querySelectorAll('.weak-noise-fragment');
  gsap.fromTo(noise, {opacity:0}, {opacity:0.15,duration:0.4,stagger:0.03,delay:0.4});
}

function enter_what_changed(el) {
  var lead = el.querySelector('.concept-extract-lead');
  var blocks = el.querySelectorAll('.concept-block');
  if (lead) gsap.fromTo(lead, {opacity:0}, {opacity:1,duration:0.5,delay:0.1});
  gsap.fromTo(blocks, {scale:0.5,opacity:0}, {scale:1,opacity:1,duration:0.6,stagger:0.15,ease:'back.out(1.7)',delay:0.4});
}

function enter_direction_missing(el) {
  var field = el.querySelector('.direction-field');
  if (field) gsap.fromTo(field, {opacity:0}, {opacity:1,duration:0.8,delay:0.1});
  var arrow = el.querySelector('.direction-arrow');
  if (arrow) gsap.fromTo(arrow, {width:'0%',opacity:0}, {width:'60%',opacity:1,duration:1.2,ease:'power3.out',delay:0.6});
  var quotes = el.querySelector('.direction-quotes');
  if (quotes) gsap.fromTo(quotes, {opacity:0}, {opacity:1,duration:0.6,delay:1.2});
}

function enter_ai_ecosystem(el) {
  var center = el.querySelector('.constellation-center');
  var nodes = el.querySelectorAll('.tool-node');
  var tl = gsap.timeline();

  if (center) {
    tl.fromTo(center, {scale:0.94,opacity:0}, {scale:1,opacity:1,duration:0.7,ease:'power2.out'}, 0);
  }
  tl.set(nodes, {xPercent:-50, yPercent:-50}, 0);
  tl.fromTo(nodes, {scale:0.3,opacity:0}, {scale:1,opacity:1,duration:0.55,stagger:0.08,ease:'back.out(1.5)',delay:0.25}, 0);
  tl.call(function() { drawConnections(); }, [], '+=0.7');

  if (!reduceMotion) {
    tl.call(function() {
      nodes.forEach(function(node) {
        gsap.killTweensOf(node);
        var icon = node.querySelector('.tn-icon');
        if (icon) gsap.killTweensOf(icon);
      });
      OrbitController.initialize(nodes);
    });

    tl.add(OrbitController.playIntro(), '+=0.2');

    tl.call(function() {
      OrbitController.start();
    }, [], '+=0.6');
  }
}

/* ===== ORBITAL ENGINE (single-orbit) ===== */
var OrbitController = {
  data: null,
  running: false,
  rafId: null,
  lastTime: 0,
  radius: 0,
  speed: 0,
  globalAngle: 0,
  paused: false,

  initialize: function(nodes) {
    this.destroy();
    var container = document.getElementById('constellation');
    this.radius = Math.min(container.offsetWidth, container.offsetHeight) * 0.35;
    this.speed = (2 * Math.PI) / (40 * 1000);
    this.globalAngle = 0;
    this.paused = false;

    var spacing = (2 * Math.PI) / nodes.length;
    this.data = [];
    var self = this;
    Array.from(nodes).forEach(function(node, idx) {
      var origL = parseFloat(node.style.left) || 0;
      var origT = parseFloat(node.style.top) || 0;
      self.data.push({
        node: node,
        toolId: node.getAttribute('data-tool'),
        origX: origL,
        origY: origT,
        angle: idx * spacing,
        hovered: false
      });
    });
  },

  playIntro: function() {
    var tl = gsap.timeline();
    var self = this;
    this.data.forEach(function(m) {
      var x = self.radius * Math.cos(m.angle);
      var y = self.radius * Math.sin(m.angle);
      tl.to(m.node, {
        x: x,
        y: y,
        ease: 'power2.out',
        duration: 0.6
      }, 0);
    });
    return tl;
  },

  start: function() {
    if (this.running) return;
    this.data.forEach(function(m) {
      gsap.killTweensOf(m.node, 'x,y,opacity');
    });
    this.running = true;
    this.lastTime = 0;
    var self = this;
    this.rafId = requestAnimationFrame(function loop(t) { self.update(t); });
  },

  update: function(now) {
    if (!this.running) return;
    if (!this.lastTime) this.lastTime = now;
    var dt = now - this.lastTime;
    this.lastTime = now;

    if (!this.paused) {
      this.globalAngle += this.speed * dt;
    }

    for (var i = 0; i < this.data.length; i++) {
      var m = this.data[i];
      var a = m.angle + this.globalAngle;
      var x = this.radius * Math.cos(a);
      var y = this.radius * Math.sin(a);
      var sc = m.hovered ? 1.08 : 1;
      m.node.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%, -50%) scale(' + sc + ')';
    }
    updateConnections();
    var self = this;
    this.rafId = requestAnimationFrame(function loop(t) { self.update(t); });
  },

  pause: function(node) {
    var entry = this.findEntry(node);
    if (!entry) return;
    entry.hovered = true;
    this.paused = true;
  },

  resume: function(node) {
    var entry = this.findEntry(node);
    if (!entry) return;
    entry.hovered = false;
    this.paused = false;
    for (var i = 0; i < this.data.length; i++) {
      if (this.data[i].hovered) {
        this.paused = true;
        break;
      }
    }
  },

  destroy: function() {
    this.running = false;
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
    this.lastTime = 0;
    if (this.data) {
      this.data.forEach(function(m) {
        gsap.killTweensOf(m.node);
        m.node.style.transform = '';
        m.node.style.opacity = '';
        m.node.style.left = (m.origX !== null && m.origX !== undefined) ? m.origX + 'px' : '';
        m.node.style.top = (m.origY !== null && m.origY !== undefined) ? m.origY + 'px' : '';
      });
    }
    this.data = null;
  },

  findEntry: function(node) {
    if (!this.data) return null;
    for (var i = 0; i < this.data.length; i++) {
      if (this.data[i].node === node) return this.data[i];
    }
    return null;
  }
};

function updateConnections() {
  var container = document.getElementById('constellation');
  if (!container) return;
  var canvas = document.getElementById('connections-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var cr = container.getBoundingClientRect();
  canvas.width = container.offsetWidth || 900;
  canvas.height = container.offsetHeight || 650;
  var toolEls = container.querySelectorAll('.tool-node');
  var toolColors = {
    'opencode':     {r:34,  g:211, b:238},
    'ollama':       {r:139, g:92,  b:246},
    'n8n':          {r:249, g:115, b:22},
    'crewai':       {r:236, g:72,  b:153},
    'comfyui':      {r:236, g:72,  b:153},
    'browseruse':   {r:34,  g:211, b:238},
    'hyperbrowser': {r:59,  g:130, b:246},
    'openhands':    {r:34,  g:197, b:94},
    'tmux':         {r:255, g:184, b:0},
    'design-tool':  {r:139, g:92,  b:246}
  };
  var canvasRect = canvas.getBoundingClientRect();
  var scaleX = canvas.width / canvasRect.width;
  var scaleY = canvas.height / canvasRect.height;
  var positions = [];
  toolEls.forEach(function(el) {
    var nr = el.getBoundingClientRect();
    positions.push({
      x: (nr.left - canvasRect.left + nr.width / 2) * scaleX,
      y: (nr.top - canvasRect.top + nr.height / 2) * scaleY
    });
  });
  var pulse = 0.16 + 0.04 * Math.sin(performance.now() * 0.0015);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (var i = 0; i < positions.length; i++) {
    for (var j = i + 1; j < positions.length; j++) {
      var dx = positions[i].x - positions[j].x;
      var dy = positions[i].y - positions[j].y;
      var dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 600) {
        var tool1 = toolEls[i].getAttribute('data-tool');
        var tc = toolColors[tool1] || {r:255,g:184,b:0};
        ctx.beginPath();
        ctx.moveTo(positions[i].x, positions[i].y);
        ctx.lineTo(positions[j].x, positions[j].y);
        ctx.strokeStyle = 'rgba('+tc.r+','+tc.g+','+tc.b+','+(pulse * (1 - dist/600))+')';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  }
}

function enter_ten_ten(el) {
  var nums = el.querySelectorAll('.number-obj-value');
  gsap.fromTo(nums, {scale:0.2,opacity:0}, {scale:1,opacity:1,duration:0.9,stagger:0.3,ease:'elastic.out(1,0.5)',delay:0.1});
}

function enter_ai_design(el) {
  var boxes = el.querySelectorAll('.transform-box');
  gsap.fromTo(boxes, {scale:0.5,opacity:0}, {scale:1,opacity:1,duration:0.6,stagger:0.25,ease:'back.out(1.7)',delay:0.1});
}

function enter_opencode(el) {
  var boxes = el.querySelectorAll('.transform-box');
  gsap.fromTo(boxes, {scale:0.5,opacity:0}, {scale:1,opacity:1,duration:0.6,stagger:0.25,ease:'back.out(1.7)',delay:0.1});
}

function enter_multi_agent(el) {
  var task = el.querySelector('.agent-task-node');
  if (task) gsap.fromTo(task, {scale:0.5,opacity:0}, {scale:1,opacity:1,duration:0.6,ease:'back.out(1.7)',delay:0.1});
  var nodes = el.querySelectorAll('.agent-sub-node');
  gsap.fromTo(nodes, {scale:0.3,opacity:0}, {scale:1,opacity:1,duration:0.5,stagger:0.1,ease:'back.out(1.5)',delay:0.5});
  var result = el.querySelector('.agent-result');
  if (result) gsap.fromTo(result, {opacity:0}, {opacity:1,duration:0.5,delay:1});
}

function enter_cost_collapsing(el) {
  var layers = el.querySelectorAll('.compression-layer');
  gsap.fromTo(layers, {scaleY:1,opacity:0}, {scaleY:1,opacity:1,duration:0.5,stagger:0.12,delay:0.1,ease:'power2.out'});
}

function enter_one_x_ten_thousand(el) {
  var parts = el.querySelectorAll('.eq-part');
  gsap.fromTo(parts, {scale:0.2,opacity:0}, {scale:1,opacity:1,duration:0.8,stagger:0.15,ease:'elastic.out(1,0.5)',delay:0.1});

  var field = document.getElementById('error-field');
  if (field) {
    gsap.fromTo(field, {opacity:0}, {opacity:1,duration:0.3,delay:0.7});

    // Create error marks in batches — start small, multiply visually
    var errorCount = 300;
    var marks = [];
    for (var i = 0; i < errorCount; i++) {
      var mark = document.createElement('div');
      mark.className = 'error-mark';
      var sizeClass = 'error-mark-sm';
      var r = Math.random();
      if (r > 0.92) sizeClass = 'error-mark-lg';
      else if (r > 0.7) sizeClass = 'error-mark-md';
      mark.classList.add(sizeClass);
      mark.style.left = (Math.random() * 96 + 2) + '%';
      mark.style.top = (Math.random() * 96 + 2) + '%';
      mark.style.opacity = '0';
      mark.style.transform = 'scale(0)';
      field.appendChild(mark);
      marks.push(mark);
    }

    // Animate marks in multiplying waves
    var batchSize = 30;
    var waveDelay = 0.8;
    for (var w = 0; w < Math.ceil(marks.length / batchSize); w++) {
      var batch = marks.slice(w * batchSize, (w + 1) * batchSize);
      (function(d) {
        gsap.to(batch, {
          opacity: function() { return Math.random() * 0.5 + 0.2; },
          scale: 1,
          duration: 0.3,
          stagger: 0.02,
          ease: 'power2.out',
          delay: d
        });
      })(waveDelay + w * 0.12);
    }
  }

  var caption = el.querySelector('.eq-caption');
  if (caption) gsap.fromTo(caption, {opacity:0}, {opacity:1,duration:0.6,delay:1.2});
}

function enter_risk_overview(el) {
  var heading = el.querySelector('.threat-field-heading');
  if (heading) gsap.fromTo(heading, {scale:0.8,opacity:0}, {scale:1,opacity:1,duration:0.8,ease:'power2.out',delay:0.1});
  var nodes = el.querySelectorAll('.threat-node');
  gsap.fromTo(nodes, {scale:0.3,opacity:0}, {scale:1,opacity:1,duration:0.5,stagger:0.12,ease:'back.out(1.5)',delay:0.4});
}

function enter_without_judgment(el) {
  var txt = el.querySelector('.accelerated-risk-text');
  if (txt) gsap.fromTo(txt, {scale:0.5,opacity:0}, {scale:1,opacity:1,duration:1.2,ease:'power4.out',delay:0.1});
}

function enter_updates(el) {
  var labels = el.querySelectorAll('.update-progress-label');
  gsap.fromTo(labels, {y:10,opacity:0}, {y:0,opacity:1,duration:0.6,stagger:0.15,delay:0.1});
  var fills = el.querySelectorAll('.update-progress-fill');
  if (fills.length > 0) gsap.to(fills[0], {width:'85%',duration:1.2,ease:'power2.out',delay:0.5});
  if (fills.length > 1) gsap.to(fills[1], {width:'70%',duration:1.2,ease:'power2.out',delay:0.7});
  if (fills.length > 2) gsap.to(fills[2], {width:'60%',duration:1.2,ease:'power2.out',delay:0.9});
}

function enter_final_message(el) {
  var p1 = el.querySelector('.final-reveal-p1');
  var p2 = el.querySelector('.final-reveal-p2');
  if (p1) gsap.fromTo(p1, {y:15,opacity:0}, {y:0,opacity:1,duration:0.7,delay:0.1});
  if (p2) gsap.fromTo(p2, {y:15,opacity:0}, {y:0,opacity:1,duration:0.7,delay:0.6});
}

function enter_choose_questions(el) {
  var intro = el.querySelector('.framework-intro');
  var items = el.querySelectorAll('.framework-item');
  var capstone = el.querySelector('.framework-capstone');
  if (intro) gsap.fromTo(intro, {opacity:0}, {opacity:1,duration:0.5,delay:0.1});
  gsap.fromTo(items, {y:20,opacity:0}, {y:0,opacity:1,duration:0.6,stagger:0.15,ease:'power2.out',delay:0.4});
  if (capstone) gsap.fromTo(capstone, {y:15,opacity:0}, {y:0,opacity:1,duration:0.8,ease:'power2.out',delay:1});
}

function enter_thank_you(el) {
  var ty = el.querySelector('.thank-you-text');
  if (ty) gsap.fromTo(ty, {scale:0.92,opacity:0}, {scale:1,opacity:1,duration:1.8,ease:'power2.out',delay:0.2});
}

/* ===== TYPEWRITER ===== */
function startTypewriter() {
  if (typewriterDone) return;
  typewriterDone = true;
  var target = document.getElementById('typewriter-target');
  if (!target) return;
  var text = 'I am a college student in Karnataka with ₹5,000 and 7 days. Before suggesting, ask me questions one by one. Challenge my assumptions.';
  target.innerHTML = '';
  var i = 0;
  var chars = text.split('');
  function type() {
    if (i < chars.length) {
      target.textContent += chars[i];
      i++;
      setTimeout(type, 14);
    } else {
      setTimeout(highlightContextKeywords, 400);
    }
  }
  setTimeout(type, 800);
}

var contextKeywords = [
  {text:'college student', cls:'context-hl-student'},
  {text:'Karnataka', cls:'context-hl-location'},
  {text:'₹5,000', cls:'context-hl-money'},
  {text:'7 days', cls:'context-hl-time'},
  {text:'ask me questions', cls:'context-hl-action'},
  {text:'Challenge my assumptions', cls:'context-hl-action'}
];

function highlightContextKeywords() {
  var target = document.getElementById('typewriter-target');
  if (!target) return;
  var html = target.textContent || target.innerText;
  if (!html) return;
  for (var k = 0; k < contextKeywords.length; k++) {
    var kw = contextKeywords[k];
    var idx = html.indexOf(kw.text);
    if (idx >= 0) {
      var before = html.substring(0, idx);
      var after = html.substring(idx + kw.text.length);
      html = before + '<span class="context-highlight ' + kw.cls + '">' + kw.text + '</span>' + after;
    }
  }
  target.innerHTML = html;
  // Animate highlights appearing
  var highlights = target.querySelectorAll('.context-highlight');
  gsap.fromTo(highlights, {opacity:0,scale:0.9}, {opacity:1,scale:1,duration:0.4,stagger:0.15,ease:'power2.out'});
}

/* ===== WORD-BY-WORD FADE ===== */
function animateWordFade(element, delayPerWord) {
  if (!element) return;
  if (element.dataset.wfDone === '1') return;
  element.dataset.wfDone = '1';

  var delayPerWordMs = delayPerWord || 300;
  var wordIndex = 0;

  function processText(text, target) {
    if (!text) return;
    var parts = text.split(/(\s+)/);
    for (var p = 0; p < parts.length; p++) {
      var part = parts[p];
      if (!part) continue;
      if (part.trim() === '') {
        target.appendChild(document.createTextNode(part));
      } else {
        var idx = wordIndex++;
        var span = document.createElement('span');
        span.textContent = part;
        span.dataset.wf = '1';
        span.style.opacity = '0';
        span.style.transition = 'opacity 0.5s ease ' + (idx * delayPerWordMs) + 'ms';
        target.appendChild(span);
        (function(el, d) {
          setTimeout(function() { el.style.opacity = '1'; }, 100 + d);
        })(span, idx * delayPerWordMs);
      }
    }
  }

  function processNode(node, target) {
    if (node.nodeType === 3) {
      processText(node.textContent, target);
    } else if (node.nodeType === 1) {
      if (node.tagName === 'BR') {
        target.appendChild(document.createElement('br'));
        return;
      }
      var clone = document.createElement(node.tagName);
      for (var a = 0; a < node.attributes.length; a++) {
        clone.setAttribute(node.attributes[a].name, node.attributes[a].value);
      }
      for (var c = 0; c < node.childNodes.length; c++) {
        processNode(node.childNodes[c], clone);
      }
      target.appendChild(clone);
    }
  }

  var fragment = document.createDocumentFragment();
  var childNodes = Array.prototype.slice.call(element.childNodes);
  for (var i = 0; i < childNodes.length; i++) {
    processNode(childNodes[i], fragment);
  }
  element.innerHTML = '';
  element.appendChild(fragment);
}

/* ===== TOOL CONNECTION LINES ===== */
function drawConnections() {
  var container = document.getElementById('constellation');
  if (!container) return;
  connCanvas = document.getElementById('connections-canvas');
  if (!connCanvas) return;
  connCtx = connCanvas.getContext('2d');
  var rect = container.getBoundingClientRect();
  connCanvas.width = container.offsetWidth || 900;
  connCanvas.height = container.offsetHeight || 650;
  if (connDrawn) return;
  connDrawn = true;

  var toolEls = container.querySelectorAll('.tool-node');
  var positions = [];
  var toolColors = {
    'opencode':     {r:34,  g:211, b:238},
    'ollama':       {r:139, g:92,  b:246},
    'n8n':          {r:249, g:115, b:22},
    'crewai':       {r:236, g:72,  b:153},
    'comfyui':      {r:236, g:72,  b:153},
    'browseruse':   {r:34,  g:211, b:238},
    'hyperbrowser': {r:59,  g:130, b:246},
    'openhands':    {r:34,  g:197, b:94},
    'tmux':         {r:255, g:184, b:0},
    'design-tool':  {r:139, g:92,  b:246}
  };
  var canvasRect = connCanvas.getBoundingClientRect();
  var scaleX = connCanvas.width / canvasRect.width;
  var scaleY = connCanvas.height / canvasRect.height;
  toolEls.forEach(function(el) {
    var nodeRect = el.getBoundingClientRect();
    var cssCX = nodeRect.left - canvasRect.left + nodeRect.width / 2;
    var cssCY = nodeRect.top - canvasRect.top + nodeRect.height / 2;
    positions.push({x: cssCX * scaleX, y: cssCY * scaleY});
  });

  var alpha = 0.06;
  function drawLine() {
    if (!connCtx) return;
    connCtx.clearRect(0, 0, connCanvas.width, connCanvas.height);
    for (var i = 0; i < positions.length; i++) {
      for (var j = i + 1; j < positions.length; j++) {
        var dx = positions[i].x - positions[j].x;
        var dy = positions[i].y - positions[j].y;
        var dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 600) {
          var tool1 = toolEls[i].getAttribute('data-tool');
          var tc = toolColors[tool1] || {r:255,g:184,b:0};
          connCtx.beginPath();
          connCtx.moveTo(positions[i].x, positions[i].y);
          connCtx.lineTo(positions[j].x, positions[j].y);
          connCtx.strokeStyle = 'rgba('+tc.r+','+tc.g+','+tc.b+','+(alpha * (1 - dist/600))+')';
          connCtx.lineWidth = 0.6;
          connCtx.stroke();
        }
      }
    }
    if (alpha < 0.2) {
      alpha += 0.005;
      requestAnimationFrame(drawLine);
    }
  }
  drawLine();
}

/* ===== PARTICLES ===== */
function resizeParticleCanvas() {
  particleCanvas.width = window.innerWidth;
  particleCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeParticleCanvas);
resizeParticleCanvas();

function createParticles(count) {
  particles = [];
  for (var i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * particleCanvas.width,
      y: Math.random() * particleCanvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3 - 0.1,
      r: Math.random() * 2.5 + 0.5,
      baseOpacity: Math.random() * 0.4 + 0.1,
      life: Math.random() * 120 + 60,
      maxLife: Math.random() * 120 + 60,
      drift: Math.sin(Math.random() * Math.PI * 2) * 0.08
    });
  }
}

function animateParticles() {
  if (!particleActive) {
    pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    pRaf = null;
    return;
  }
  pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
  for (var i = 0; i < particles.length; i++) {
    var p = particles[i];
    p.x += p.vx + Math.sin(p.life * 0.02) * p.drift;
    p.y += p.vy;
    p.life--;
    var opacity = p.baseOpacity * Math.min(1, (p.life / p.maxLife) * 2);
    if (p.life <= 0) {
      p.x = Math.random() * particleCanvas.width;
      p.y = particleCanvas.height + 10;
      p.life = p.maxLife = Math.random() * 120 + 60;
      p.baseOpacity = Math.random() * 0.4 + 0.1;
      p.r = Math.random() * 2.5 + 0.5;
    }
    pCtx.beginPath();
    pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    pCtx.fillStyle = 'rgba(255, 179, 0, ' + opacity + ')';
    pCtx.fill();
  }
  pRaf = requestAnimationFrame(animateParticles);
}

function startParticles() {
  if (particleActive) return;
  particleActive = true;
  particleCanvas.classList.add('active');
  createParticles(40);
  if (pRaf) cancelAnimationFrame(pRaf);
  animateParticles();
}

function stopParticles() {
  particleActive = false;
  particleCanvas.classList.remove('active');
  if (pRaf) { cancelAnimationFrame(pRaf); pRaf = null; }
  pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
}

/* ===== OVERVIEW MODE ===== */
function enterOverview() {
  if (currentNavTimeline) { currentNavTimeline.kill(); currentNavTimeline = null; }
  overviewActive = true;
  prevOverviewScene = currentScene;
  // Show all scenes dimmed
  document.querySelectorAll('.scene').forEach(function(el) {
    el.classList.remove('is-active', 'is-entering', 'is-leaving');
    el.style.opacity = '0.18';
    el.style.visibility = 'visible';
    el.style.pointerEvents = 'none';
  });
  var curEl = document.getElementById('scene-' + scenes[currentScene].id);
  if (curEl) curEl.style.opacity = '0.45';
  zoneLabels.classList.add('active');
  hud.classList.add('hud-hidden');
  gsap.to(camera, {
    x: 500, y: -100, z: 0.25, r: 0,
    duration: 1.6, ease: 'power3.inOut',
    onUpdate: applyCameraTransform
  });
}

function exitOverview() {
  if (!overviewActive) return;
  overviewActive = false;
  zoneLabels.classList.remove('active');
  hud.classList.remove('hud-hidden');
  var targetScene = scenes[prevOverviewScene];
  var exitCamTarget = getSceneCameraTarget(prevOverviewScene);
  gsap.to(camera, {
    x: exitCamTarget.x, y: exitCamTarget.y, z: targetScene.z, r: targetScene.r || 0,
    duration: 1.4, ease: 'power3.inOut',
    onUpdate: function() {
      applyCameraTransform();
    },
    onComplete: function() {
      document.querySelectorAll('.scene').forEach(function(el) {
        el.style.opacity = '';
        el.style.visibility = '';
        el.style.pointerEvents = '';
      });
      setActiveScene(prevOverviewScene);
      // Restore the scene's entrance state and replay if needed
      // (scene already has rendered content from being visible in overview)
    }
  });
}

function goToZone(sceneId) {
  var idx = -1;
  for (var i = 0; i < scenes.length; i++) {
    if (scenes[i].id === sceneId) { idx = i; break; }
  }
  if (idx >= 0) {
    overviewActive = false;
    zoneLabels.classList.remove('active');
    hud.classList.remove('hud-hidden');
    goToScene(idx);
  }
}

/* ===== NAVIGATOR ===== */
function openNavigator() {
  if (navigatorActive) return;
  if (currentNavTimeline) { currentNavTimeline.kill(); currentNavTimeline = null; }
  navigatorActive = true;
  overviewActive = true;
  prevOverviewScene = currentScene;
  document.querySelectorAll('.scene').forEach(function(el) {
    el.classList.remove('is-active', 'is-entering', 'is-leaving');
    el.style.opacity = '0.12';
    el.style.visibility = 'visible';
    el.style.pointerEvents = 'none';
  });
  var ci = getChapterIndex(currentScene);
  for (var si = chapters[ci].first; si < chapters[ci].first + chapters[ci].count; si++) {
    var se = document.getElementById('scene-' + scenes[si].id);
    if (se) se.style.opacity = '0.3';
  }
  var curEl = document.getElementById('scene-' + scenes[currentScene].id);
  if (curEl) curEl.style.opacity = '0.55';
  document.getElementById('navigator-overlay').classList.add('active');
  buildNavigatorChapters();
  updateNavigatorHighlight();
  document.getElementById('navigator-panel').classList.add('active');
  hud.classList.add('hud-hidden');
  gsap.to(camera, {
    x: 500, y: -100, z: 0.25, r: 0,
    duration: 1.6, ease: 'power3.inOut',
    onUpdate: applyCameraTransform
  });
}

function closeNavigator(skipReturn) {
  if (!navigatorActive) return;
  navigatorActive = false;
  document.getElementById('navigator-panel').classList.remove('active');
  document.getElementById('navigator-overlay').classList.remove('active');
  var prevIdx = prevOverviewScene;
  if (skipReturn) {
    overviewActive = false;
    hud.classList.remove('hud-hidden');
    document.querySelectorAll('.scene').forEach(function(el) {
      el.style.opacity = ''; el.style.visibility = ''; el.style.pointerEvents = '';
    });
    setActiveScene(prevIdx);
  } else {
    setTimeout(function() {
      overviewActive = false;
      hud.classList.remove('hud-hidden');
      var ts = scenes[prevIdx];
      var ect = getSceneCameraTarget(prevIdx);
      gsap.to(camera, {
        x: ect.x, y: ect.y, z: ts.z, r: ts.r || 0,
        duration: 1.4, ease: 'power3.inOut',
        onUpdate: applyCameraTransform,
        onComplete: function() {
          document.querySelectorAll('.scene').forEach(function(el) {
            el.style.opacity = ''; el.style.visibility = ''; el.style.pointerEvents = '';
          });
          setActiveScene(prevIdx);
        }
      });
    }, 280);
  }
}

function buildNavigatorChapters() {
  var container = document.getElementById('nav-chapters');
  if (!container) return;
  if (container.children.length > 0) return;
  var html = '';
  for (var i = 0; i < chapters.length; i++) {
    var num = (i + 1).toString().padStart(2, '0');
    html += '<div class="nav-chapter-item" data-chapter="' + i + '">' +
      '<div class="nav-chapter-num">' + num + '</div>' +
      '<span class="nav-chapter-title">' + chapters[i].label + '</span>' +
      '<span class="nav-chapter-count">' + chapters[i].count + ' scenes</span>' +
      '<div class="nav-chapter-dot"></div>' +
    '</div>';
  }
  container.innerHTML = html;
}

function updateNavigatorHighlight() {
  var ci = getChapterIndex(currentScene);
  var items = document.querySelectorAll('.nav-chapter-item');
  for (var i = 0; i < items.length; i++) {
    items[i].classList.toggle('active', parseInt(items[i].getAttribute('data-chapter')) === ci);
  }
}

function navigateToChapter(index) {
  if (index < 0 || index >= chapters.length) return;
  closeNavigator(true);
  goToScene(chapters[index].first);
}

/* ===== NAVIGATION ===== */
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && navigatorActive) {
    e.preventDefault(); closeNavigator(); return;
  }
  if (e.key === 'm' || e.key === 'M') {
    e.preventDefault();
    if (navigatorActive) { closeNavigator(); } else { openNavigator(); }
    return;
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
    e.preventDefault();
    if (navigatorActive) { closeNavigator(); setTimeout(function(){ nextScene(); }, 300); return; }
    if (overviewActive) { exitOverview(); return; }
    nextScene();
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (navigatorActive) { closeNavigator(); setTimeout(function(){ prevScene(); }, 300); return; }
    if (overviewActive) { exitOverview(); return; }
    prevScene();
  }
  if (e.key === 'Home') { e.preventDefault(); firstScene(); }
  if (e.key === 'End') { e.preventDefault(); lastScene(); }
  if (e.key === 'o' || e.key === 'O') {
    e.preventDefault();
    if (navigatorActive) closeNavigator();
    if (overviewActive) { exitOverview(); } else { enterOverview(); }
  }
  if (e.key === 'f' || e.key === 'F') {
    e.preventDefault();
    toggleFullscreen();
  }
});

/* Touch navigation */
var touchStartX = 0;
var touchStartY = 0;
document.addEventListener('touchstart', function(e) {
  touchStartX = e.changedTouches[0].screenX;
  touchStartY = e.changedTouches[0].screenY;
});
document.addEventListener('touchend', function(e) {
  var dx = e.changedTouches[0].screenX - touchStartX;
  var dy = e.changedTouches[0].screenY - touchStartY;
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
    if (dx < 0) nextScene(); else prevScene();
  }
});

/* HUD Buttons */
document.getElementById('btn-next').addEventListener('click', function() { nextScene(); });
document.getElementById('btn-prev').addEventListener('click', function() { prevScene(); });
document.getElementById('btn-fullscreen').addEventListener('click', toggleFullscreen);
document.getElementById('btn-navigator').addEventListener('click', function() {
  if (navigatorActive) { closeNavigator(); } else { openNavigator(); }
});
document.getElementById('navigator-overlay').addEventListener('click', closeNavigator);
document.getElementById('navigator-panel').querySelector('.nav-close').addEventListener('click', closeNavigator);
document.getElementById('nav-chapters').addEventListener('click', function(e) {
  var item = e.target.closest('.nav-chapter-item');
  if (item) navigateToChapter(parseInt(item.getAttribute('data-chapter')));
});

/* HUD auto-hide */
var hudTimer = null;
function resetHudTimer() {
  hud.classList.remove('hud-hidden');
  clearTimeout(hudTimer);
  hudTimer = setTimeout(function() { if (!overviewActive) hud.classList.add('hud-hidden'); }, 3000);
}
document.addEventListener('mousemove', resetHudTimer);
document.addEventListener('click', resetHudTimer);
resetHudTimer();

/* ===== FULLSCREEN ===== */
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(function(){});
  } else {
    document.exitFullscreen().catch(function(){});
  }
}

/* ===== CLICK-TO-ZOOM ===== */
document.addEventListener('click', function(e) {
  var target = e.target.closest('[data-scene-target]');
  if (target) {
    var sceneId = target.getAttribute('data-scene-target');
    var idx = -1;
    for (var i = 0; i < scenes.length; i++) {
      if (scenes[i].id === sceneId) { idx = i; break; }
    }
    if (idx >= 0) goToScene(idx);
  }
});

/* Zone label clicks */
document.querySelectorAll('.zl-item').forEach(function(el) {
  el.addEventListener('click', function() {
    var target = el.getAttribute('data-target');
    goToZone(target);
  });
});

/* Tool node clicks — open official website */
document.querySelectorAll('.tool-node[data-url]').forEach(function(el) {
  el.addEventListener('click', function(e) {
    var url = el.getAttribute('data-url');
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  });
  el.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      var url = el.getAttribute('data-url');
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    }
  });
});

/* Orbit hover — pause entire ring, enlarge hovered node */
document.addEventListener('mouseenter', function(e) {
  var node = e.target.closest('.tool-node');
  if (node) OrbitController.pause(node);
}, true);
document.addEventListener('mouseleave', function(e) {
  var node = e.target.closest('.tool-node');
  if (node) OrbitController.resume(node);
}, true);

/* ===== RESIZE HANDLING ===== */
var resizeTimeout = null;
window.addEventListener('resize', function() {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(function() {
    // Re-measure current scene and recalculate zoom
    var curEl = document.getElementById('scene-' + scenes[currentScene].id);
    if (curEl) {
      var bounds = getSceneContentBounds(curEl);
      var finalZ = calculateSafeFitZoom(bounds.width, bounds.height, scenes[currentScene].z);
      camera.z = finalZ;
    }
    applyCameraTransform();
    resizeParticleCanvas();
    // Recalculate camera target and redraw connections for ecosystem
    if (currentScene === 21) {
      var ecoTarget = getSceneCameraTarget(21);
      camera.x = ecoTarget.x;
      camera.y = ecoTarget.y;
      if (connCtx) { connCtx.clearRect(0, 0, connCanvas.width, connCanvas.height); }
      connDrawn = false;
      requestAnimationFrame(function() { drawConnections(); });
    }
  }, 100);
});

/* ===== VISIBILITY CHANGE ===== */
document.addEventListener('visibilitychange', function() {
  if (document.hidden) {
    if (pRaf) { cancelAnimationFrame(pRaf); pRaf = null; }
  } else {
    if (particleActive) {
      animateParticles();
    }
  }
});

/* ===== REDUCED MOTION ===== */
var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== SCENE FRAMING AUDIT ===== */
function auditSceneFraming() {
  var safeW = window.innerWidth * 0.88;
  var safeH = window.innerHeight * 0.80;
  var VW = window.innerWidth;
  var VH = window.innerHeight;
  var results = [];

  for (var i = 0; i < scenes.length; i++) {
    var s = scenes[i];
    // Navigate instantly without entrance
    goToScene(i, false);
    // Force final state
    forceSceneFinalState(i);
    // Measure
    var el = document.getElementById('scene-' + s.id);
    var inner = el ? el.querySelector('.scene-inner') : null;
    var cw = 0, ch = 0;
    if (inner) { cw = inner.scrollWidth || 0; ch = inner.scrollHeight || 0; }
    var renderedW = cw * camera.z;
    var renderedH = ch * camera.z;
    var leftClip = renderedW > safeW ? 1 : 0;
    var topClip = renderedH > safeH ? 1 : 0;
    var rightClip = leftClip;
    var bottomClip = topClip;
    var hudOverlap = (camera.y + (ch * camera.z)/2 + 20) > (VH - 60) ? 1 : 0;

    // Check inactive scene leaks
    var inactiveLeak = 0;
    document.querySelectorAll('.scene').forEach(function(other) {
      if (other === el) return;
      if (other.style.visibility === 'visible' || other.classList.contains('is-active') || other.classList.contains('is-entering')) {
        var rect = other.getBoundingClientRect();
        if (rect.right > 0 && rect.left < VW && rect.bottom > 0 && rect.top < VH) {
          inactiveLeak = 1;
        }
      }
    });

    var status = (leftClip + topClip + rightClip + bottomClip + hudOverlap + inactiveLeak === 0) ? 'PASS' : 'FAIL';
    results.push({
      index:i, scene:s.id, zoom:camera.z.toFixed(3),
      contentW:cw, contentH:ch,
      renderedW:Math.round(renderedW), renderedH:Math.round(renderedH),
      leftClip:leftClip, topClip:topClip, rightClip:rightClip, bottomClip:bottomClip,
      hudOverlap:hudOverlap, inactiveLeak:inactiveLeak,
      status:status
    });
  }
  console.table(results);
  var pass = results.filter(function(r){return r.status==='PASS';}).length;
  console.log('Audit: ' + pass + '/' + results.length + ' PASS');
  return results;
}

/* ===== IMAGE ERROR FALLBACK ===== */
function handleSemanticImageError(img) {
  var visual = img.closest('.limit-visual, .split-person-visual');
  if (visual) { visual.classList.add('image-failed'); img.style.display = 'none'; }
}

/* ===== DESKTOP-ONLY MODE ===== */
function initDesktopOnlyMode() {
  if (document.getElementById('dom-overlay')) return;

  var style = document.createElement('style');
  style.textContent =
    '#dom-overlay{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;' +
    'background:rgba(5,10,25,0.85);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);' +
    'opacity:0;transition:opacity 0.4s ease;pointer-events:none;font-family:"DM Sans",sans-serif;}' +
    '#dom-overlay.active{opacity:1;pointer-events:auto;}' +
    '#dom-overlay .dom-card{background:rgba(17,26,46,0.85);border:1px solid rgba(255,255,255,0.08);' +
    'border-radius:24px;padding:56px 48px;max-width:480px;width:88%;text-align:center;' +
    'box-shadow:0 32px 64px rgba(0,0,0,0.5),0 0 0 1px rgba(255,255,255,0.04);' +
    'backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);}' +
    '#dom-overlay .dom-icon{font-size:56px;line-height:1;margin-bottom:24px;}' +
    '#dom-overlay h2{font-family:"Space Grotesk",sans-serif;font-size:1.75rem;font-weight:600;' +
    'color:#fff;margin:0 0 16px 0;letter-spacing:-0.02em;}' +
    '#dom-overlay p{font-size:1rem;line-height:1.6;color:rgba(255,255,255,0.65);margin:0 0 28px 0;}' +
    '#dom-overlay button{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);' +
    'border-radius:12px;color:rgba(255,255,255,0.35);font-family:"DM Sans",sans-serif;' +
    'font-size:0.9rem;font-weight:500;padding:12px 28px;cursor:not-allowed;}' +
    'body.dom-blocked{overflow:hidden;}';
  document.head.appendChild(style);

  var overlay = document.createElement('div');
  overlay.id = 'dom-overlay';
  overlay.innerHTML =
    '<div class="dom-card">' +
    '<div class="dom-icon">🖥️</div>' +
    '<h2>Desktop Experience Required</h2>' +
    '<p>This interactive presentation is designed exclusively for desktop and laptop devices. ' +
    'Please open this website on a larger screen for the intended experience.</p>' +
    '<button disabled>Continue on Desktop</button>' +
    '</div>';
  document.body.appendChild(overlay);

  function isMobile() {
    return window.innerWidth < 1024 || 'ontouchstart' in window;
  }

  var resizeTimer = null;

  function updateOverlay() {
    var blocked = isMobile();
    overlay.classList.toggle('active', blocked);
    document.body.classList.toggle('dom-blocked', blocked);
  }

  updateOverlay();

  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(updateOverlay, 150);
  });

  window.addEventListener('orientationchange', function() {
    setTimeout(updateOverlay, 300);
  });
}

/* ===== INIT ===== */
function init() {
  initDesktopOnlyMode();

  // Capture original final-question HTML before any animation touches it
  var fqEl = document.getElementById('final-question-text');
  if (fqEl) { originalFinalQuestionHTML = fqEl.innerHTML; }

  // 1. Measure content BEFORE prepare (avoids GSAP entrance scale distorting rects)
  var firstEl = document.getElementById('scene-' + scenes[0].id);
  var bounds = getSceneContentBounds(firstEl);

  // 2. Prepare Scene 0 entrance state while still hidden
  prepareSceneForEnter(0);

  // 3. Set camera
  camera.x = scenes[0].x;
  camera.y = scenes[0].y;
  camera.z = calculateSafeFitZoom(bounds.width, bounds.height, scenes[0].z);
  camera.r = scenes[0].r || 0;
  applyCameraTransform();

  // 4. Now make visible — already in prepared entrance state
  currentScene = 0;
  setActiveScene(0);
  updateProgress();

  // 5. Start entrance animation next frame
  requestAnimationFrame(function() { triggerSceneEnter(0); });
}

init();
