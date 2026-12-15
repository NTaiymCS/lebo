const onPages = document.documentElement.dataset.host === 'pages';
const $ = selector => document.querySelector(selector);
const main = $('main');
const language = $('#language');
let lessons, verbs, phrases, progress, lang;
let session, recorder, recordingTimer;
let pendingSave = Promise.resolve();

function dateKey(date = new Date()) {
  return date.toLocaleDateString('sv-SE');
}

function clock(seconds = 0) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function display(phrase) {
  return lang === 'ar' ? phrase.latin : phrase.fr;
}

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw Error(data.detail || 'Unable to open notebook.');
  return data;
}

// Queue snapshots so a slow response can't overwrite a later answer.
function save() {
  const url = '/api/progress/' + lang;
  const body = JSON.stringify(progress);
  if (onPages) {
    try {
      localStorage.setItem('lebo-progress-' + lang, body);
    } catch {
      $('#status').textContent = 'Storage unavailable. Progress will reset when you leave.';
    }
    return;
  }
  pendingSave = pendingSave.then(() => request(url, {
    method: 'PUT', headers: {'Content-Type': 'application/json'}, body, keepalive: true
  })).then(() => $('#status').textContent = '')
    .catch(() => $('#status').textContent = 'Progress could not be saved. Check the local server.');
}

function leave() {
  releaseClip();
  if (session) save();
  session = null;
  clearTimeout(recordingTimer);
  if (recorder?.state === 'recording') recorder.stop();
  window.speechSynthesis?.cancel();
}

// Keep unfinished lessons in the order they were studied. Opening a preview
// or an independent drill must not replace a saved card.
function restoreLesson() {
  const unfinished = order.filter(id => Number.isInteger(progress.steps[id]) && progress.steps[id] >= 0);
  const previous = progress.recent || [];
  const candidates = [...previous, progress.current, ...unfinished];
  progress.recent = [...new Set(candidates)].filter(id => unfinished.includes(id));
  progress.current = progress.recent[0] ?? order.find(id => !progress.completed.includes(id))
    ?? progress.completed.at(-1) ?? order[0];
}

function rememberCard(step) {
  const {unit, mode} = session;
  if (mode !== null) return;
  progress.steps[unit] = step;
  progress.recent = [unit, ...progress.recent.filter(id => id !== unit)];
  progress.current = unit;
  save();
}

function exitLesson() {
  rememberCard(session.step + (session.paused ? 1 : 0));
  render();
}

async function switchLanguage() {
  leave();
  language.disabled = true;
  main.textContent = 'Opening notebook…';
  try {
    await pendingSave;
    lang = language.value;
    progress = onPages
      ? JSON.parse(localStorage.getItem('lebo-progress-' + lang)) || {
          current: 0, steps: {}, completed: [], saved: [], recall: {}, daily: {}, seconds: {}
        }
      : await request('/api/progress/' + lang);
    if (!progress.courseVersion) {
      // The previous lessons had only sixteen steps. Keep old bookmarks and recall.
      progress.steps = {};
      progress.courseVersion = 2;
    }
    restoreLesson();
    save();
    localStorage.setItem('lebo-language', lang);
    render();
  } catch (error) {
    main.textContent = error.message;
  } finally {
    language.disabled = false;
  }
}

function week() {
  let bars = '';
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const seconds = progress.daily[dateKey(date)] || 0;
    const day = date.toLocaleDateString('en', {weekday: 'short'});
    const value = Math.min(100, seconds / 18);
    bars += `<div class="${i ? '' : 'today'}" title="${day} · ${clock(seconds)}">
      <i><b style="height:${value}%"></b></i>${day}</div>`;
  }
  return bars;
}

