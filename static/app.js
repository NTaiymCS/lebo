const onPages = document.documentElement.dataset.host === 'pages';
const $ = selector => document.querySelector(selector);
const main = $('main');
const language = $('#language');
const levels = ['First steps', 'Daily life', 'Making plans', 'Conversation', 'Opinions', 'Nuance'];
const modes = ['Read & listen', 'Recall', 'Write', 'Speak'];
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
    const height = Math.min(60, 2 + seconds / 30);
    bars += `<div title="${clock(seconds)}"><i style="height:${height}px"></i>
      ${date.toLocaleDateString('en', {weekday: 'short'})}</div>`;
  }
  return bars;
}

function notebook() {
  const current = progress.current;
  const count = progress.completed.length;
  const recalled = Object.values(progress.recall).filter(days => days.length >= 2).length;
  const list = lessons.map((lesson, i) => {
    const done = progress.completed.includes(i);
    const heading = i % 3 === 0 ? `<section><small>${levels[i / 3]}</small></section>` : '';
    return heading + `<button class="lesson" onclick="start(${i})">
      <span class="number">${String(i + 1).padStart(2, '0')}</span>
      ${lesson.title}<span>${done ? '✓' : progress.steps[i] ? 'Resume' : '→'}</span></button>`;
  }).join('');

  main.innerHTML = `<div class="layout">
    <div><small>Lesson ${current + 1} / ${lessons.length} &nbsp; · &nbsp; ${levels[Math.floor(current / 3)]}</small>
      <h1>${lessons[current].title}</h1>
      <p>15 minutes of guided study, then 15 minutes of active practice.</p>
      <button class="primary" onclick="start(${current})">
        ${progress.steps[current] ? 'Pick up where I left off' : 'Open lesson'} →</button>
    </div>
    <aside><small>Study log</small>
      <h2>${clock(progress.daily[dateKey()])} today</h2>
      <div class="log">${week()}</div>
      <p>${count} of ${lessons.length} lessons complete
      <progress value="${count}" max="${lessons.length}"></progress></p>
      ${recalled} of ${phrases.length} phrases recalled on two separate days
      ${onPages ? '<p>Progress is saved in this browser.</p>' : ''}
    </aside></div>
    <section><h2>Contents</h2>${list}</section>`;
}

function practice() {
  main.innerHTML = `<h1>Practice</h1>
    <select id="topic" aria-label="Lesson">${lessons.map((item, i) =>
      `<option value="${i}">${item.title}</option>`).join('')}</select>
    <section>${modes.map((mode, i) => `<button class="lesson"
       onclick="start(Number($('#topic').value), ${i})">${mode}<span>→</span></button>`).join('')}</section>`;
  $('#topic').value = progress.current;
}

