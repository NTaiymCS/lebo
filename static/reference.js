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
    'comprendre', 'comprends comprends comprend comprenons comprenez comprennent', 'compris'],
  ["open", "befta7 btefta7 btefta7e byefta7 btefta7 mnefta7 btefta7o byefta7o", "fata7et fata7et fata7te fata7 fata7et fata7na fata7to fata7o", "efta7 tefta7 tefta7e yefta7 tefta7 nefta7 tefta7o yefta7o", "ouvrir", "ouvre ouvres ouvre ouvrons ouvrez ouvrent", "ouvert"],
  ["go", "brou7 btrou7 btrou7e byerou7 btrou7 mnrou7 btrou7o byerou7o", "re7et re7et re7te raa7 ra7et re7na re7to ra7o", "rou7 trou7 trou7e yerou7 trou7 nrou7 trou7o yerou7o", "aller", "vais vas va allons allez vont", "allé"],
  ["say", "b2oul bt2oul bt2oule by2oul bt2oul mn2oul bt2oulo by2oulo", "2elet 2elet 2elte 2aal 2alet 2elna 2elto 2alo", "2oul t2oul t2oule y2oul t2oul n2oul t2oulo y2oulo", "dire", "dis dis dit disons dites disent", "dit"],
  ["know", "ba3ref bta3ref bta3rfe bya3ref bta3ref mna3ref bta3rfo bya3rfo", "3refet 3refet 3refte 3eref 3erfet 3refna 3refto 3erfo", "e3ref ta3ref ta3rfe ya3ref ta3ref na3ref ta3rfo ya3rfo", "savoir", "sais sais sait savons savez savent", "su"],
  ["hear", "besma3 btesma3 btesma3e byesma3 btesma3 mnesma3 btesma3o byesma3o", "sme3et sme3et sme3te seme3 sem3et sme3na sme3to sem3o", "esma3 tesma3 tesma3e yesma3 tesma3 nesma3 tesma3o yesma3o", "entendre", "entends entends entend entendons entendez entendent", "entendu"],
  ["sleep", "bnem btnem btneme byneem btnem mnnem btnemo bynemo", "nemet nemet nemte neem nemet nemna nemto nemo", "nem tnem tneme ynem tnem nnem tnemo ynemo", "dormir", "dors dors dort dormons dormez dorment", "dormi"],
  ["become", "bsiir btsiir btsiire bysiir btsiir mnsiir btsiiro bysiiro", "seret seret serte saar saret serna serto saro", "siir tsiir tsiire ysiir tsiir nsiir tsiiro ysiiro", "devenir", "deviens deviens devient devenons devenez deviennent", "devenu"],
  ["order", "botlob btotlob btotlbe byotlob btotlob mnotlob btotlbo byotlbo", "talabet talabet talabte talab talabet talabna talabto talabo", "otlob totlob totlbe yotlob totlob notlob totlbo yotlbo", "commander", "commande commandes commande commandons commandez commandent", "commandé"],
  ["play", "bel3ab btel3ab btel3abe byel3ab btel3ab mnel3ab btel3abo byel3abo", "l3ebet l3ebet l3ebte le3eb le3bet l3ebna l3ebto le3bo", "el3ab tel3ab tel3abe yel3ab tel3ab nel3ab tel3abo yel3abo", "jouer", "joue joues joue jouons jouez jouent", "joué"],
  ["return", "berja3 bterja3 bterja3e byerja3 bterja3 mnerja3 bterja3o byerja3o", "rje3et rje3et rje3te reje3 rej3et rje3na rje3to rej3o", "erja3 terja3 terja3e yerja3 terja3 nerja3 terja3o yerja3o", "revenir", "reviens reviens revient revenons revenez reviennent", "revenu"],
  ["arrive", "bousal btousal btousale byousal btousal mnousal btousalo byousalo", "wselet wselet wselte wesel weslet wselna wselto weslo", "ousal tousal tousale yousal tousal nousal tousalo yousalo", "arriver", "arrive arrives arrive arrivons arrivez arrivent", "arrivé"],
  ["cook", "botbokh btotbokh btotbkhe byotbokh btotbokh mnotbokh btotbkho byotbkho", "tabakhet tabakhet tabakhte tabakh tabakhet tabakhna tabakhto tabakho", "otbokh totbokh totbkhe yotbokh totbokh notbokh totbkho yotbkho", "cuisiner", "cuisine cuisines cuisine cuisinons cuisinez cuisinent", "cuisiné"],
  ["pay", "bedfa3 btedfa3 btedfa3e byedfa3 btedfa3 mnedfa3 btedfa3o byedfa3o", "dafa3et dafa3et dafa3te dafa3 dafa3et dafa3na dafa3to dafa3o", "edfa3 tedfa3 tedfa3e yedfa3 tedfa3 nedfa3 tedfa3o yedfa3o", "payer", "paie paies paie payons payez paient", "payé"],
  ["run", "berkod bterkod bterkde byerkod bterkod mnerkod bterkdo byerkdo", "rakadet rakadet rakadte rakad rakadet rakadna rakadto rakado", "erkod terkod terkde yerkod terkod nerkod terkdo yerkdo", "courir", "cours cours court courons courez courent", "couru"],
  ["ask", "bes2al btes2al btes2ale byes2al btes2al mnes2al btes2alo byes2alo", "sa2alet sa2alet sa2alte sa2al sa2alet sa2alna sa2alto sa2alo", "es2al tes2al tes2ale yes2al tes2al nes2al tes2alo yes2alo", "demander", "demande demandes demande demandons demandez demandent", "demandé"],
  ["laugh", "bed7ak bted7ak bted7ake byed7ak bted7ak mned7ak bted7ako byed7ako", "d7eket d7eket d7ekte de7ek de7ket d7ekna d7ekto de7ko", "ed7ak ted7ak ted7ake yed7ak ted7ak ned7ak ted7ako yed7ako", "rire", "ris ris rit rions riez rient", "ri"],
  ["dance", "bor2os btor2os btor2se byor2os btor2os mnor2os btor2so byor2so", "ra2aset ra2aset ra2aste ra2as ra2aset ra2asna ra2asto ra2aso", "or2os tor2os tor2se yor2os tor2os nor2os tor2so yor2so", "danser", "danse danses danse dansons dansez dansent", "dansé"],
  ["take", "bekhod btekhod btekhde byekhod btekhod mnekhod btekhdo byekhdo", "akhadet akhadet akhadte akhad akhadet akhadna akhadto akhado", "ekhod tekhod tekhde yekhod tekhod nekhod tekhdo yekhdo", "prendre", "prends prends prend prenons prenez prennent", "pris"],
  ["leave", "betrok btetrok btetrke byetrok btetrok mnetrok btetrko byetrko", "taraket taraket tarakte tarak taraket tarakna tarakto tarako", "etrok tetrok tetrke yetrok tetrok netrok tetrko yetrko", "quitter", "quitte quittes quitte quittons quittez quittent", "quitté"],
  ["plant", "bezra3 btezra3 btezra3e byezra3 btezra3 mnezra3 btezra3o byezra3o", "zara3et zara3et zara3te zara3 zara3et zara3na zara3to zara3o", "ezra3 tezra3 tezra3e yezra3 tezra3 nezra3 tezra3o yezra3o", "planter", "plante plantes plante plantons plantez plantent", "planté"],
  ["cross", "be2ta3 bte2ta3 bte2ta3e bye2ta3 bte2ta3 mne2ta3 bte2ta3o bye2ta3o", "2ata3et 2ata3et 2ata3te 2ata3 2ata3et 2ata3na 2ata3to 2ata3o", "e2ta3 te2ta3 te2ta3e ye2ta3 te2ta3 ne2ta3 te2ta3o ye2ta3o", "traverser", "traverse traverses traverse traversons traversez traversent", "traversé"]
];