// A small arched window onto the city for each notebook.
function cityWindow() {
  const sea = Array.from({length:24}, (_, i) => {
    const x = 12 + (i * 77 % 194);
    return `<path d="M${x} ${203 + i * 3}h${i%4*8 + 9}"/>`;
  }).join('');
  const beirut = `<path fill="#4a2e27" d="M33 214l6-18 10-9 6-30 13-17 18-9 24 6 5 6 15 2 8 14 9 4 3 26 9 15-7 11-24-1-13-8-4-20-11-10-10-2-10 5-5 17 1 17-22 6z"/>
    <path fill="#231815" d="M32 214l8-18 13-3 8-16 16-13 16 4 16 7 13 24 8 11-13-3-7-21-11-9-10-2-10 5-4 15 2 18-23 7z"/>
    <path fill="#4a2e27" d="M168 212l2-25 7-6 5-21 9-4 7 9 1 18 7 5 5 23-14 5z"/>
    <path fill="none" stroke="#a5bcd6" opacity=".65" d="M66 147l17-10 24 6m-50 37 9-17 19-8m15 7 18 10 12 24m-13-48 13 9 8 21m46-14-5 26m12-16 5 33"/>
    <path fill="#f5efc6" d="M104 221l23 1-1-33zM129 201v21h13z"/>
    <path d="M100 225h48l-7 6h-34z" fill="#4d0e12"/>`;
  const paris = `<path fill="#231815" fill-rule="evenodd" d="M118 57h4l3 41q5 61 43 104h-17q-31-49-62 0H72q38-43 43-104zm2 58-11 43h22z"/>
    <path stroke="#231815" stroke-width="5" d="M95 158h50m-61 23h72m-47-76h22m-16-35h10"/>
    <path fill="#4a2e27" d="M0 211h240v29h-16q-19-32-46 0h-13q-23-32-47 0h-12q-22-32-45 0H48q-23-32-46 0H0z"/>
    <path stroke="#231815" stroke-width="2" d="M0 205h240m-190 0v-25m136 25v-25"/>
    <path fill="#231815" d="M45 178h10l-3 11h-4zm136 0h10l-3 11h-4z"/>`;
  return `<svg class="window" viewBox="0 0 240 290" aria-hidden="true">
    <defs><clipPath id="arch"><path d="M10 277V123a110 110 0 0 1 220 0v154z"/></clipPath></defs>
    <path fill="none" stroke="#f5efc6" d="M4 283V123a116 116 0 0 1 232 0v160z"/>
    <g clip-path="url(#arch)">
      <path fill="#a5bcd6" d="M0 0h240v290H0z"/>
      <circle fill="#f5efc6" cx="74" cy="103" r="35"/>
      <path fill="none" stroke="#4d0e12" stroke-width="1.8" d="M145 85q9-3 13 4 1-10 12-12m-10 27q7-3 10 2 1-6 9-7M92 71q6-1 8 4 1-7 8-7"/>
      <path fill="#f5efc6" d="M0 179L50 155l34 10 86-44 48 11 24-8v157H0z"/>
      <path fill="#a5bcd6" d="M0 161l75 22 52-9 50-30 29-4 35 13v127H0z"/>
      <path fill="#4d0e12" opacity=".6" d="M0 178l30-5 60 23 78-20 16-7 43-8 20-15v58H0z"/>
      <path fill="#a5bcd6" d="M0 199h240v90H0z"/>
      <g stroke="#f5efc6" stroke-width="1.5">${sea}</g>
      ${lang === 'ar' ? beirut : paris}
      <path fill="#231815" d="M0 221q36 1 53 36l38 20h50l43-15 20-19 48-6v52H0z"/>
      <g stroke="#231815" fill="none" stroke-width="4">
        <path d="M3 277q17-59 56-35M7 267q2-61 22-77m158 92q24-46 60-60"/>
        <path stroke-width="9" stroke-linecap="round" d="M21 226l-9-21m11 11 17-14m-22 37 23-17m-9 23 18 10m153 3 5-25m7 13 19-6"/>
      </g>
    </g></svg>`;
}

