// Lesson IDs stay stable so earlier bookmarks still point to the same phrases.
const chapters = [
  ['First conversations', 0, 1, 18, 2],
  ['People & relationships', 3, 19, 20],
  ['Everyday life', 4, 5, 6, 7, 8, 9],
  ['Queer conversations', 21, 22, 23, 24, 25, 26, 27, 28, 29],
  ['Stories & opinions', 10, 11, 12, 13],
  ['Tone, idioms & nuance', 14, 15, 16, 17]
];
const order = chapters.flatMap(group => group.slice(1));
const labels = {ar: 'Lebanese Arabic', fr: 'French'};

const signs = [
  ['Aries', 'el 7amal', 'Bélier'], ['Taurus', 'el tawr', 'Taureau'],
  ['Gemini', 'el jawza2', 'Gémeaux'], ['Cancer', 'el saratan', 'Cancer'],
  ['Leo', 'el asad', 'Lion'], ['Virgo', 'el 3adra', 'Vierge'],
  ['Libra', 'el mizan', 'Balance'], ['Scorpio', 'el 3a2rab', 'Scorpion'],
  ['Sagittarius', 'el 2aws', 'Sagittaire'], ['Capricorn', 'el jade', 'Capricorne'],
  ['Aquarius', 'el dalw', 'Verseau'], ['Pisces', 'el 7out', 'Poissons']
];

const persons = {
  ar: ['ana', 'enta', 'ente', 'howwe', 'hiyye', 'ne7na', 'ento', 'henne'],
  fr: ['je', 'tu', 'il / elle / on', 'nous', 'vous', 'ils / elles']
};

// Lebanese rows contain habitual, past and bare forms. Ra7 takes the bare form.
// French rows contain infinitive, present and past participle.
const patterns = [
  ['speak', 'be7ke bte7ke bte7ke bye7ke bte7ke mne7ke bte7ko bye7ko',
    '7keet 7keet 7keete 7eke 7ekyet 7keena 7keeto 7ekyo',
    'e7ke te7ke te7ke ye7ke te7ke ne7ke te7ko ye7ko',
    'parler', 'parle parles parle parlons parlez parlent', 'parlé'],
  ['eat', 'bekol btekol btekle byekol btekol mnekol bteklo byeklo',
    'akalet akalet akalte akal akalet akalna akalto akalo',
    'ekol tekol tekle yekol tekol nekol teklo yeklo',
    'manger', 'mange manges mange mangeons mangez mangent', 'mangé'],
  ['drink', 'beshrab bteshrab bteshrabe byeshrab bteshrab mneshrab bteshrabo byeshrabo',
    'shrebet shrebet shrebte shereb sherbet shrebna shrebto sherbo',
    'eshrab teshrab teshrabe yeshrab teshrab neshrab teshrabo yeshrabo',
    'boire', 'bois bois boit buvons buvez boivent', 'bu'],
  ['write', 'bektob btektob btektbe byektob btektob mnektob btektbo byektbo',
    'katabet katabet katabte katab katabet katabna katabto katabo',
    'ektob tektob tektbe yektob tektob nektob tektbo yektbo',
    'écrire', 'écris écris écrit écrivons écrivez écrivent', 'écrit'],
  ['do', 'ba3mol bta3mol bta3mle bya3mol bta3mol mna3mol bta3mlo bya3mlo',
    '3melet 3melet 3melte 3emel 3emlet 3melna 3melto 3emlo',
    'e3mol ta3mol ta3mle ya3mol ta3mol na3mol ta3mlo ya3mlo',
    'faire', 'fais fais fait faisons faites font', 'fait'],
  ['see', 'bshouf btshouf btshoufe byshouf btshouf mnshouf btshoufo byshoufo',
    'shefet shefet shefte shaaf shefet shefna shefto shefo',
    'shouf tshouf tshoufe yshouf tshouf nshouf tshoufo yshoufo',
    'voir', 'vois vois voit voyons voyez voient', 'vu'],
  ['study', 'bedros btedros btedrse byedros btedros mnedros btedrso byedrso',
    'daraset daraset daraste daras daraset darasna darasto daraso',
    'edros tedros tedrse yedros tedros nedros tedrso yedrso',
    'étudier', 'étudie étudies étudie étudions étudiez étudient', 'étudié'],
  ['understand', 'befham btefham btefhame byefham btefham mnefham btefhamo byefhamo',
    'fhemet fhemet fhemte fehem fehmet fhemna fhemto fehmo',
    'efham tefham tefhame yefham tefham nefham tefhamo yefhamo',
    'comprendre', 'comprends comprends comprend comprenons comprenez comprennent', 'compris']
];
const tenses = ['Present', 'Past', 'Near future'];
function forms(index, code = lang) {
  const [, present, past, bare, infinitive, french, participle] = patterns[index];
  return persons[code].map((person, i) => {
    if (code === 'ar') {
      return [person, present.split(' ')[i], past.split(' ')[i], 'ra7 ' + bare.split(' ')[i]];
    }
    const avoir = ['ai','as','a','avons','avez','ont'][i];
    const aller = ['vais','vas','va','allons','allez','vont'][i];
    return [person, french.split(' ')[i], avoir + ' ' + participle, aller + ' ' + infinitive];
  });
}