const usage = {
  speak: ["e7ke e7ke e7ko", "fransewe", "français", "speak French"],
  eat: ["kol kle klo", "teffe7a", "une pomme", "eat an apple"],
  drink: ["eshrab eshrabe eshrabo", "mayy", "de l’eau", "drink water"],
  write: ["ektob ektbe ektbo", "rasele", "une lettre", "write a letter"],
  do: ["e3mol e3mle e3mlo", "el wajab", "mes devoirs", "do my homework"],
  see: ["shouf shoufe shoufo", "el ba7er", "la mer", "see the sea"],
  study: ["edros edrse edrso", "bel bet", "à la maison", "study at home"],
  understand: ["efham efhame efhamo", "el sou2al", "la question", "understand the question"],
  open: ["efta7 efta7e efta7o", "el beb", "la porte", "open the door"],
  go: ["rou7 rou7e rou7o", "3al sou2", "au marché", "go to the market"],
  say: ["2oul 2oule 2oulo", "mar7aba", "bonjour", "say hello"],
  know: ["e3ref e3rfe e3rfo", "el jawab", "la réponse", "know the answer"],
  hear: ["esma3 esma3e esma3o", "sot", "un bruit", "hear a noise"],
  sleep: ["nem neme nemo", "mni7", "bien", "sleep well"],
  become: ["siir siire siiro", "a2wa", "plus fort", "become stronger"],
  order: ["otlob otlbe otlbo", "2ahwe", "un café", "order a coffee"],
  play: ["el3ab el3abe el3abo", "tennis", "au tennis", "play tennis"],
  return: ["erja3 erja3e erja3o", "3al bet", "à la maison", "return home"],
  arrive: ["ousal ousale ousalo", "bakkir", "tôt", "arrive early"],
  cook: ["otbokh otbkhe otbkho", "bel bet", "à la maison", "cook at home"],
  pay: ["edfa3 edfa3e edfa3o", "el 7seb", "l’addition", "pay the bill"],
  run: ["erkod erkde erkdo", "kel yom", "tous les jours", "run every day"],
  ask: ["es2al es2ale es2alo", "3an el se3a", "l’heure", "ask the time"],
  laugh: ["ed7ak ed7ake ed7ako", "ktir", "beaucoup", "laugh a lot"],
  dance: ["or2os or2se or2so", "ma3 rfe2ate", "avec mes amis", "dance with my friends"],
  take: ["khod khde khdo", "el bus", "le bus", "take the bus"],
  leave: ["etrok etrke etrko", "el bet", "la maison", "leave the house"],
  plant: ["ezra3 ezra3e ezra3o", "shajra", "un arbre", "plant a tree"],
  cross: ["e2ta3 e2ta3e e2ta3o", "el tari2", "la rue", "cross the street"]
};