function notebook() {
  const current = progress.current;
  const count = progress.completed.length;
  const recalled = Object.values(progress.recall).filter(days => days.length >= 2).length;
  const date = new Date().toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric'});
  const list = chapters.map(([name,...ids], i) => {
    const done = ids.filter(id => progress.completed.includes(id)).length;
    return `<details ${ids.includes(current) ? 'open' : ''}><summary>
      <span class="chapterNo">0${i+1}</span>${name}<span>${done} / ${ids.length}</span></summary>
      ${ids.map(lessonLink).join('')}</details>`;
  }).join('');
  const chapter = chapters.find(group => group.includes(current))[0];
  const minutes = Math.floor((progress.daily[dateKey()] || 0) / 60);
  const links = [
    ['basics','First words','Sounds & sentences','M12 8Q8 4 2 6v14q6-2 10 1 4-3 10-1V6q-6-2-10 2v13'],
    ['practice','Practice','Flashcards & speaking','M8 6a4 4 0 018 0v5a4 4 0 01-8 0zM5 10v1a7 7 0 0014 0v-1M12 18v4M8 22h8'],
    ['verbs','Conjugation','29 verbs & drills','M3 4h18v16H3zM3 9h18M3 14h18M10 4v16'],
    ['workbook','Workbook','Write & print','M4 20l1-5L17 3l4 4-12 12zM14 6l4 4M13 21h9']
  ];
  main.innerHTML = `<div class="notebook">
    <div class="welcome"><h1>${lang === 'ar' ? 'Mar7aba' : 'Bonjour'}<em>!</em></h1><span>${date}</span></div>
    <div class="dashboard"><div class="cover">
      <div class="coverCopy"><small>Lesson ${String(order.indexOf(current)+1).padStart(2,'0')} &nbsp; / &nbsp; ${chapter}</small>
      <h2>${lessons[current].title}</h2>
      <p>15 min study &nbsp; · &nbsp; 15 min practice</p>
      <button class="primary" onclick="start(${current})">
        ${progress.steps[current] !== undefined ? 'Resume lesson' : progress.completed.includes(current) ? 'Review lesson' : 'Start lesson'} <span>→</span></button></div>
      ${cityWindow()}</div>
      <div class="journal"><div class="spread"><h2>Study log</h2><small>7 days</small></div>
        <p><b>${minutes} min</b> today</p>
        <div class="log">${week()}</div>
        <div class="spread"><span>Lessons completed</span><b>${count} / ${lessons.length}</b></div>
        <progress aria-label="Course progress" value="${count}" max="${lessons.length}"></progress>
        <div class="spread"><span>Phrases recalled twice</span><b>${recalled} / ${phrases.length}</b></div>
      </div></div>
    <div class="shortcuts">${links.map(([href,name,description,path]) => `<a href="#${href}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>
      <span>${name}<small>${description}</small></span></a>`).join('')}</div>
    <section class="contents"><div class="spread"><h2>Course outline</h2>
      <button id="fold" onclick="foldChapters()">Expand all +</button></div>${list}</section>
    <footer>Recall counts correct answers on two different days. ${onPages ? 'Progress is saved in this browser.' : 'Progress is saved locally.'}</footer></div>`;
}

function foldChapters() {
  const chapters = Array.from(document.querySelectorAll('.contents details'));
  const expand = chapters.some(chapter => !chapter.open);
  chapters.forEach(chapter => chapter.open = expand);
  $('#fold').textContent = expand ? 'Collapse all −' : 'Expand all +';
}

function practice() {
  main.innerHTML = `<h1>Practice</h1>
    <select id="topic" aria-label="Lesson">${topicPicker()}</select>
    <section>${modes.map((mode, i) => `<button class="lesson"
       onclick="start(Number($('#topic').value), ${i})">${mode}<span>→</span></button>`).join('')}</section>`;
  $('#topic').value = progress.current;
}

function words() {
  main.innerHTML = `<h1>Word list</h1><p><a href="#basics">First 32 words &amp; sentence builder</a></p><br>
    <select id="group" aria-label="Word group"><option>All phrases</option><option>Saved</option>
    ${lang === 'ar' ? '<option>Verb charts</option>' : ''}</select>
    <input id="search" type="search" placeholder="Find a word or translation">
    <div id="matches"></div>`;
  $('#search').oninput = $('#group').onchange = listWords;
  listWords();
}