function words() {
  main.innerHTML = `<h1>Word list</h1>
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
  if (progress.saved.includes(i)) progress.saved = progress.saved.filter(id => id !== i);
  else progress.saved.push(i);
  button.textContent = saveLabel(i);
  save();
  if ($('#group')?.selectedIndex === 1) listWords();
}

function render() {
  leave();
  const hash = location.hash || '#home';
  for (const link of document.querySelectorAll('nav a')) {
    link.classList.toggle('active', link.hash === hash);
  }
  if (hash === '#practice') practice();
  else if (hash === '#words') words();
  else notebook();
  window.scrollTo(0, 0);
}

function start(unit, mode = null) {
  const step = mode === null ? progress.steps[unit] || 0 : 0;
  session = {unit, mode, step, elapsed: 0};
  if (mode === null) {
    progress.current = unit;
    save();
  }
  exercise();
}

function exercise() {
  const {unit, step, mode} = session;
  const kind = mode ?? Math.floor(step / 4);
  const id = unit * 4 + step % 4;
  const phrase = phrases[id];
  const show = kind === 0 || kind === 3;
  const lesson = lessons[unit];
  session.id = id;
  session.kind = kind;
  session.key = unit + (kind ? '-active' : '-study');
  session.assisted = false;
  session.answered = false;
  const controls = `<div class="row"><button onclick="listen(${id})">Listen</button>
    <button onclick="listen(${id}, 0.7)">Slow</button>
    <button onclick="bookmark(${id}, this)">${saveLabel(id)}</button></div>`;

  main.innerHTML = `<div class="study">
    <div class="row"><button onclick="render()">← Back</button>
      <small>${modes[kind]} · ${step + 1} / ${mode === null ? 16 : 4}</small>
      <time></time></div>
    <div class="page"><small>${lesson.title}</small>
      <h2>${show ? display(phrase) : phrase.en}</h2>
      ${show ? '<p>' + phrase.en + '</p>' + controls : ''}
      <div id="task"></div><p id="result" role="status"></p>
      <button class="primary" id="next" hidden onclick="advance()">Continue →</button>
    </div></div>`;
  const task = $('#task');
  if (kind === 0) {
    task.innerHTML = `<p>${lesson.tips[lang]}</p>
      <p>Playback approximates the spelling. Local voices may have a different accent.</p><p>Spend about 3–4 minutes here. Repeat slowly, cover the phrase and say it again.
      Try it in a short exchange.</p>`;
    $('#next').hidden = false;
  } else if (kind === 1) {
    const options = lesson.phrases.map((item, i) => ({item, i, order: Math.random()}));
    task.innerHTML = options.sort((a, b) => a.order - b.order).map(({item, i}) =>
      `<button class="lesson" onclick="check(${unit * 4 + i})">${display(item)}</button>`).join('');
  } else if (kind === 2) {
    task.innerHTML = `<form class="row"><input required id="answer" autocomplete="off"
      spellcheck="false" placeholder="${lang === 'ar' ? 'Lebanese transliteration' : 'French'}">
      <button>Check</button></form><button onclick="hint()">Show spelling</button>`;
    $('form').onsubmit = event => { event.preventDefault(); check(); };
    $('#answer').focus();
  } else {
    task.innerHTML = `<p>Say the phrase, then stop the recording. Whisper runs on your computer.</p>
      <div class="row"><button id="mic" onclick="record()">Record</button>
      <button onclick="accept('Self-review only.', false)">I practiced without a mic</button></div>`;
  }
  updateClock();
}

function hint() {
  session.assisted = true;
  $('#result').textContent = display(phrases[session.id]);
}

function clean(text) {
  return text.normalize('NFC').toLowerCase().replace(/[^\p{L}0-9]/gu, '');
}

function check(choice) {
  if (session.answered) return;
  const target = display(phrases[session.id]);
  const correct = choice === undefined ? clean($('#answer').value) === clean(target) : choice === session.id;
  if (correct) accept('Correct! ' + target);
  else {
    session.assisted = true;
    $('#result').textContent = choice === undefined
      ? 'Try the spelling used in this lesson.'
      : display(phrases[choice]) + ' means “' + phrases[choice].en + '”. Try again.';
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
  releaseClip();
  clearTimeout(recordingTimer);
  const {unit, mode} = session;
  window.speechSynthesis?.cancel();
  if (recorder?.state === 'recording') recorder.stop();
  if (++session.step === (mode === null ? 16 : 4)) {
    if (mode !== null) return render();
    const active = progress.seconds[unit + '-active'] || 0;
    session = null;
    main.innerHTML = `<div class="study"><h2>Round complete</h2>
      <p>Guided study ${clock(progress.seconds[unit + '-study'])} · Active practice ${clock(active)} / 15:00</p>
      <p>Switch roles and try the same conversation without looking at the answers.</p>
      <div class="row"><button onclick="repeat(${unit})">Repeat active practice</button>
      <button class="primary" onclick="finish(${unit})">Complete lesson</button></div></div>`;
  } else {
    if (mode === null) progress.steps[unit] = session.step;
    exercise();
  }
  save();
}

function repeat(unit) {
  progress.steps[unit] = 4;
  start(unit);
}

function finish(unit) {
  if (!progress.completed.includes(unit)) progress.completed.push(unit);
  delete progress.steps[unit];
  delete progress.seconds[unit + '-active'];
  delete progress.seconds[unit + '-study'];
  const next = lessons.findIndex((_, i) => !progress.completed.includes(i));
  progress.current = next < 0 ? unit : next;
  save();
  render();
}

function updateClock() {
  $('time').textContent = session.mode === null
    ? clock(progress.seconds[session.key]) + ' / 15:00' : clock(session.elapsed);
}

setInterval(() => {
  if (!session || document.hidden || !document.hasFocus()) return;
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
  ({lessons, verbs} = await request(onPages ? './lessons.json' : '/api/course'));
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
  const tip = lessons[Math.floor(id / 4)].tips[code];
  if (code === 'fr') {
    const match = clean(text) === clean(target.fr);
    return {match, message: match ? 'Phrase recognized.' : 'Heard “' + text + '”. ' + tip};
  }
  const expected = consonants(target.latin);
  const match = expected.length >= 2 && expected === consonants(text);
  return {match, message: match ? 'The consonants matched. Replay your vowels and rhythm.'
    : 'Try “' + target.latin + '” again. ' + tip + ' Whisper can miss dialect words.'};
}