function table(headers, rows) {
  const cells = (row, tag) => row.map(v => '<' + tag + '>' + v + '</' + tag + '>').join('');
  return '<div class="scroll"><table><thead><tr>' + cells(headers, 'th') +
    '</tr></thead><tbody>' + rows.map(row => '<tr>' + cells(row, 'td') + '</tr>').join('') +
    '</tbody></table></div>';
}

function conjugate() {
  main.innerHTML = `<small>${labels[lang]} · Grammar</small><h1>Conjugation</h1>
    <p>${lang === 'ar'
      ? 'Read each row across. The first sound often tells you who is speaking. Ana be7ke means I speak. Drop ana once the subject is clear. For the future use ra7 e7ke, without the habitual b-. These are common spoken forms. Vowels vary by family and region.'
      : 'Read each row across. For these verbs, form the passé composé with avoir and a past participle. For the near future, use aller and the infinitive. Je becomes j’ before a vowel, as in j’ai parlé and j’écris. Iel uses the same verb form as il or elle.'}</p>
    <div class="row"><select id="verb" aria-label="Verb" onchange="verbChart()">
    ${patterns.map(([en, , , , fr], i) => `<option value="${i}">to ${en} · ${lang === 'ar' ? forms(i)[0][1] : fr}</option>`).join('')}</select>
    <button onclick="window.print()">Print chart</button></div>
    <div id="chart"></div><div id="drill" class="page"></div>
    ${lang === 'ar' ? '<h2>More verb forms</h2>' + table(['English','He · past','He · present','I · present','I · past'], verbs) : ''}`;
  verbChart();
}

function verbChart() {
  const rows = forms(+$('#verb').value);
  $('#chart').innerHTML = table(['Subject', ...tenses], rows);
  quiz(rows.flatMap(row => tenses.map((tense, i) => [row[0] + ' · ' + tense, row[i + 1]])), 'Type the verb only, including any helper.');
}

function zodiac() {
  const ar = lang === 'ar';
  const rows = signs.map(([name, lb, fr]) => [name, ar ? lb : fr, ar ? 'Burje ' + lb : 'Je suis ' + fr]);
  main.innerHTML = `<small>Small talk · ${labels[lang]}</small><h1>The zodiac</h1>
    <p>${ar ? 'Shu burjak? or Shu burjik? means What’s your sign? Reply with Burje and the sign. To ask about someone else, use Shu burjo? (his) or Shu burja? (hers).'
    : 'Ask Quel est ton signe ? or, more casually, T’es de quel signe ? Reply with Je suis and the sign. For birthdays try Tu es né quand ? or Tu es née quand ? They sound alike.'}</p>
    <div class="row"><button class="primary" onclick="start(20)">Birthday conversation →</button>
    <button onclick="window.print()">Print vocabulary</button></div>
    ${table(['English','Sign','My sign'], rows)}<div class="page" id="drill"></div>`;
  quiz(rows.map(([name,,answer]) => ['Tell a friend you’re ' + name, answer]), 'Use the full sentence.');
}