function listWords() {
  const group = $('#group').selectedIndex;
  const term = $('#search').value.toLowerCase();
  const list = group === 2 ? verbs : phrases;
  $('#matches').innerHTML = list.map((p, i) => {
    if (group === 1 && !progress.saved.includes(i)) return '';
    const text = group === 2 ? p.join(' ') : display(p) + ' ' + p.en;
    if (!text.toLowerCase().includes(term)) return '';
    if (group === 2) {
      return `<details><summary>${p[1]}<span>to ${p[0]}</span></summary>
        <p>He (past / present) &nbsp; ${p[1]} / ${p[2]}</p>
        <p>I (past / present) &nbsp; ${p[4]} / ${p[3]}</p></details>`;
    }
    return `<details><summary>${display(p)}<span>${p.en}</span></summary>
      <div class="row"><button onclick="listen(${i})">Listen</button>
      <button onclick="bookmark(${i}, this)">${saveLabel(i)}</button></div></details>`;
  }).join('') || '<p>No matching entries.</p>';
}

function saveLabel(i) {
  return progress.saved.includes(i) ? 'Remove from saved' : 'Save phrase';
}

function bookmark(i, button) {
  if (session) rememberCard(session.step);
  if (progress.saved.includes(i)) progress.saved = progress.saved.filter(id => id !== i);
  else progress.saved.push(i);
  button.textContent = saveLabel(i);
  save();
  if ($('#group')?.selectedIndex === 1) listWords();
}

function render() {
  leave();
  const hash = location.hash === '#queer' ? '#inclusive' : location.hash || '#home';
  for (const link of document.querySelectorAll('nav a')) {
    link.classList.toggle('active', link.hash === hash);
  }
  if (hash === '#basics') basics();
  else if (hash === '#verbs') conjugate();
  else if (hash === '#workbook') workbook();
  else if (hash === '#zodiac') zodiac();
  else if (hash === '#inclusive') inclusiveGuide();
  else if (hash === '#practice') practice();
  else if (hash === '#words') words();
  else notebook();
  window.scrollTo(0, 0);
}

function lessonLink(i) {
  const status = progress.steps[i] !== undefined ? 'Resume' : progress.completed.includes(i) ? '✓' : '→';
  return `<button class="lesson" onclick="start(${i})">
    <span class="number">${String(order.indexOf(i) + 1).padStart(2, '0')}</span>
    ${lessons[i].title}<span>${status}</span></button>`;
}

const modes = ['Read & listen', 'Recall', 'Write', 'Speak', 'Word parts',
  'Fill the gap', 'Build a sentence', 'Translate', 'Conversation', 'Meaning', 'Swap a detail'];
const rounds = [0,4,9,1,5,6,2,7,3,8];

function start(unit, mode = null) {
  const step = mode === null ? progress.steps[unit] || 0 : 0;
  session = {unit, mode, step, elapsed: 0, answers: new Map()};
  if (mode === null && progress.steps[unit] !== undefined) rememberCard(step);
  exercise();
}

function cardType(step) {
  if (step < rounds.length * 4) return rounds[Math.floor(step / 4)];
  return [10,5,6,7,3,8][Math.floor((step - 40) / 4) % 6];
}