function table(headers, rows) {
  const cells = (row, tag) => row.map(v => '<' + tag + '>' + v + '</' + tag + '>').join('');
  return '<div class="scroll"><table><thead><tr>' + cells(headers, 'th') +
    '</tr></thead><tbody>' + rows.map(row => '<tr>' + cells(row, 'td') + '</tr>').join('') +
    '</tbody></table></div>';
}

const people = {
  ar: [
    ['I', 'ana', 0], ['You · masculine', 'enta', 1], ['You · feminine', 'ente', 2],
    ['He', 'howwe', 3], ['She', 'hiyye', 4], ['We', 'ne7na', 5],
    ['You · plural', 'ento', 6], ['They · plural', 'henne', 7]
  ],
  fr: [
    ['I', 'je', 0], ['You · informal', 'tu', 1], ['He', 'il', 2], ['She', 'elle', 2],
    ['They · singular, if preferred', 'iel', 2], ['We · conversational', 'on', 2],
    ['We', 'nous', 3], ['You · plural or formal', 'vous', 4],
    ['They · masculine or mixed', 'ils', 5], ['They · feminine', 'elles', 5]
  ]
};

const futureStems = {
  faire:'fer', voir:'verr', aller:'ir', savoir:'saur', devenir:'deviendr',
  revenir:'reviendr', courir:'courr', payer:'paier'
};
const beginsWithVowel = /^[aeiouéè]/i;
const wordAt = (forms, index) => forms.split(' ')[index];

