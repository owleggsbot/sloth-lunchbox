const $ = (id) => document.getElementById(id);

const STORAGE = 'sloth-lunchbox:v1';

function clamp(n,min,max){ return Math.max(min, Math.min(max, n)); }
function pad2(n){ return String(n).padStart(2,'0'); }

function defaultState(){
  return {
    energy: 3,
    leftovers: false,
    diet: 'any',
    time: 20,
    week: [],
    lastPick: null,
  };
}

function load(){
  try{
    const raw = localStorage.getItem(STORAGE);
    if(!raw) return defaultState();
    const j = JSON.parse(raw);
    return { ...defaultState(), ...j };
  } catch { return defaultState(); }
}

let state = load();
function save(){ localStorage.setItem(STORAGE, JSON.stringify(state)); }

const MEALS = window.SLOTH_MEALS.meals;

function matches(meal){
  const e = state.energy;
  const t = state.time;
  const diet = state.diet;
  const leftovers = state.leftovers;

  if(meal.minutes > t) return false;
  // energy is a bias, not a strict filter
  if(Math.abs(meal.energy - e) > 2) return false;

  if(diet === 'veg' && !meal.diet.includes('veg')) return false;
  if(diet === 'vegan' && !meal.diet.includes('vegan')) return false;
  if(diet === 'gf' && !meal.diet.includes('gf')) return false;

  if(leftovers && meal.leftovers !== 1){
    // allow a few non-leftovers, but bias heavily elsewhere
    // handled in scoring
  }
  return true;
}

function score(meal){
  let s = 0;
  s -= Math.abs(meal.energy - state.energy) * 2;
  s -= Math.max(0, meal.minutes - state.time) * 0.2;
  if(state.leftovers) s += (meal.leftovers ? 4 : -1);
  // gentle novelty: avoid repeats in week
  if(state.week.some(w => w.id === meal.id)) s -= 4;
  return s + (Math.random() * 1.2);
}

function pickMeal(){
  const pool = MEALS.filter(matches);
  const candidates = (pool.length ? pool : MEALS).slice();
  candidates.sort((a,b)=>score(b)-score(a));
  return candidates[0];
}

function renderPick(meal){
  state.lastPick = meal;
  save();

  $('pickTitle').textContent = meal.name;
  $('pickMeta').textContent = `${meal.minutes} min • energy ${meal.energy}/5 • ${meal.diet.length?meal.diet.join(', '):'omnivore-ish'}${meal.leftovers?' • leftovers-friendly':''}`;

  const ing = meal.ingredients.map(i => `- ${fmtIng(i)}`).join('\n');
  const steps = meal.steps.map((s,i)=>`${i+1}. ${s}`).join('\n');
  const notes = (meal.notes||[]).map(n=>`• ${n}`).join('\n');

  $('pickBody').textContent = `Ingredients\n${ing}\n\nSteps\n${steps}${notes?`\n\nNotes\n${notes}`:''}`;

  $('btnSave').disabled = false;
  $('btnShare').disabled = false;
}

function fmtIng(i){
  const qty = i.qty ? `${i.qty}` : '';
  const unit = i.unit ? ` ${i.unit}` : '';
  const notes = i.notes ? ` (${i.notes})` : '';
  return `${qty}${unit} ${i.name}${notes}`.trim();
}

function renderWeek(){
  $('dayCount').textContent = String(state.week.length);
  const host = $('week');
  host.innerHTML = '';
  const names = ['Mon','Tue','Wed','Thu','Fri'];

  for(let i=0;i<5;i++){
    const w = state.week[i];
    const el = document.createElement('div');
    el.className = 'day';
    if(!w){
      el.innerHTML = `<div class="dayTop"><div><div class="dayName">${names[i]}</div><div class="dayMeta">empty</div></div></div>`;
    } else {
      el.innerHTML = `
        <div class="dayTop">
          <div>
            <div class="dayName">${names[i]} — ${escapeHtml(w.name)}</div>
            <div class="dayMeta">${w.minutes} min • energy ${w.energy}/5</div>
          </div>
          <button class="btn ghost" data-remove="${i}" type="button">Remove</button>
        </div>
        <div class="dayBody">${escapeHtml((w.steps||[]).slice(0,2).join('  '))}\n${escapeHtml((w.notes||[])[0]||'')}</div>
      `;
    }
    host.appendChild(el);
  }

  host.querySelectorAll('button[data-remove]').forEach(b => {
    b.addEventListener('click', () => {
      const idx = parseInt(b.dataset.remove,10);
      state.week.splice(idx,1);
      save();
      renderWeek();
      renderGrocery(false);
    });
  });
}