function exercise() {
  const {unit, step, mode} = session;
  const kind = mode ?? cardType(step);
  const pos = step % 4;
  const earlier = order.slice(0, order.indexOf(unit)).filter(i => progress.completed.includes(i));
  // Interleave earlier lessons with new material during extra rounds.
  const mix = step >= 44 && earlier.length && pos % 2 && [5,6,7,3].includes(kind);
  const source = mix ? earlier[(Math.floor(step/4)+pos) % earlier.length] : unit;
  const id = source * 4 + pos;
  const phrase = phrases[id];
  const lesson = lessons[source];
  const example = phrase.example;
  const pair = example[lang];
  const sentence = pair.join(' ');
  const meaning = example.en.join(' ');
  const guided = [0,4,9].includes(kind);
  const review = step >= 40;
  const gap = (pos + Math.floor((step + 8) / 24)) % 2;
  const target = {5:pair[gap], 6:sentence, 7:sentence, 9:example.en[pos % 2]}[kind] || display(phrase);
  const prompt = [display(phrase), phrase.en, phrase.en, display(phrase), sentence,
    meaning, meaning, meaning, 'Your turn', pair[pos % 2], 'Change one detail'][kind];
  Object.assign(session, {id, kind, target, assisted:false, answered:false,
    key: unit + (guided ? '-study' : '-active')});
  const controls = `<div class="row"><button onclick="listen(${id})">Listen</button>
    <button onclick="listen(${id}, 0.7)">Slow</button>
    <button onclick="bookmark(${id}, this)">${saveLabel(id)}</button></div>`;

  main.innerHTML = `<div class="study">
    <div class="row"><button onclick="exitLesson()">Save & exit</button>
      <small>${review ? 'Extra practice' : modes[kind]} · ${mode !== null ? pos+1 + ' / 4' : review ? step-39 : step+1 + ' / 40'}</small>
      <time></time></div>
    <small id="idle" hidden>Timer paused · Tap or scroll to resume</small>
    <div class="page"><small>${lesson.title} · ${guided ? 'Guided study' : 'Active practice'}</small>
      <h2>${prompt}</h2>
      ${kind === 0 || kind === 3 ? '<p>' + phrase.en + '</p>' + controls : ''}
      <div id="task"></div><p id="result" role="status"></p>
      <div class="row"><button onclick="previous()" ${step ? '' : 'disabled'}>← Previous</button>
      <button class="primary" id="next" hidden onclick="advance()">Continue →</button></div>
    </div></div>`;
  const task = $('#task');
  if (kind === 0) {
    const tip = phrase.notes?.[lang] || (pos === 0 ? lesson.tips[lang] : '');
    task.innerHTML = `<p>${tip}</p><h3>In conversation</h3><b>${sentence}</b>
      <p>${meaning}</p><p>Repeat both versions. Cover the first one and say it again from memory.</p>
      ${pos === 0 ? '<details><summary>What you’ll do by the end</summary><p>' + prompts[unit] + '</p></details>' : ''}`;
    $('#next').hidden = false;
  } else if (kind === 4) {
    task.innerHTML = `<p>${meaning}</p>${pos === 0 ? "<p>"+patternNote(unit)+"</p>" : ""}${table([labels[lang], 'Meaning in context'],pair.map((word,j)=>[word,example.en[j]]))}
      <p>Read the two parts separately, then join them without a pause. Hide the second part and recall it.</p>
      <button onclick="this.parentElement.querySelector('tbody').hidden ^= true">Hide / show meanings</button>`;
    $('#next').hidden = false;
  } else if (kind === 1 || kind === 9) {
    const choices = lesson.phrases.map(item => kind === 1 ? display(item) : item.example.en[pos%2]);
    if (kind === 9) task.innerHTML = '<p>In “' + sentence + '”, what does this part mean?</p>';
    const unique = [...new Set(choices)];
    if (unique.length === 1) unique.push(example.en[1-pos%2]);
    for (const value of unique.sort(() => Math.random() - .5)) {
      const button = document.createElement('button');
      button.className = 'lesson';
      button.textContent = value;
      button.onclick = () => check(value);
      task.append(button);
    }
  } else if ([2,5,7].includes(kind)) {
    const cue = kind === 5 ? pair.map((v,i) => i === gap ? '____' : v).join(' ')
      : kind === 2 ? 'Write the original flashcard.' : 'Write the complete example sentence.';
    task.innerHTML = `<h3>${cue}</h3><form class="row"><input required id="answer" autocomplete="off"
      spellcheck="false" placeholder="${lang === 'ar' ? 'Lebanese transliteration' : 'French'}">
      <button>Check</button></form><button onclick="hint()">Show answer</button>`;
    $('form').onsubmit = event => { event.preventDefault(); check($('#answer').value); };
  } else if (kind === 6) {
    task.innerHTML = '<p>Tap the words in order. Tap a chosen word to put it back.</p><div id="built" class="row"></div><div id="pool" class="row"></div><button id="verify">Check</button> <button onclick="hint()">Show answer</button>';
    for (const word of tokens(sentence)) {
      const button = document.createElement('button');
      button.textContent = word;
      button.onclick = () => {
        if (!session.answered) (button.parentElement.id === 'pool' ? $('#built') : $('#pool')).append(button);
      };
      $('#pool').append(button);
    }
    $('#verify').onclick = () => check([...$('#built').children].map(b => b.textContent).join(' '));
  } else if (kind === 3) {
    task.innerHTML = `<p>Record just the phrase first. Then practice using it in a sentence. Replay the recording to compare your timing.</p>
      <div class="row"><button id="mic" onclick="record()">Record</button>
      <button onclick="accept('Self-review only.', false)">I practiced without a mic</button></div>`;
  } else {
    const tasks = ['Write the opening line.', 'Reply as the other person.', 'Add a question or change one detail.', 'Close the exchange. Read both roles aloud.'];
    const prior = [...session.answers].filter(([n]) => n < step && n >= step-pos);
    task.innerHTML = `<p>${prompts[unit]}</p><div id="dialogue"></div>
      <b>${kind === 10 ? 'Rewrite “' + sentence + '” with a different name, time or idea.' : tasks[pos]}</b>
      <textarea rows="3" aria-label="Your line" maxlength="400"></textarea>
      <p>Use fictional details. Your free writing stays here only during this session.</p>
      <button id="review">Review my line</button>`;
    $('#dialogue').textContent = prior.map(([n,line]) => (n%2 ? 'B · ' : 'A · ') + line).join('\n');
    $('textarea').value = session.answers.get(step) || '';
    $('#review').onclick = () => {
      const line = $('textarea').value.trim();
      if (clean(line).length < 2) return $('#result').textContent = 'Write a line to review.';
      session.answers.set(step, line);
      accept('Self-check · Compare your word order with “' + sentence + '”. Does your line fit the exchange? Read it at a natural pace.', false);
    };
  }
  updateClock();
  window.scrollTo(0,0);
}