function frenchPhrase(person, verb) {
  return person === 'je' && beginsWithVowel.test(verb) ? 'j’' + verb : person + ' ' + verb;
}

function agree(participle, subject) {
  const ending = {
    je:'(e)', tu:'(e)', il:'', elle:'e', iel:'(e)', on:'(e)s',
    nous:'(e)s', vous:'(e)(s)', ils:'s', elles:'es'
  };
  return participle + ending[subject];
}

function fullForms(index, person, code) {
  const [, subject, i] = person;
  const [, present, past, bare, infinitive, french, participle] = patterns[index];
  if (code === 'ar') {
    const habit = wordAt(present, i);
    const base = wordAt(bare, i);
    return [habit, wordAt(past, i), 'ra7 ' + base, '3am ' + base, 'ma ' + habit]
      .map(verb => subject + ' ' + verb);
  }
  const verb = wordAt(french, i);
  const usesEtre = ['aller','arriver','devenir','revenir'].includes(infinitive);
  const etre = wordAt('suis es est sommes êtes sont', i);
  const avoir = wordAt('ai as a avons avez ont', i);
  const aller = wordAt('vais vas va allons allez vont', i);
  const stem = futureStems[infinitive] || infinitive.replace(/re$/, 'r');
  const future = stem + wordAt('ai as a ons ez ont', i);
  const negative = (beginsWithVowel.test(verb) ? 'n’' : 'ne ') + verb + ' pas';
  const perfect = usesEtre ? etre + ' ' + agree(participle, subject) : avoir + ' ' + participle;
  const ongoing = etre + (beginsWithVowel.test(infinitive) ? ' en train d’' : ' en train de ') + infinitive;
  return [verb, perfect, aller + ' ' + infinitive, ongoing, negative, future]
    .map(form => frenchPhrase(subject, form));
}

function commands(index, code) {
  const [en, , , bare, infinitive, french] = patterns[index];
  if (code === 'ar') {
    return [1, 2, 6].map((i, j) => [
      people.ar[i][0], wordAt(usage[en][0], j), 'ma ' + wordAt(bare, i)
    ]);
  }
  return [1, 3, 4].map((i, j) => {
    let form = wordAt(french, i);
    if (infinitive === 'savoir') form = ['sache', 'sachons', 'sachez'][j];
    if (i === 1 && (infinitive.endsWith('er') || infinitive === 'ouvrir')) form = form.replace(/s$/, '');
    const negative = (beginsWithVowel.test(form) ? 'n’' : 'ne ') + form + ' pas';
    return [['You · informal', 'Let’s', 'You · formal or plural'][j], form, negative];
  });
}

const lessonNotes = {
  ar: [
    'Compare the starts of the words. B- often marks a habit. The t sound appears with you and she. The subject can drop when the form or context makes it clear.',
    'Look at the endings. We often ends in -na, plural you in -to and they in -o. A stem can change, so learn the past alongside the present.',
    'For the future put ra7 before the verb. Use the form without the habitual b-. The second word still changes with the person.',
    'For something happening right now use 3am and a verb. This chart uses the form without b-. You may also hear a b- form after 3am.',
    'To deny a habit, place ma just before the present verb. Keep the person marking. In the past use ma plus the past form.',
    'Address one person or a group directly. Listen for -e and -o. For a negative command use ma with the matching you form without the habitual b-.'
  ],
  fr: [
    'Notice which spellings sound alike. In regular -er verbs, -e, -es and -ent are usually silent. Nous and vous have more distinctive endings.',
    'The passé composé uses a conjugated helper plus a past participle. With être, the ending agrees with the subject. Parentheses mark optional endings. Type the spelling that fits your example.',
    'Conjugate aller and leave the next verb in the infinitive. This is a common way to talk about plans.',
    'The present can already mean right now. To emphasize an action in progress use être en train de plus the infinitive. De shortens to d’ before a vowel.',
    'Place ne and pas around the conjugated verb. Ne becomes n’ before a vowel. In conversation the ne often drops.',
    'Leave out the subject. Use the tu, nous or vous form. Most -er verbs drop the final s in the tu command. Add ne and pas to make it negative.',
    'The futur simple uses one word. Add -ai, -as, -a, -ons, -ez or -ont to the future stem. For many verbs the infinitive is the stem. Verbs in -re drop the final e.'
  ]
};