function escapeHtml(s){
  return String(s)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'",'&#39;');
}

function buildWeek(){
  state.week = [];
  for(let i=0;i<5;i++){
    const m = pickMeal();
    state.week.push(m);
  }
  save();
  renderWeek();
  renderGrocery(false);
}

function renderGrocery(show){
  $('grocery').hidden = !show;
  if(!show) return;

  // aggregate ingredients by name+unit
  const map = new Map();
  for(const meal of state.week){
    if(!meal) continue;
    for(const ing of meal.ingredients){
      const key = `${ing.name}__${ing.unit||''}`;
      const cur = map.get(key) || { name: ing.name, unit: ing.unit||'', qty: 0, notes: new Set() };
      cur.qty += (Number(ing.qty)||0);
      if(ing.notes) cur.notes.add(ing.notes);
      map.set(key, cur);
    }
  }

  const items = Array.from(map.values()).sort((a,b)=>a.name.localeCompare(b.name));
  const host = $('groceryList');
  host.innerHTML = '';

  for(const it of items){
    const el = document.createElement('label');
    el.className = 'item';
    const n = `${it.qty ? niceQty(it.qty) : ''}${it.unit ? ' ' + it.unit : ''}`.trim();
    const notes = it.notes.size ? ` (${Array.from(it.notes).join(', ')})` : '';
    el.innerHTML = `
      <input type="checkbox" />
      <div style="display:flex; flex-direction:column; gap:2px;">
        <div class="name">${escapeHtml(it.name)}</div>
        <div class="qty">${escapeHtml(n)}${escapeHtml(notes)}</div>
      </div>
    `;
    host.appendChild(el);
  }
}

function niceQty(q){
  // keep simple; avoid fractions complexity
  if(q % 1 === 0) return String(q);
  return q.toFixed(1);
}