function previous() {
  if (!session.step) return;
  changeStep(session.step - 1);
}

function changeStep(step) {
  releaseClip();
  clearTimeout(recordingTimer);
  window.speechSynthesis?.cancel();
  if (recorder?.state === 'recording') recorder.stop();
  session.step = step;
  lastAction = Date.now();
  rememberCard(step);
  exercise();
}

function hint() {
  session.assisted = true;
  $('#result').textContent = session.target;
}

function clean(text) {
  return text.normalize('NFC').toLowerCase().replace(/[^\p{L}0-9]/gu, '');
}

function check(value) {
  if (session.answered) return;
  if (clean(value) === clean(session.target)) {
    accept('Correct! ' + session.target, [1,2].includes(session.kind));
  } else {
    session.assisted = true;
    $('#result').textContent = 'Try again. Check the word order and spelling used in the lesson.';
  }
}

function accept(message, credit = true) {
  if (credit && !session.assisted && !session.answered) {
    const days = progress.recall[session.id] ??= [];
    if (!days.includes(dateKey())) days.push(dateKey());
    save();
  }
  session.answered = true;
  $('#result').textContent = message;
  $('#next').hidden = false;
}

function advance() {
  const {unit, mode, step} = session;
  if (mode !== null && step === 3) return render();
  if (mode !== null || step < 39 || (step+1) % 4 !== 0) return changeStep(step + 1);
  const active = progress.seconds[unit + '-active'] || 0;
  const study = progress.seconds[unit + '-study'] || 0;
  const ready = active >= 900;
  save();
  session.paused = true;
  main.innerHTML = `<div class="study"><h2>${ready ? 'Practice goal reached' : 'Round complete'}</h2>
    <p>Guided study ${clock(study)} · Active practice ${clock(active)} / 15:00</p>
    <progress max="900" value="${active}"></progress>
    <p>${ready ? 'Use the worksheet to review tomorrow.' : clock(900-active) + ' of active practice left. Keep practicing in four-card rounds or save your place for later.'}</p>
    <div class="row"><button onclick="session.paused=false;changeStep(${step})">← Previous</button>
    <button onclick="session.paused=false;changeStep(${step+1})">${modes[cardType(step+1)]} →</button>
    ${ready ? '<button class="primary" onclick="finish('+unit+')">Complete lesson</button>' : ''}
    <button onclick="exitLesson()">Save & exit</button></div></div>`;
}

function finish(unit) {
  if (!progress.completed.includes(unit)) progress.completed.push(unit);
  delete progress.steps[unit];
  delete progress.seconds[unit + '-active'];
  delete progress.seconds[unit + '-study'];
  restoreLesson();
  save();
  render();
}