function conjugate() {
  const topics = ['Present', 'Past', lang === 'ar' ? 'Future' : 'Near future',
    'In progress', 'Negative', 'Commands'];
  if (lang === 'fr') topics.push('Simple future');
  main.innerHTML = `<small>${labels[lang]} · ${patterns.length} verbs</small><h1>Conjugation</h1>
    <p>Choose a verb. Read down to see what changes with each person, then pick a form to practice.</p>
    <div class="row"><select id="verb" aria-label="Verb" onchange="verbChart()">
      ${patterns.map(([en, , , , fr], i) => `<option value="${i}">to ${en} · ${lang === 'ar' ? verbs.find(v => v[0] === en)[1] : fr}</option>`).join('')}
    </select><button onclick="window.print()">Print chart</button></div>
    <div id="forms" class="row tools">${topics.map((topic,i) =>
      `<button onclick="verbChart(${i})" aria-pressed="false">${topic}</button>`).join('')}</div>
    <div id="chart"></div>
    <div class="row tools"><label for="focusPerson">Practice</label>
      <select id="focusPerson" onchange="verbChart()">
        <option value="all">Everyone in this chart</option>
        ${people[lang].map(([en, name], i) => `<option value="${i}">${en} · ${name} across tenses</option>`).join('')}
      </select>
    </div><div id="drill" class="page"></div>
    <section><h2>We and us in a sentence</h2>
    ${lang === 'ar'
      ? '<p><b>Ne7na mnshouf Sam.</b> We see Sam. The verb changes because we do the seeing.</p><p><b>Sam byshoufna.</b> Sam sees us. Attach -na to the verb for us. Compare <b>henne byshoufouna</b> (they see us).</p>'
      : '<p><b>Nous voyons Sam.</b> We see Sam. In conversation, try <b>On voit Sam.</b></p><p><b>Sam nous voit.</b> Sam sees us. The verb agrees with Sam. Put nous before the verb for us. Compare <b>Ils nous voient.</b> (They see us.)</p>'}
    <details><summary>Try it · They understand us.</summary>
    <p>${lang === 'ar' ? 'Henne byefhamouna.' : 'Ils nous comprennent. / Elles nous comprennent.'}</p></details></section>`;
  verbChart(0);
}