function quiz(items, instruction) {
  const pool = items.slice().sort(() => Math.random() - .5);
  let index = 0;
  function show() {
    const [prompt, target] = pool[index];
    $('#drill').innerHTML = `<small>Practice · ${index + 1} / ${pool.length}</small>
      <h3>${prompt}</h3><p>${instruction}</p>
      <form class="row"><input aria-label="Answer" required autocomplete="off"><button>Check</button></form>
      <p role="status"></p><button id="reveal">Show answer</button>
      <button id="another" hidden>Next →</button>`;
    const feedback = $('#drill p[role]');
    function reveal(prefix) {
      feedback.textContent = prefix + target;
      $('#another').hidden = false;
    }
    $('#drill form').onsubmit = event => {
      event.preventDefault();
      if (clean($('#drill input').value) === clean(target)) reveal('Correct! ');
      else feedback.textContent = 'Try again. Check the ending and any helper words.';
    };
    $('#reveal').onclick = () => reveal('Answer · ');
    $('#another').onclick = () => {
      index = (index + 1) % pool.length;
      show();
      $('#drill input').focus();
    };
  }
  show();
}

// Each lesson ends with a task that needs an original response.
const prompts = [
  'You meet Sam at a café. Greet Sam, introduce yourself, ask how things are going and respond to the introduction. Then swap roles.',
  'Spell a word aloud, explain one sound to a friend and put the word into a sentence about yourself.',
  'Ask for a coffee, thank the server and reply when a friend thanks you.',
  'Introduce two people you care about. Say where one of them lives and where the other works.',
  'Order two different drinks. Change one ingredient, then ask for the bill.',
  'Give a visitor directions to the station. Include two turns and a landmark.',
  'Describe a weekday from waking up to going to bed. Change three details for the weekend.',
  'Invite a friend out tomorrow. Suggest a time, decline that time and agree on another one.',
  'Tell a friend where you went yesterday, who you saw and when you got home.',
  'Ask someone to repeat a question slowly. Pick a word and ask what it means.',
  'Set a scene, introduce an unexpected event, then say what happened next.',
  'Give your view of a film. Agree with one point and gently challenge another.',
  'What would you do with a free afternoon? Give two possibilities and explain why.',
  'Disagree with a friend about a plan. Acknowledge their point and propose a compromise.',
  'Write the same reply twice. Mark which word you would stress to sound skeptical instead of sincere.',
  'Retell an event in four sentences. Use a filler, change direction, then wrap up.',
  'Reassure a friend about a mistake. Give a literal version and a more idiomatic one.',
  'Argue for a change to a plan. Concede a point and close the conversation politely.',
  'Introduce a fictional person. Give a name, a hometown, a current city and a language. Change the city and repeat.',
  'Introduce a couple using their own words for each other. Ask how each person wants to be addressed.',
  'Ask a friend their sign and birthday. Use two different signs, then ask about a third person.',
  'A fictional friend comes out to you. Write their words and a supportive reply. Ask whether it should stay private.',
  'Invite a friend on a date. Write one version that asks about attraction and one that simply suggests coffee.',
  'Introduce two fictional speakers by name. Let each describe their own gender if they choose to.',
  'Introduce yourself with a name and pronouns. Ask someone how they prefer to be addressed and practice using a name instead.',
  'Tell a friend that two people are getting married. Say when, introduce a spouse and congratulate the couple.',
  'Ask a friend to keep a conversation private. Write a reassuring reply without assuming who else knows.',
  'Correct a name, set a boundary and thank the listener for respecting it.',
  'Ask for permission. Write a yes and a no, then respond to the no without pressure.',
  'Invite a friend to Pride and explain what helps you feel welcome. Reply with an offer to go together.'
];

function topicPicker() {
  return order.map(i => `<option value="${i}">${lessons[i].title}</option>`).join('');
}

function workbook() {
  main.innerHTML = `<div class="row tools"><select id="sheet" aria-label="Worksheet" onchange="sheetPage()">
    ${topicPicker()}</select><button class="primary" onclick="window.print()">Print / Save PDF</button>
    <button onclick="toggleAnswers()">Answer key</button></div><div id="paper"></div>`;
  $('#sheet').value = progress.current;
  sheetPage();
}