function updateClock() {
  $('time').textContent = session.mode === null
    ? clock(progress.seconds[session.key]) + ' / 15:00' : clock(session.elapsed);
}

let lastAction = Date.now();
for (const event of ['pointerdown', 'keydown', 'input', 'scroll']) {
  document.addEventListener(event, () => lastAction = Date.now());
}
setInterval(() => {
  if (!session || session.paused || document.hidden || !document.hasFocus()) return;
  const idle = Date.now() - lastAction > 60000;
  $('#idle').hidden = !idle;
  if (idle) return;
  const today = dateKey();
  progress.daily[today] = (progress.daily[today] || 0) + 1;
  if (session.mode === null) {
    const key = session.key;
    progress.seconds[key] = (progress.seconds[key] || 0) + 1;
  }
  if (++session.elapsed % 10 === 0) save();
  updateClock();
}, 1000);

function listen(id, speed = 1) {
  if (session) rememberCard(session.step);
  const synth = window.speechSynthesis;
  if (!synth) {
    $('#status').textContent = 'Speech playback is unavailable in this browser.';
    return;
  }
  synth.cancel();
  const phrase = phrases[id];
  const utterance = new SpeechSynthesisUtterance(lang === 'fr' ? phrase.fr : voiceInput(phrase.latin));
  utterance.lang = lang === 'fr' ? 'fr-FR' : 'ar-LB';
  utterance.rate = speed;
  const voices = synth.getVoices().filter(voice => voice.localService && voice.lang.startsWith(lang));
  const voice = voices.find(v => v.lang === utterance.lang) || voices[0];
  if (!voice) {
    $('#status').textContent = 'Install a local ' + (lang === 'ar' ? 'Arabic' : 'French') + ' system voice for playback.';
    return;
  }
  utterance.voice = voice;
  utterance.onerror = event => {
    if (event.error === 'synthesis-failed') $('#status').textContent = 'Voice playback failed.';
  };
  synth.speak(utterance);
}

async function record() {
  const button = $('#mic');
  const result = $('#result');
  if (recorder?.state === 'recording') {
    recorder.stop();
    return;
  }

  const url = '/api/speak/' + lang + '/' + session.id;
  button.disabled = true;
  window.speechSynthesis?.cancel();
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({audio: true});
    if (!button.isConnected) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    const mic = new MediaRecorder(stream);
    recorder = mic;
    const chunks = [];
    mic.ondataavailable = event => chunks.push(event.data);
    mic.onstop = async () => {
      stream.getTracks().forEach(track => track.stop());
      if (!button.isConnected) return;
      clearTimeout(recordingTimer);
      button.disabled = true;
      button.textContent = 'Record again';
      const clip = new Blob(chunks, {type: mic.mimeType});
      const player = document.createElement('audio');
      player.controls = true;
      player.src = URL.createObjectURL(clip);
      releaseClip();
      $('#task').append(player);
      const data = new FormData();
      data.append('audio', clip, 'practice');
      result.textContent = 'Checking speech locally. The first run downloads Whisper…';
      try {
        const reply = onPages
          ? await checkRecording(clip, lang, session.id)
          : await request(url, {method: 'POST', body: data});
        if (!button.isConnected) return;
        if (reply.match) accept(reply.message);
        else {
          session.assisted = true;
          result.textContent = reply.message;
        }
      } catch (error) {
        result.textContent = error.message;
      } finally {
        button.disabled = false;
      }
    };
    mic.start();
    button.textContent = 'Stop recording';
    button.disabled = false;
    result.textContent = 'Listening for up to 15 seconds…';
    recordingTimer = setTimeout(() => {
      if (mic.state === 'recording') mic.stop();
    }, 15000);
  } catch {
    stream?.getTracks().forEach(track => track.stop());
    button.disabled = false;
    result.textContent = 'Allow microphone access in your browser and try again.';
  }
}