function verbChart(topic = Number($('#forms').dataset.topic)) {
  const focus = $('#focusPerson');
  if (Number($('#forms').dataset.topic) !== topic) focus.value = 'all';

  focus.closest('div').style.display = topic === 5 ? 'none' : '';
  const index = Number($('#verb').value);
  const [en, , , , infinitive] = patterns[index];
  const [, lb, fr, meaning] = usage[en];
  const ar = lang === 'ar';
  const imperative = topic === 5;
  const buttons = [...document.querySelectorAll('#forms button')];
  $('#forms').dataset.topic = topic;
  buttons.forEach((button, i) => {
    button.classList.toggle('selected', topic === i);
    button.setAttribute('aria-pressed', String(topic === i));
  });
  const title = buttons[topic].textContent;
  const headers = imperative ? ['Address', 'Do', 'Don’t'] : ['Person', title];
  const rows = imperative ? commands(index, lang) : people[lang].map(person => {
    const forms = fullForms(index, person, lang);
    return [person[0], forms[topic === 6 ? 5 : topic]];
  });
  const first = fullForms(index, people[lang][0], lang);
  const present = first[0];
  let note = lessonNotes[lang][topic];
  if (topic === 3 && ['know','hear','see','understand'].includes(en)) {
    note += ' This verb often describes a state. Prefer the simple present for its usual meaning. The ongoing pattern is shown for comparison.';
  }
  if (topic === 1 && !ar) {
    note += ['aller','arriver','devenir','revenir'].includes(infinitive)
      ? ' This verb uses être. For example, nous takes -s or -es.'
      : ' This verb uses avoir.';
  }
  if (topic === 6 && futureStems[infinitive]) note += ' The stem here is ' + futureStems[infinitive] + '-.';
  if (imperative && en === 'know') note += ' This command is uncommon. Think of the expression “Know that…”';
  const pastWords = {
    speak:'spoke', eat:'ate', drink:'drank', write:'wrote', do:'did', see:'saw', study:'studied',
    open:'opened', go:'went', say:'said', know:'knew', hear:'heard', sleep:'slept', become:'became',
    order:'ordered', play:'played', understand:'understood', return:'returned', arrive:'arrived',
    cook:'cooked', pay:'paid', run:'ran', ask:'asked', laugh:'laughed', dance:'danced', take:'took',
    leave:'left', plant:'planted', cross:'crossed'
  };
  const part = en === 'run' ? 'running' : en === 'see' ? 'seeing' : en.replace(/e$/, '') + 'ing';
  const ongoing = topic === 3 && ['know','understand','see','hear'].includes(en);
  const selected = ongoing ? 0 : topic;
  const complement = ar ? lb : fr;
  const examples = [present, first[1], first[2], first[3], first[4], rows[0][1], first[5]];
  const english = ['I ' + meaning, 'I ' + meaning.replace(en,pastWords[en]),
    'I’m going to ' + meaning, 'I’m ' + meaning.replace(en,part),
    'I don’t ' + meaning, meaning.replace('my ', 'your '), 'I will ' + meaning];
  let ending = complement;
  if (!ar && selected === 4) ending = fr.replace(/^une? /, 'de ').replace(/^de l’eau/, 'd’eau');
  if (selected === 5) ending = ending.replace('mes ', 'tes ').replace('rfe2ate', 'rfe2atak');
  const example = examples[selected] + ' ' + ending;
  const translation = english[selected];
  $('#chart').innerHTML = `<h2>To ${en} · ${title}</h2><p>${note}</p>
    ${table(headers, rows)}
    <p><small>Everyday example · ${ongoing ? 'Present' : title}</small><br><b>${example[0].toUpperCase() + example.slice(1)}.</b> ${translation[0].toUpperCase() + translation.slice(1)}.</p>
    <p>${ar ? 'Spoken Lebanese varies by region. This chart uses one common chat spelling.' :
      'On often means we in conversation and takes the same verb form as il. Iel is used by some people for singular they. Ask which agreement they prefer.'}</p>`;
  if (!imperative && focus.value !== 'all') {
    const person = people[lang][Number(focus.value)];
    const forms = fullForms(index, person, lang);
    const mixed = forms.map((form, i) => [buttons[i === 5 ? 6 : i].textContent, form]);
    $('#chart').insertAdjacentHTML('beforeend', '<h3>' + person[0] + ' · ' + en + '</h3>' +
      table(['Form', 'Example'], mixed));
    quiz(mixed.map(([tense, answer]) => [person[0] + ' · ' + tense + ' · ' + en, answer]),
      'Write the whole form, including the subject.');
    return;
  }
  quiz(rows.flatMap(([person, ...forms]) => forms.map((form, j) =>
    [person + ' · ' + (imperative ? headers[j+1] + ' · ' : title + ' · ') + en, form])),
    imperative ? 'Write the whole command without a subject.' : 'Type the full form, including the subject.');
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
      const answer = clean($('#drill input').value);
      const variants = ['','e','s','es'].map(ending => target.replace(/\(e\)\(s\)/, ending));
      const accepted = variants.flatMap(text => [text.replace('(e)', ''), text.replace('(e)', 'e')]);
      if (accepted.some(text => clean(text) === answer)) reveal('Correct! ');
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