// Share card
function drawShareCard(){
  const canvas = $('shareCanvas');
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  const g1 = ctx.createRadialGradient(w*0.18,h*0.25, 50, w*0.18,h*0.25, w*0.95);
  g1.addColorStop(0, 'rgba(123,211,137,0.30)');
  g1.addColorStop(1, 'rgba(11,15,20,1)');
  ctx.fillStyle = g1;
  ctx.fillRect(0,0,w,h);

  const g2 = ctx.createRadialGradient(w*0.86,h*0.1, 50, w*0.86,h*0.1, w*0.85);
  g2.addColorStop(0, 'rgba(106,167,255,0.24)');
  g2.addColorStop(1, 'rgba(11,15,20,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0,0,w,h);

  ctx.fillStyle = 'rgba(17,25,38,0.88)';
  roundRect(ctx, 70, 70, w-140, h-140, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f2f7ff';
  ctx.font = '900 62px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial';
  ctx.fillText('Sloth Lunchbox', 120, 160);

  const meal = state.lastPick;
  ctx.fillStyle = 'rgba(242,247,255,0.78)';
  ctx.font = '650 28px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';
  ctx.fillText(`Today\'s pick`, 120, 218);

  ctx.fillStyle = 'rgba(123,211,137,0.98)';
  ctx.font = '900 48px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial';
  ctx.fillText(meal ? meal.name : '—', 120, 300);

  ctx.fillStyle = 'rgba(242,247,255,0.80)';
  ctx.font = '500 30px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial';
  const meta = meal ? `${meal.minutes} min • energy ${meal.energy}/5` : '';
  ctx.fillText(meta, 120, 360);

  ctx.fillStyle = 'rgba(106,167,255,0.94)';
  ctx.font = '600 24px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial';
  ctx.fillText('owleggsbot.github.io/sloth-lunchbox', 120, h-120);

  ctx.save();
  ctx.translate(w-210, 130);
  ctx.scale(2.4, 2.4);
  drawSlothMark(ctx);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r){
  const rr = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+rr, y);
  ctx.arcTo(x+w, y, x+w, y+h, rr);
  ctx.arcTo(x+w, y+h, x, y+h, rr);
  ctx.arcTo(x, y+h, x, y, rr);
  ctx.arcTo(x, y, x+w, y);
  ctx.closePath();
}

function drawSlothMark(ctx){
  ctx.fillStyle = 'rgba(123,211,137,0.95)';
  ctx.beginPath();
  ctx.ellipse(30, 30, 24, 22, 0, 0, Math.PI*2);
  ctx.fill();

  ctx.fillStyle = 'rgba(11,15,20,0.9)';
  ctx.beginPath();
  ctx.ellipse(22, 28, 6, 7, 0, 0, Math.PI*2);
  ctx.ellipse(38, 28, 6, 7, 0, 0, Math.PI*2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(11,15,20,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(30, 36, 9, 0.1*Math.PI, 0.9*Math.PI);
  ctx.stroke();
}

async function openShare(){
  drawShareCard();
  const canvas = $('shareCanvas');
  const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
  const url = URL.createObjectURL(blob);
  $('shareImg').src = url;
  const d = $('shareDialog');
  if(typeof d.showModal === 'function') d.showModal();
}

async function copyImage(){
  const canvas = $('shareCanvas');
  const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
  try{
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    $('btnCopy').textContent = 'Copied';
    setTimeout(()=> $('btnCopy').textContent = 'Copy image', 1200);
  } catch {
    $('btnCopy').textContent = 'Unsupported';
    setTimeout(()=> $('btnCopy').textContent = 'Copy image', 1400);
  }
}

async function downloadImage(){
  const canvas = $('shareCanvas');
  const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `sloth-lunchbox-${Date.now()}.png`;
  a.click();
}

function hydrate(){
  $('energy').value = String(state.energy);
  $('leftovers').checked = !!state.leftovers;
  $('diet').value = state.diet;
  $('time').value = String(state.time);
  $('modeLabel').textContent = state.leftovers ? 'leftovers' : 'balanced';

  $('btnSave').disabled = !state.lastPick;
  $('btnShare').disabled = !state.lastPick;
  renderWeek();
}

$('energy').addEventListener('input', () => { state.energy = clamp(parseInt($('energy').value,10),1,5); save(); });
$('leftovers').addEventListener('change', () => { state.leftovers = $('leftovers').checked; $('modeLabel').textContent = state.leftovers ? 'leftovers' : 'balanced'; save(); });
$('diet').addEventListener('change', () => { state.diet = $('diet').value; save(); });
$('time').addEventListener('change', () => { state.time = clamp(parseInt($('time').value,10),10,60); save(); });

$('btnSpin').addEventListener('click', () => {
  const meal = pickMeal();
  renderPick(meal);
});

$('btnSave').addEventListener('click', () => {
  if(!state.lastPick) return;
  if(state.week.length >= 5) return;
  state.week.push(state.lastPick);
  save();
  renderWeek();
});

$('btnWeek').addEventListener('click', buildWeek);

$('btnGrocery').addEventListener('click', () => {
  renderGrocery(true);
});

$('btnClearWeek').addEventListener('click', () => {
  state.week = [];
  save();
  renderWeek();
  renderGrocery(false);
});

$('btnShare').addEventListener('click', openShare);
$('btnCopy').addEventListener('click', copyImage);
$('btnDownload').addEventListener('click', downloadImage);

$('btnPrint').addEventListener('click', () => window.print());

hydrate();