async function init() {
  ({lessons, verbs} = await request(onPages ? './lessons.json?v=2' : '/api/course'));
  phrases = lessons.flatMap(lesson => lesson.phrases);
  language.value = localStorage.getItem('lebo-language') || 'ar';
  language.onchange = switchLanguage;
  window.onhashchange = render;
  document.querySelectorAll("header a").forEach(link => {
    link.onclick = () => { if (link.hash === location.hash) render(); };
  });
  window.addEventListener('pagehide', leave);
  window.addEventListener('pageshow', event => { if (event.persisted) render(); });
  window.speechSynthesis?.getVoices();
  await switchLanguage();
}

init().catch(error => main.textContent = error.message);

function releaseClip() {
  const player = $('audio');
  if (player) {
    URL.revokeObjectURL(player.src);
    player.remove();
  }
}

// Approximate the sounds of chat spelling for the local voice only.
// Keep the original learner spelling on screen, including 2, 3 and 7.
function voiceInput(text) {
  const sounds = {
    sh:'ش', kh:'خ', gh:'غ', th:'ث', dh:'ذ', aa:'ا', ee:'ي', ii:'ي', oo:'و', ou:'و',
    2:'ء', 3:'ع', 7:'ح', b:'ب', t:'ت', j:'ج', d:'د', r:'ر', z:'ز', s:'س',
    f:'ف', k:'ك', l:'ل', m:'م', n:'ن', h:'ه', w:'و', y:'ي', a:'َ', i:'ِ', e:'ِ', u:'ُ', o:'ُ'
  };
  return text.toLowerCase().split(' ').map(word => {
    const initial = /^[aeiou]/.test(word) ? 'ا' : '';
    const parts = word.match(/sh|kh|gh|th|dh|aa|ee|ii|oo|ou|./g) || [];
    return initial + parts.map(part => sounds[part] || part).join('');
  }).join(' ');
}

let transcriber;

async function loadWhisper() {
  const { pipeline, env } = await import(
    'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js'
  );
  env.allowLocalModels = false;
  env.backends.onnx.wasm.numThreads = 1;
  return pipeline('automatic-speech-recognition', 'onnx-community/whisper-tiny', {
    device: 'wasm', dtype: 'q8'
  });
}

function consonants(text) {
  const mapping = {
    ب:'b', ت:'t', ث:'th', ج:'j', ح:'7', خ:'kh', د:'d', ذ:'dh', ر:'r', ز:'z',
    س:'s', ش:'sh', ص:'s', ض:'d', ط:'t', ظ:'z', ع:'3', غ:'gh', ف:'f', ق:'2',
    ك:'k', ل:'l', م:'m', ن:'n', ه:'h', ء:'2', أ:'2', إ:'2', ؤ:'2', ئ:'2'
  };
  return [...text.toLowerCase()].map(c => mapping[c] || c).join('')
    .replace(/[^a-z237]|[aeiouyw]/g, '').replace(/(.)\1+/g, '$1').replace(/^2/, '');
}

// Recordings stay in memory. Whisper expects mono audio at 16 kHz.
async function checkRecording(clip, code, id) {
  const context = new OfflineAudioContext(1, 1, 16000);
  const decoded = await context.decodeAudioData(await clip.arrayBuffer());
  const samples = decoded.getChannelData(0);
  if (samples.length < 4000 || !samples.some(x => Math.abs(x) > 0.01)) {
    return {match: false, message: 'No clear speech detected. Move closer and try again.'};
  }
  let text;
  try {
    transcriber ??= loadWhisper();
    const recognize = await transcriber;
    const result = await recognize(samples, {
      language: code === 'ar' ? 'arabic' : 'french', task: 'transcribe'
    });
    text = result.text.trim();
  } catch {
    transcriber = null;
    throw Error('Whisper could not load or run. Check your connection or replay the clip for self-review.');
  }
  const target = phrases[id];
  const tip = target.notes?.[code] || lessons[Math.floor(id / 4)].tips[code];
  if (code === 'fr') {
    const match = clean(text) === clean(target.fr);
    return {match, message: match ? 'Phrase recognized.' : 'Heard “' + text + '”. ' + tip};
  }
  const expected = consonants(target.latin);
  const match = expected.length >= 2 && expected === consonants(text);
  return {match, message: match ? 'The consonants matched. Replay your vowels and rhythm.'
    : 'Try “' + target.latin + '” again. ' + tip + ' Whisper can miss dialect words.'};
}