function toggleAnswers() {
  const key = $('#key');
  key.hidden = !key.hidden;
  if (!key.hidden) key.scrollIntoView({behavior: 'smooth'});
}

function sheetPage() {
  const n = +$('#sheet').value;
  const unit = lessons[n];
  const blank = '<input class="line" aria-label="Write your answer" autocomplete="off">';
  const lines = unit.phrases.map(p => p.example[lang]);
  $('#paper').innerHTML = `<small>${labels[lang]} · Worksheet ${order.indexOf(n) + 1}</small>
    <h2>${unit.title}</h2><p>${unit.tips[lang]}</p>
    <h3>1. Translate from memory</h3>
    ${unit.phrases.map(p => `<label>${p.en} ${blank}</label>`).join('')}
    <h3>2. Fill in the missing words</h3>
    ${lines.map(([a,b], i) => `<label>${unit.phrases[i].example.en.join(' ')} · ${i % 2 ? blank + ' ' + b : a + ' ' + blank}</label>`).join('')}
    <h3>3. Put the sentence in order</h3>
    ${lines.slice(0,2).map(pair => `<label>${tokens(pair.join(' ')).join(' / ')} ${blank}</label>`).join('')}
    <h3>4. Write an exchange</h3><p>${prompts[n]}</p>
    <textarea aria-label="Your conversation" rows="5"></textarea>
    <p class="tools">Use invented details if you like. Answers stay on this page until you leave. Print before switching sheets.</p>
    <div id="key" hidden><h2>Answer key · ${unit.title}</h2>
    <h3>1. Phrases</h3>${unit.phrases.map(display).join(' · ')}
    <h3>2. Missing words</h3>${lines.map((pair,i) => pair[1-i%2]).join(' · ')}
    <h3>3. Sentences</h3>${lines.slice(0,2).map(pair => pair.join(' ')).join(' · ')}
    <h3>4. Check your exchange</h3><p>Underline two expressions from this sheet. Check each subject and verb. Say the conversation aloud, then replace a name or detail and repeat.</p></div>`;
}

function tokens(text) {
  const words = text.replace(/[!?.,]/g, '').trim().split(/\s+/);
  const mixed = words.slice().sort(() => Math.random() - .5);
  if (mixed.join() === words.join()) mixed.push(mixed.shift());
  return mixed;
}

function queerGuide() {
  const ar = lang === 'ar';
  main.innerHTML = `<small>${labels[lang]} · Community</small><h1>Queer conversations</h1>
    <p>Practice with fictional characters or your own words. You never have to share personal details. Ask before discussing someone’s identity with others.</p>
    <div class="page"><h3>${ar ? 'Ya Allah, ana lesbian!' : 'Oh mon Dieu, je suis lesbienne !'}</h3>
    <p>OMG, I’m a lesbian! · ${ar ? 'This mixes Lebanese and English. You can also say Ana mesliyye. In a text, OMG, ana lesbian! works too.' : 'With friends you might also say Mais en fait, je suis lesbienne ! when something suddenly clicks.'}</p>
    <h3>${ar ? 'Enta gay? / Ente gay?' : 'T’es gay ?'}</h3><p>Are you gay? · That’s direct. If the point is a date, try <b>${ar ? 'Mnetla3 sawa?' : 'Ça te dit de sortir ensemble ?'}</b> (Want to go out together?)</p>
    <h3>${ar ? 'Henne ra7 yetjawwazo!' : 'Elles vont se marier ! / Ils vont se marier !'}</h3>
    <p>They’re getting married! · ${ar ? 'Henne refers to the couple. Ra7 gives the future meaning.' : 'You can also say Sam et Alex vont se marier !'}</p>
    </div>
    ${[19,...order.filter(n => n >= 21)].map(i => lessonLink(i)).join('')}
    <h2>Words people use</h2>
    <p>${ar ? 'These are examples of Lebanese conversations that mix Arabic and English. Local vocabulary and personal preferences vary.' : 'Follow the person’s own wording. Some forms sound identical but have different written endings.'}</p>
    ${table(['English',labels[lang]], [
      ['lesbian','lesbian / mesliyye','lesbienne'],['gay','gay / mesle','gay'],
      ['bisexual','bi','bi / bisexuel / bisexuelle'],['pansexual','pan','pansexuel / pansexuelle'],
      ['a trans man','zalame trans','un homme trans'],['a trans woman','mara trans','une femme trans'],
      ['nonbinary','non-binary','non-binaire'],['genderfluid','genderfluid','genre fluide'],
      ['asexual','ace','asexuel / asexuelle'],['aromantic','aro','aromantique'],
      ['intersex','intersex','intersexe'],['my partner','shrike / shrikte','mon partenaire / ma partenaire'],
      ['my fiancée','khatibte','ma fiancée'],['my fiancé','khatibe','mon fiancé'],
      ['I love you','B7ebbak / B7ebbik','Je t’aime'],['I’m still figuring it out','Ba3dne 3am efham 7ale','Je me cherche encore'],
      ['I don’t use labels','Ma besta3mel labels','Je ne mets pas d’étiquette']
    ].map(row => [row[0],row[ar ? 1 : 2]]))}`;
}

// A pattern to practice before translating the example sentences.
function patternNote(unit) {
  const notes = {
    0: ['Start with Mar7aba. Add esme (my name is) and a name. Mar7aba, esme Sam. Now try another name. Ask Shu esmak? or Shu esmik? to invite a reply.',
        'Start with Bonjour. Add je m’appelle and a name. Bonjour, je m’appelle Sam. Try another name. Ask Et toi ? to invite a reply.'],
    1: ['2alb → 2albe, 3ayn → 3ayne. Add an ending for my. Compare 7obb (love) with 7obbe (my love).',
        'Un cœur → mon cœur. Un œil → mon œil. Try saying de l’eau, then Je veux de l’eau.'],
    18: ['Ana + name, ana men + origin, ana bi + location. Ana men Beirut, bas ana bi Paris means I’m from Beirut, but I’m in Paris.',
         'Je suis + name, je suis de + origin, je suis à + location. Je suis de Paris, mais je suis à Beyrouth means I’m from Paris, but I’m in Beirut.'],
    19: ['Hon means here. Change 7abibte hon to 7abibte bi Paris. The place follows the person directly.',
         'Ma copine est ici → Ma copine est à Paris. Keep est when you change the place.'],
    20: ['Use Burje + a sign. Try Burje el 7out, then replace el 7out with el 3a2rab.',
         'Je suis Poissons → Je suis Scorpion. Use Tu es… ? to turn the same idea into a question.'],
    21: ['Ana + label. Add kamen for too. Ana queer → Ana queer kamen. In a question, raise your pitch on the label.',
         'Je suis + label. Add aussi for too. Je suis queer → Je suis queer aussi.'],
    25: ['Henne + ra7 + yetjawwazo. Move the wedding to tomorrow by adding bokra.',
         'Elles + vont + se marier. Move the wedding to tomorrow by adding demain.']
  };
  return notes[unit]?.[lang === 'ar' ? 0 : 1] || lessons[unit].tips[lang];
}

const starterWords = [
  ['I','ana','je'], ['we','ne7na','nous'], ['here','hon','ici'],
  ['today','el yom','aujourd’hui'], ['tomorrow','bokra','demain'], ['yesterday','mbere7','hier'],
  ['yes','eh','oui'], ['no','la2','non'], ['and','w','et'], ['but','bas','mais'],
  ['with','ma3','avec'], ['without','bala','sans'], ['from','men','de'],
  ['where','wen','où'], ['when','emta','quand'], ['how','kif','comment'],
  ['who','min','qui'], ['why','leh','pourquoi'], ['what?','shu','quoi'],
  ['my name','esme','mon prénom'], ['water','mayy','eau'], ['coffee','2ahwe','café'],
  ['tea','shay','thé'], ['milk','7alib','lait'], ['sugar','sekkar','sucre'],
  ['house','bet','maison'], ['family','3ayle','famille'], ['love','7obb','amour'],
  ['I want','badde','je veux'], ['I speak','be7ke','je parle'], ['I understand','befham','je comprends'],
  ['I don’t understand','ma befham','je ne comprends pas']
];

function basics() {
  const ar = lang === 'ar';
  const vocabulary = starterWords.map(row => [row[0], row[ar ? 1 : 2]]);
  const sounds = ar ? [
    ['2','A catch in the throat, like the break in uh-oh','2alb · heart'],
    ['3','A voiced sound made with a gentle narrowing deep in the throat','3ayn · eye'],
    ['7','An airy, deeper h with no voicing','7obb · love'],
    ['kh','A rough sound like ch in Scottish loch','khayye · my brother'],
    ['gh','A voiced version of kh','ghale · expensive'],
    ['sh','As in shoe','shu · what']
  ] : [
    ['ou','Round your lips for oo','vous · you'],
    ['u','Say ee and round your lips without pulling your tongue back','tu · you'],
    ['on','Let the vowel resonate through your nose without a final n','bon · good'],
    ['oi','Glide from w to ah','moi · me'],
    ['eau','A single rounded o','eau · water'],
    ['ch','As in shoe','chat · cat']
  ];
  main.innerHTML = `<small>${labels[lang]} · Start here</small><h1>From sounds to sentences</h1>
    <p>${ar ? 'Lebanese chat spelling uses numbers for sounds English letters don’t represent well. Read 7 as a sound, never as the word seven. Mar7aba breaks into mar • 7a • ba. Try typing one syllable at a time. Different spellings are common. The quizzes use the spelling on this page.'
    : 'Read groups of letters together. Say bon, then jour, then bonjour. In questions like Ça va ? let the pitch rise. In the answer Ça va, let it fall.'}</p>
    ${table(['Spelling','How to say it','Example'], sounds)}
    <h2>Make a statement</h2>
    <p>${patternNote(18)}</p>
    <h2>Build a request</h2>
    <p>${ar ? 'Badde (I want) + 2ahwe (coffee) + bala sekkar (without sugar). Say Badde 2ahwe bala sekkar. Swap 2ahwe for shay, then try ma3 7alib instead of bala sekkar.'
      : 'Je voudrais (I’d like) + un café (a coffee) + sans sucre (without sugar). Say Je voudrais un café sans sucre. Swap un café for un thé, then try avec du lait instead of sans sucre.'}</p>
    <div id="builder" class="page"></div>
    <h2>Make it negative</h2>
    <p>${ar ? 'Put ma before an action. Befham → Ma befham (I don’t understand). Before a description or place, try mesh. Ana mesh hon means I’m not here.'
      : 'Put ne and pas around the conjugated verb. Je comprends → Je ne comprends pas. In casual speech you’ll often hear Je comprends pas.'}</p>
    <div class="row"><button class="primary" onclick="start(0)">First lesson →</button>
    <button onclick="start(18)">Practice first sentences</button></div>
    <h2>First 32 words & expressions</h2>${table(['English',labels[lang]],vocabulary)}
    <div id="drill" class="page"></div>`;
  quiz(vocabulary, 'Type the word or expression.');
  const parts = [
    [['I want','Badde','Je veux'], ['I’d like (polite)','Badde','Je voudrais']],
    [['coffee','2ahwe','un café'], ['tea','shay','un thé']],
    [['with milk','ma3 7alib','avec du lait'], ['without sugar','bala sekkar','sans sucre']]
  ];
  if (ar) parts[0][1] = ['I’d like, if possible','Eza fi majel, badde'];
  $('#builder').innerHTML = '<div class="row">' + parts.map((choices,i) =>
    '<select aria-label="Sentence part ' + (i+1) + '">' +
    choices.map(row => '<option>' + row[0] + '</option>').join('') + '</select>').join('') +
    '</div><p>Say the sentence aloud before revealing it.</p><button>Reveal sentence</button><h3></h3>';
  $('#builder').onchange = () => $('#builder h3').textContent = '';
  $('#builder button').onclick = () => {
    $('#builder h3').textContent = [...document.querySelectorAll('#builder select')].map(
      (select,i) => parts[i][select.selectedIndex][ar ? 1 : 2]).join(' ') + '.';
  };
}
