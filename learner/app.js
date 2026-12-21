import { LANGS, VOCAB } from "./data/content.js";
import { READING } from "./data/reading.js";

const $=id=>document.getElementById(id), storeKey="polygo_progress_v2";
const state={lang:"en",level:"A1",goal:10,view:"learn",xp:0,streak:0,hearts:5,done:{},saved:[],mistakes:[],challenge:{},writing:[],user:null,lesson:null,step:0,selected:null,review:"mistakes"};
let local={};
try { local=JSON.parse(localStorage.getItem(storeKey)||"{}"); } catch(e) { local={}; }
if(local && typeof local === "object") Object.assign(state,local);
if(!LANGS[state.lang]) state.lang="en";
if(!Array.isArray(state.saved)) state.saved=[];
if(!Array.isArray(state.mistakes)) state.mistakes=[];
if(!Array.isArray(state.writing)) state.writing=[];
if(!state.done || typeof state.done!=="object") state.done={};
if(!state.challenge || typeof state.challenge!=="object") state.challenge={};
state.goal=Number(state.goal)||10; state.xp=Number(state.xp)||0; state.streak=Number(state.streak)||0; state.hearts=5;
function persist(){const data={lang:state.lang,level:state.level,goal:state.goal,xp:state.xp,streak:state.streak,done:state.done,saved:state.saved,mistakes:state.mistakes,challenge:state.challenge,writing:state.writing};try{localStorage.setItem(storeKey,JSON.stringify(data));}catch(e){toast("Saqlash uchun brauzer xotirasi ruxsatini tekshiring.")}}
state.user=null;
$("side-name").textContent="Mehmon"; $("top-name").textContent="Mehmon"; $("profile-name").textContent="POLYGO o‘quvchisi"; $("profile-email").textContent="Qurilmada saqlanadi"; $("sync-status").textContent="Natijalar ushbu qurilmada saqlanadi.";
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200)}
function safe(t){return String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function lang(){return LANGS[state.lang]}
function vocab(){return VOCAB[state.lang]||[]}
function lessons(){return lang().lessons}
function renderAll(){ $("language").value=state.lang;$("level").value=state.level;$("daily-goal").value=String(state.goal);$("course-title").textContent=lang().name+" · "+state.level;$("streak").textContent=state.streak;$("xp").textContent=state.xp;$("hearts").textContent=state.hearts;$("avatar").textContent=(state.user?.displayName||"P")[0].toUpperCase();$("top-avatar").textContent=$("avatar").textContent;$("profile-avatar").textContent=$("avatar").textContent;$("profile-xp").textContent=state.xp;$("goal-label").textContent=`${state.xp%state.goal} / ${state.goal} XP`;const safeGoal=Math.max(1,Number(state.goal)||10);const pct=Math.min(100,Math.round((state.xp%safeGoal)/safeGoal*100));$("goal-percent").textContent=pct+"%";renderPath();renderWords();renderGrammar();renderChallenge();renderReading();renderListening();renderReview();renderWritingHistory()}
function renderPath(){let html="",done=Object.keys(state.done).filter(k=>k.startsWith(state.lang+"_"+state.level+"_")).length;$("path-progress").textContent=`${done} / ${lessons().length} dars`;lessons().forEach((l,i)=>{if(i===0||i===5)html+=`<div class="unit-label"><b>${i===0?"1-BO‘LIM · ASOSLAR":"2-BO‘LIM · MUSTAHKAMLASH"}</b><small>${i===0?"Boshlang‘ich qadamlar":"Keyingi bosqich"}</small></div>`;let key=state.lang+"_"+state.level+"_"+i,complete=!!state.done[key],locked=i>0&&!state.done[state.lang+"_"+state.level+"_"+(i-1)];html+=`<div class="lesson-node"><button class="node-button" data-lesson="${i}" ${locked?"disabled":""}>${complete?"✓":i%3===0?"★":i%3===1?"✦":"●"}</button><div class="node-info"><b>${safe(l[0])}</b><small>${safe(l[1])}</small></div><span class="node-status">${complete?"Bajarildi":locked?"🔒":"BOSHLASH"}</span></div>`});$("lesson-path").innerHTML=html;document.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>startLesson(Number(b.dataset.lesson)))}
function renderWords(){let term=($("word-search").value||"").toLowerCase(),cat=$("word-category").value;let list=vocab().filter(w=>(!term||w.join(" ").toLowerCase().includes(term))&&(!cat||w[3]===cat));let cats=[...new Set(vocab().map(w=>w[3]))];
 const note=$("vocab-source-note"); if(note) note.textContent=state.lang==="ru"?"Eslatma: yuborilgan TXT faylida ruscha xorijiy so‘zlar bo‘sh qolgan. Shu sababli manbadan tiklab bo‘lgan 12 ta ruscha so‘z ko‘rsatilmoqda.":state.lang==="ja"?"Yaponcha so‘zlar yuborilgan TXT manbasidagi lotincha o‘qilishi (romaji) bilan berilgan; kana/kanji matni manbada mavjud emas.":"Lug‘at yuborgan TXT manbangizdan ilova ichiga kiritilgan. Ayrim tarjimalar kontekstga qarab farq qilishi mumkin.";$("word-category").innerHTML='<option value="">Barcha mavzular</option>'+cats.map(c=>`<option ${cat===c?"selected":""}>${safe(c)}</option>`).join("");$("word-count").textContent=list.length+" ta so‘z";$("saved-count").textContent=state.saved.filter(x=>x.startsWith(state.lang+":")).length+" ta saqlangan";$("vocab-grid").innerHTML=list.map((w,i)=>{let id=state.lang+":"+w[0],saved=state.saved.includes(id);return `<article class="vocab-card"><span class="tag">${safe(w[2])} · ${safe(w[3])}</span><div class="word">${safe(w[0])}</div><div class="translation">${safe(w[1])}</div><p>${safe(w[4])}<br><i>${safe(w[5])}</i></p><div class="vocab-actions"><button class="tiny-btn" data-speak="${i}">🔊 Tinglash</button><button class="tiny-btn" data-save="${i}">${saved?"★ Saqlangan":"☆ Saqlash"}</button></div></article>`}).join("")||'<div class="info-card">So‘z topilmadi.</div>';document.querySelectorAll("[data-save]").forEach(b=>b.onclick=()=>{let w=list[Number(b.dataset.save)],id=state.lang+":"+w[0];state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id];persist();renderWords();renderReview()});document.querySelectorAll("[data-speak]").forEach(b=>b.onclick=()=>speak(list[Number(b.dataset.speak)][0]))}
function renderGrammar(){let topics=grammarTopics[state.lang];$("grammar-cards").innerHTML=topics.map((t,i)=>`<article class="info-card"><div class="card-icon">${["🧱","🔤","❓","🗣️","🧠","📝"][i%6]}</div><span class="tag">${t.level}</span><h3>${safe(t.title)}</h3><p>${safe(t.desc)}</p><button class="green-btn" data-grammar="${i}">O‘rganish</button></article>`).join("");document.querySelectorAll("[data-grammar]").forEach(b=>b.onclick=()=>openGrammar(Number(b.dataset.grammar)))}
const grammarTopics={
en:[{level:"A1",title:"To be: am / is / are",desc:"Ingliz tilida kim yoki nima ekanini aytish.",rule:"I am · He/She/It is · You/We/They are. Inkor: am not / isn't / aren't. Savol: Am/Is/Are + ega?",ex:"I am a student. She is happy. Are you ready?",q:[["I ___ from Uzbekistan.","am","is","are",0],["They ___ at school.","am","is","are",2],["___ he your brother?","Am","Is","Are",1]]},{level:"A1",title:"Present Simple",desc:"Odatlar, faktlar va muntazam ishlar.",rule:"I/you/we/they + V1. He/she/it + V-s. Inkor: do not / does not + V1. Savol: Do/Does + ega + V1?",ex:"I study every day. She works in a bank.",q:[["She ___ English every day.","study","studies","studying",1],["We ___ coffee.","doesn't drink","don't drink","not drink",1],["___ they play football?","Do","Does","Are",0]]},{level:"A1",title:"Subject pronouns",desc:"Gapda ish-harakatni bajaruvchini bildiradi.",rule:"I — men, you — sen/siz, he — u (erkak), she — u (ayol), it — u (narsa/hayvon), we — biz, they — ular.",ex:"She is my sister. They are students.",q:[["Ali is my friend. ___ is kind.","He","She","It",0],["My parents are here. ___ are happy.","We","They","It",1],["The cat is small. ___ is cute.","He","It","They",1]]}],
ru:[{level:"A1",title:"Личные местоимения",desc:"Kishilik olmoshlari.",rule:"я — men, ты — sen, он — u (erkak), она — u (ayol), оно — u (o‘rta jins), мы — biz, вы — siz, они — ular.",ex:"Я студент. Она дома.",q:[["«Men» rus tilida?","ты","я","мы",1],["«U (ayol)»?","она","он","оно",0],["«Biz»?","они","мы","вы",1]]},{level:"A1",title:"Род существительных",desc:"Otlarning grammatik jinsi.",rule:"Ko‘pincha undosh bilan tugagan otlar мужской род, -а/-я bilan tugaganlar женский род, -о/-е bilan tugaganlar средний род.",ex:"стол — он, книга — она, окно — оно.",q:[["Книга — это…","он","она","оно",1],["Окно — это…","он","она","оно",2],["Стол — это…","он","она","они",0]]}],
es:[{level:"A1",title:"Verbo ser",desc:"Shaxs, kasb va doimiy xususiyatlarni ifodalaydi.",rule:"yo soy, tú eres, él/ella es, nosotros somos, vosotros sois, ellos son.",ex:"Soy estudiante. Ella es médica.",q:[["Yo ___ estudiante.","soy","eres","es",0],["Ella ___ profesora.","soy","es","somos",1],["Nosotros ___ amigos.","son","somos","eres",1]]},{level:"A1",title:"Artículos",desc:"Ot oldidan keladigan artikllar.",rule:"el/la — birlik, los/las — ko‘plik. Jins va songa moslashadi.",ex:"el libro, la casa, los libros, las casas.",q:[["___ casa","el","la","los",1],["___ libros","la","las","los",2],["___ estudiante (erkak)","el","la","las",0]]}],
de:[{level:"A1",title:"Verb sein",desc:"Kim yoki nima ekanini bildirish.",rule:"ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind.",ex:"Ich bin Student. Wir sind hier.",q:[["Ich ___ müde.","bin","bist","ist",0],["Du ___ nett.","bin","bist","sind",1],["Wir ___ hier.","ist","seid","sind",2]]},{level:"A1",title:"Artikel der / die / das",desc:"Nemis tilida otlarning grammatik jinsi.",rule:"Otlar artikl bilan yodlanadi: der (maskulin), die (feminin), das (neytral).",ex:"der Mann, die Frau, das Kind.",q:[["___ Frau","der","die","das",1],["___ Kind","der","die","das",2],["___ Mann","der","die","das",0]]}],
fr:[{level:"A1",title:"Verbe être",desc:"Shaxs va holatni ifodalash.",rule:"je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont.",ex:"Je suis étudiant. Vous êtes prêt.",q:[["Je ___ ici.","suis","es","est",0],["Tu ___ gentil.","suis","es","sommes",1],["Nous ___ prêts.","est","êtes","sommes",2]]},{level:"A1",title:"Articles définis",desc:"Fransuz tilidagi aniq artikllar.",rule:"le — erkak birlik, la — ayol birlik, l’ — unli oldidan, les — ko‘plik.",ex:"le livre, la maison, l’école, les amis.",q:[["___ maison","le","la","les",1],["___ école","l’","les","la",0],["___ amis","le","la","les",2]]}],
ja:[{level:"A1",title:"です — tasdiq gap",desc:"Muloyim uslubdagi oddiy gap.",rule:"Ot + です. Inkor: ではありません. O‘tgan zamon: でした.",ex:"わたしは学生です。 Men o‘quvchiman.",q:[["わたしは学生___。","です","ます","を",0],["「です」 nimani bildiradi?","tasdiq bog‘lama","ko‘plik","o‘tgan zamon",0],["Inkor shakli qaysi?","でした","ではありません","です",1]]},{level:"A1",title:"Particles は and の",desc:"Mavzu va egalikni ko‘rsatadi.",rule:"は gap mavzusini belgilaydi (yozilishi ha, o‘qilishi wa). の egalik yoki bog‘liqlikni bildiradi.",ex:"わたしの本 — mening kitobim.",q:[["わたし___学生です。","の","は","を",1],["わたし___本","は","を","の",2],["は qaysi ma’noda ishlatiladi?","mavzu","to‘ldiruvchi","o‘tgan zamon",0]]}]
};
// Expanded grammar curriculum: complete English tense system and additional core structures.
const tenseTopics=[
['Present Continuous','Hozir ayni paytda davom etayotgan ish-harakat.','am/is/are + V-ing','I am studying now. / She is reading.'],
['Present Perfect','O‘tmishda sodir bo‘lgan, hozirga aloqasi bor ish yoki tajriba.','have/has + V3','I have finished my homework. / He has visited London.'],
['Present Perfect Continuous','O‘tmishda boshlangan va hozirgacha davom etayotgan jarayon.','have/has been + V-ing','I have been learning English for two years.'],
['Past Simple','O‘tmishda tugagan ish-harakat.','V2 yoki did + V1','We watched a film yesterday. / Did you call me?'],
['Past Continuous','O‘tmishdagi muayyan vaqtda davom etayotgan ish.','was/were + V-ing','I was sleeping at 10 pm.'],
['Past Perfect','O‘tmishdagi boshqa hodisadan oldin tugagan ish.','had + V3','She had left before I arrived.'],
['Past Perfect Continuous','O‘tmishdagi bir nuqtaga qadar davom etgan jarayon.','had been + V-ing','They had been waiting for an hour.'],
['Future Simple','Kelajakdagi qaror, taxmin yoki va’da.','will + V1','I will help you tomorrow.'],
['Future Continuous','Kelajakdagi ma’lum vaqtda davom etayotgan ish.','will be + V-ing','This time tomorrow, I will be flying.'],
['Future Perfect','Kelajakdagi belgilangan vaqtgacha tugaydigan ish.','will have + V3','By Friday, we will have finished.'],
['Future Perfect Continuous','Kelajakdagi vaqtgacha qancha muddat davom etishini bildiradi.','will have been + V-ing','By June, I will have been working here for a year.'],
['Be going to','Oldindan rejalashtirilgan ish yoki dalilga asoslangan taxmin.','am/is/are going to + V1','We are going to travel. / Look at the clouds! It is going to rain.'],
['Modal verbs','Qobiliyat, ruxsat, majburiyat va maslahat.','can, could, may, must, should + V1','You should practise. / I can swim.'],
['Passive voice','Ishni kim bajarganidan ko‘ra, ishning o‘ziga urg‘u beradi.','be + V3','The book was written in 1990.'],
['Conditionals','Shart va natija munosabatlari.','Zero: if + present; First: if + present, will + V1; Second: if + past, would + V1; Third: if + past perfect, would have + V3.','If it rains, we will stay home. / If I had time, I would travel.'],
['Reported speech','Boshqa odamning gapini bilvosita yetkazish.','say/tell + (that) + reported clause','She said that she was tired.'],
['Relative clauses','Ot haqida qo‘shimcha ma’lumot berish.','who, which, that, whose, where','The person who called is my teacher.'],
['Articles','A/an/the artikllarini ishlatish.','a + undosh tovushi; an + unli tovushi; the + aniq narsa','I saw a dog. The dog was friendly.']
];for(const [title,desc,rule,ex] of tenseTopics)grammarTopics.en.push({level:'A2–B2',title,desc,rule,ex,q:[[`${title}: mos tuzilmani tanlang.`,rule,'V-ing only','did + V3',0],[`Misolni toping: ${title}`,ex,'She go yesterday.','I am go now.',0],[`Qoidaga mos javobni tanlang.`,rule,'no auxiliary','V3 only',0]]});
// Give every language a broader topic map rather than a single isolated explanation.
const grammarExtras={ru:[['Падежи','Otlarning gapdagi vazifasiga qarab shakli o‘zgaradi.','И.п., Р.п., Д.п., В.п., Т.п., П.п.','Я читаю книгу. У меня нет книги.'],['Времена глагола','Rus tilida fe’l zamonlari va aspekti.','Настоящее, прошедшее, будущее; совершенный/несовершенный вид.','Я читаю. Я читал. Я буду читать.'],['Виды глагола','Harakatning davomiyligi yoki yakunlanganligini ko‘rsatadi.','Несовершенный вид / совершенный вид.','читать — прочитать.'],['Прилагательные','Sifatlar jins, son va kelishikka moslashadi.','новый дом, новая книга, новое окно.','У меня новая книга.']],es:[['Presente continuo','Ayni paytda davom etayotgan harakat.','estar + gerundio','Estoy estudiando.'],['Pretérito indefinido','O‘tmishda tugagan harakat.','fe’lning o‘tgan zamon shakli','Ayer estudié español.'],['Pretérito imperfecto','O‘tmishdagi odat yoki davomiy holat.','-aba / -ía shakllari','Cuando era niño, jugaba mucho.'],['Futuro simple','Kelajakdagi harakat yoki taxmin.','infinitivo + -é, -ás, -á...','Mañana viajaré.'],['Ser y estar','Doimiy xususiyat va holatni farqlash.','ser — xususiyat; estar — holat/joylashuv.','Soy estudiante. Estoy cansado.']],de:[['Präsens','Hozirgi zamon va odatlar.','fe’l negizi + shaxs qo‘shimchasi','Ich lerne Deutsch.'],['Perfekt','Og‘zaki nutqda ko‘p ishlatiladigan o‘tgan zamon.','haben/sein + Partizip II','Ich habe gelernt.'],['Präteritum','Yozma nutq va ayrim fe’llarning o‘tgan zamoni.','fe’lning Präteritum shakli','Ich war gestern zu Hause.'],['Futur I','Kelajak va taxmin.','werden + Infinitiv','Ich werde morgen lernen.'],['Akkusativ und Dativ','Tushum va jo‘nalish kelishiklari.','wen/was? Akkusativ; wem? Dativ','Ich sehe den Mann. Ich helfe dem Mann.']],fr:[['Présent','Hozirgi zamon va odatlar.','fe’l guruhiga mos tuslanish','Je parle français.'],['Passé composé','Tugallangan o‘tgan harakat.','avoir/être + participe passé','J’ai fini mes devoirs.'],['Imparfait','O‘tmishdagi odat yoki davomiy holat.','nous shakli negizi + ais/ait...','Quand j’étais petit, je jouais.'],['Futur simple','Kelajakdagi harakat.','infinitif + ai/as/a...','Je voyagerai demain.'],['Conditionnel','Istak, muloyim iltimos va shart.','futur negizi + imparfait qo‘shimchalari','Je voudrais un café.']],ja:[['ます形','Muloyim hozirgi va kelasi zamon.','fe’l negizi + ます','毎日勉強します。'],['て形','Ketma-ket harakat va iltimos shakllari.','fe’lning て shakli','本を読んで、寝ます。'],['ない形','Inkor shakli.','fe’lning ない shakli','今日は行かない。'],['た形','O‘tgan zamon shakli.','fe’lning た shakli','昨日勉強した。'],['助詞 は・が・を・に・で','Gap bo‘laklari va joy/yo‘nalish munosabatlari.','は mavzu; が ega; を obyekt; に/で joy-vaqt vositalari.','学校で日本語を勉強します。']]};for(const [l,arr] of Object.entries(grammarExtras))for(const [title,desc,rule,ex] of arr)grammarTopics[l].push({level:'A1–B1',title,desc,rule,ex,q:[[`${title}: qoidani tanlang.`,rule,'faqat fe’l negizi','artikl + ot',0],[`Misol: ${title}`,ex,'Bu shakl noto‘g‘ri.','Boshqa qoida.',0],[`Mavzu bo‘yicha to‘g‘ri tavsifni tanlang.`,desc,'Bu mavzu so‘z tartibi emas.','Bu faqat lug‘at.',0]]});
function openGrammar(i){let t=grammarTopics[state.lang][i];if(!t)return;let html=`<div class="info-card"><span class="tag">${t.level}</span><h2>${safe(t.title)}</h2><p>${safe(t.desc)}</p><h3>Qoida</h3><p>${safe(t.rule)}</p><h3>Misollar</h3><p>${safe(t.ex)}</p><h3>Mini-test</h3>${t.q.map((q,j)=>`<div class="quiz-item"><b>${j+1}. ${safe(q[0])}</b><div class="answer-list">${q.slice(1,4).map((a,k)=>`<button class="answer-option" data-gq="${j}_${k}">${safe(a)}</button>`).join("")}</div></div>`).join("")}<button class="green-btn" id="grammar-finish">Natijani tekshirish</button><p id="grammar-result"></p></div>`;showModal("lesson-modal");$("lesson-stage").innerHTML=html;$("lesson-unit").textContent="GRAMMATIKA";$("lesson-step").textContent="MINI-TEST";$("lesson-footer")?.classList?.add("hidden");document.querySelector(".lesson-footer").classList.add("hidden");let answers={};document.querySelectorAll("[data-gq]").forEach(b=>b.onclick=()=>{let [q,a]=b.dataset.gq.split("_");answers[q]=Number(a);b.parentElement.querySelectorAll("button").forEach(x=>x.classList.remove("selected"));b.classList.add("selected")});$("grammar-finish").onclick=()=>{let score=t.q.filter((q,j)=>answers[j]===q[4]).length;$("grammar-result").textContent=`Natija: ${score}/${t.q.length}. ${score===t.q.length?"Ajoyib!":"Qoidani yana bir marta ko‘rib chiqing."}`;state.xp+=score*2;persist();renderAll()}}
function renderChallenge(){let plan=planTopics[state.lang],done=Object.keys(state.challenge).filter(k=>k.startsWith(state.lang+"_")&&state.challenge[k]).length;$("challenge-count").textContent=done+" / 30 kun";$("challenge-bar").style.width=(done/30*100)+"%";$("challenge-list").innerHTML=plan.map((t,i)=>{let key=state.lang+"_"+(i+1),complete=!!state.challenge[key];return `<div class="day-card"><div class="day-number">${complete?"✓":i+1}</div><div><b>${safe(t)}</b><small>${complete?"Bajarildi":"Kun "+(i+1)}</small></div><button data-day="${i}">${complete?"Ko‘rish":"Boshlash"}</button></div>`}).join("");document.querySelectorAll("[data-day]").forEach(b=>b.onclick=()=>{let i=Number(b.dataset.day);state.challenge[state.lang+"_"+(i+1)]=true;state.xp+=5;persist();renderChallenge();toast("Kunlik mavzu belgilandi · +5 XP")})}
const planTopics={
en:["Sentence structure & To be","Present Simple","Present Continuous","Present Simple vs Continuous","Past Simple","Past Continuous","Past Simple vs Continuous","Future Simple","Be going to","Future forms","Present Perfect","Present Perfect vs Past Simple","Present Perfect Continuous","Past Perfect","Past Perfect Continuous","Future Continuous","Future Perfect","Future Perfect Continuous","Modal verbs","Articles","Prepositions","Comparatives & Superlatives","Passive Voice","Reported Speech","Conditionals","Relative Clauses","Gerunds & Infinitives","Phrasal Verbs","Mixed Revision","Final Review"],
ru:["Алфавит и произношение","Личные местоимения","Род существительных","Единственное и множественное число","Именительный падеж","Винительный падеж","Родительный падеж","Дательный падеж","Творительный падеж","Предложный падеж","Настоящее время","Прошедшее время","Будущее время","Виды глагола","Спряжение глаголов","Глаголы движения","Прилагательные","Наречия","Предлоги","Местоимения","Вопросы и отрицание","Порядок слов","Повелительное наклонение","Возвратные глаголы","Сложные предложения","Причастия","Деепричастия","Союзы","Повторение","Итоговый тест"],
es:["Pronombres y ser","Estar","Artículos","Género y número","Presente regular","Presente irregular","Ser vs estar","Verbos reflexivos","Pretérito perfecto","Pretérito indefinido","Imperfecto","Futuro","Pronombres de objeto","Preposiciones","Adjetivos","Comparativos","Imperativo","Por y para","Condicional","Subjuntivo básico","Pretérito pluscuamperfecto","Voz pasiva","Oraciones relativas","Conectores","Perífrasis verbales","Estilo indirecto","Oraciones condicionales","Pronombres relativos","Repaso mixto","Examen final"],
de:["Personalpronomen & sein","Haben","Artikel","Nominativ","Akkusativ","Dativ","Pluralformen","Präsens","Trennbare Verben","Modalverben","Perfekt","Präteritum","Futur","Adjektivdeklination","Possessivartikel","Präpositionen","Satzbau","Fragen","Negation","Komparativ","Superlativ","Reflexive Verben","Wechselpräpositionen","Passiv","Konjunktiv II","Relativsätze","Infinitiv mit zu","Nebensätze","Wiederholung","Abschlusstest"],
fr:["Pronoms et être","Avoir","Articles","Genre et nombre","Présent régulier","Présent irrégulier","Négation","Questions","Adjectifs","Futur proche","Passé composé","Imparfait","Futur simple","Pronoms COD/COI","Prépositions","Comparatifs","Impératif","Verbes pronominaux","Articles partitifs","Pronoms relatifs","Conditionnel","Subjonctif","Plus-que-parfait","Voix passive","Discours indirect","Gérondif","Pronoms y/en","Connecteurs","Révision","Examen final"],
ja:["Hiragana","Katakana","です sentences","Particles は and の","Particles を and に","これ・それ・あれ","い-adjectives","な-adjectives","ます form","Negative verb forms","Past tense","て-form","ください","あります・います","Counters","に and で","から and まで","ている","Potential form","たい form","ないでください","てもいいです","てはいけません","Plain form","と思います","から clauses","Conditional と","Conditional たら","Polite vs plain review","Final review"]}
function renderReading(){
 const texts=readingData[state.lang]||[];
 $("reading-cards").innerHTML=texts.map((t,i)=>`<article class="info-card reading-card"><span class="tag">${safe(t.level||"A1")} · MATN ${i+1}</span><h3>${safe(t.title)}</h3><p>${safe(t.body.slice(0,145))}${t.body.length>145?"…":""}</p><small class="reading-meta">${safe(t.topic)} · ${t.questions.length} ta savol</small><button class="green-btn" data-read="${i}">Matnni o‘qish</button></article>`).join("");
 document.querySelectorAll("[data-read]").forEach(b=>b.onclick=()=>openReading(Number(b.dataset.read)));
}
function openReading(i){
 const t=(readingData[state.lang]||[])[i];
 if(!t)return;
 showModal("lesson-modal");
 document.querySelector(".lesson-footer").classList.add("hidden");
 $("lesson-unit").textContent="READING · "+(t.level||"A1");
 $("lesson-step").textContent="MATN "+(i+1);
 $("lesson-progress").style.width="100%";
 let html='';
 html+='<span class="tag">'+safe(t.topic)+'</span>';
 html+='<h2 class="exercise-title">'+safe(t.title)+'</h2>';
 html+='<div class="reading-body">'+safe(t.body)+'</div>';
 html+='<details class="reading-translation"><summary>O‘zbekcha tarjimani ko‘rish</summary><p>'+safe(t.uz)+'</p></details>';
 if(Array.isArray(t.questions)&&t.questions.length){
  html+='<h3>Matnni tushunish testi</h3>';
  t.questions.forEach(function(q,j){
   html+='<div class="quiz-item"><b>'+(j+1)+'. '+safe(q[0])+'</b><div class="answer-list">';
   q.slice(1,4).forEach(function(a,k){
    html+='<button class="answer-option" data-rq="'+j+'_'+k+'">'+safe(a)+'</button>';
   });
   html+='</div></div>';
  });
  html+='<button class="green-btn" id="reading-submit">Javoblarni tekshirish</button><p id="reading-result" class="feedback"></p>';
 } else {
  html+='<p class="reading-meta">Ushbu matn manbada tarjima bilan berilgan; savollar manbada keltirilmagan.</p>';
 }
 $("lesson-stage").innerHTML=html;
 if(!Array.isArray(t.questions)||!t.questions.length)return;
 const answers={};
 document.querySelectorAll("[data-rq]").forEach(function(b){
  b.onclick=function(){
   const parts=b.dataset.rq.split("_");
   const q=parts[0],a=parts[1];
   answers[q]=Number(a);
   b.parentElement.querySelectorAll("button").forEach(function(x){x.classList.remove("selected");});
   b.classList.add("selected");
  };
 });
 $("reading-submit").onclick=function(){
  if(Object.keys(answers).length<t.questions.length){toast("Barcha savollarga javob bering.");return;}
  const score=t.questions.filter(function(q,j){return answers[j]===q[4];}).length;
  $("reading-result").textContent="Natija: "+score+"/"+t.questions.length+". "+(score===t.questions.length?"Ajoyib!":"Matnni yana bir marta o‘qib ko‘ring.");
  $("reading-result").className="feedback "+(score===t.questions.length?"good":"bad");
  if(!t.completed){t.completed=true;state.xp+=3;persist();$("xp").textContent=state.xp;toast("O‘qish mashqi bajarildi · +3 XP");}
 };
}
const readingData=Object.fromEntries(Object.entries(READING).map(([k,v])=>[k,[...v]]));

function renderListening(){let list=vocab().slice(0,6);$("listening-cards").innerHTML=list.map((w,i)=>`<article class="info-card"><div class="card-icon">🎧</div><h3>${safe(w[0])}</h3><p>${safe(w[1])}</p><button class="green-btn" data-listen="${i}">▶ Tinglash</button></article>`).join("");document.querySelectorAll("[data-listen]").forEach(b=>b.onclick=()=>speak(list[Number(b.dataset.listen)][0]))}
function speak(text){if(!("speechSynthesis" in window)){toast("Bu brauzer nutq sintezini qo‘llamaydi.");return}let u=new SpeechSynthesisUtterance(text);u.lang={en:"en-US",ru:"ru-RU",es:"es-ES",de:"de-DE",fr:"fr-FR",ja:"ja-JP"}[state.lang];speechSynthesis.cancel();speechSynthesis.speak(u)}
function renderWritingHistory(){$("writing-history").innerHTML=state.writing.slice().reverse().map(x=>`<div class="info-card"><b>${safe(x.topic)}</b><p>${safe(x.text)}</p><small>${safe(x.date)}</small></div>`).join("")}
$("writing-input").addEventListener("input",()=>$("writing-count").textContent=$("writing-input").value.length+" ta belgi");
$("save-writing").onclick=()=>{let text=$("writing-input").value.trim();if(!text)return toast("Avval matn yozing.");state.writing.push({topic:$("writing-prompt").value,text,date:new Date().toLocaleDateString("uz-UZ")});persist();$("writing-input").value="";$("writing-count").textContent="0 ta belgi";renderWritingHistory();toast("Yozish mashqi saqlandi.")};
function renderReview(){let root=$("review-content");if(state.review==="saved"){let words=state.saved.filter(x=>x.startsWith(state.lang+":")).map(id=>vocab().find(w=>state.lang+":"+w[0]===id)).filter(Boolean);root.innerHTML=words.map(w=>`<article class="info-card"><h3>${safe(w[0])}</h3><p>${safe(w[1])}</p></article>`).join("")||'<div class="info-card">Hozircha saqlangan so‘z yo‘q.</div>'}else{root.innerHTML=state.mistakes.filter(x=>x.lang===state.lang).map(m=>`<article class="info-card"><b>${safe(m.question)}</b><p>To‘g‘ri javob: ${safe(m.correct)}</p></article>`).join("")||'<div class="info-card">Xatolar yo‘q. Darslarni davom ettiring!</div>'}}
document.querySelectorAll("[data-review]").forEach(b=>b.onclick=()=>{state.review=b.dataset.review;document.querySelectorAll("[data-review]").forEach(x=>x.classList.toggle("active",x===b));renderReview()});
function showModal(id){$(id).classList.remove("hidden")}
function closeModal(){$("lesson-modal").classList.add("hidden");document.querySelector(".lesson-footer").classList.remove("hidden")}
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeModal);$("lesson-exit").onclick=closeModal;
let currentQuestions=[], answerChecked=false;
function startLesson(index){let lesson=lessons()[index];state.lesson={index,lesson};state.reviewMode=false;state.step=0;state.selected=null;answerChecked=false;currentQuestions=makeQuestions(index,4);$("lesson-unit").textContent=`${index+1}-DARS`;showModal("lesson-modal");renderExercise()}
function makeQuestions(index,count=4){let w=vocab(),out=[];for(let n=0;n<count;n++){let a=w[(index*3+n)%w.length],b=w[(index*3+n+1)%w.length],c=w[(index*3+n+2)%w.length];let kind=n%3;if(kind===0)out.push({type:"choice",prompt:`“${a[1]}” so‘zining ${lang().name.toLowerCase()}dagi tarjimasini toping.`,options:[a[0],b[0],c[0]],correct:a[0],explain:`${a[0]} — ${a[1]}.`});else if(kind===1)out.push({type:"choice",prompt:`To‘g‘ri tarjimani tanlang: ${a[0]}`,options:[b[1],a[1],c[1]],correct:a[1],explain:`${a[0]} — ${a[1]}.`});else out.push({type:"choice",prompt:`“${b[1]}” so‘zini toping.`,options:[c[0],b[0],a[0]],correct:b[0],explain:`${b[0]} — ${b[1]}.`});}return out}
function renderExercise(){let q=currentQuestions[state.step];answerChecked=false;$("lesson-step").textContent=`${state.step+1} / ${currentQuestions.length}`;$("lesson-progress").style.width=((state.step)/currentQuestions.length*100)+"%";$("lesson-feedback").textContent="";$("lesson-feedback").className="feedback";$("lesson-stage").innerHTML=`<div class="kicker">TO‘G‘RI JAVOBNI TANLANG</div><h2 class="exercise-title">${safe(state.lesson.lesson[0])}</h2><div class="exercise-prompt">${safe(q.prompt)}</div><div class="answer-list">${q.options.map(o=>`<button class="answer-option" data-option="${safe(o)}">${safe(o)}</button>`).join("")}</div>`;document.querySelectorAll("[data-option]").forEach(b=>b.onclick=()=>{state.selected=b.dataset.option;document.querySelectorAll("[data-option]").forEach(x=>x.classList.toggle("selected",x===b))});$("lesson-check").textContent=state.step===currentQuestions.length-1?"Yakunlash":"Tekshirish"}
$("lesson-check").onclick=checkHandler;
function checkHandler(){
 if(!answerChecked){
  if(!state.selected)return toast("Javobni tanlang.");
  const q=currentQuestions[state.step],ok=state.selected===q.correct;
  answerChecked=true;
  if(ok){state.xp+=5;$("lesson-feedback").textContent="To‘g‘ri! "+q.explain;$("lesson-feedback").className="feedback good"}
  else{state.hearts=Math.max(0,state.hearts-1);state.mistakes.push({lang:state.lang,question:q.prompt,correct:q.correct});$("lesson-feedback").textContent="To‘g‘ri javob: "+q.correct+". "+q.explain;$("lesson-feedback").className="feedback bad"}
  $("lesson-check").textContent=state.step===currentQuestions.length-1?"Darsni yakunlash":"Davom etish";
  persist();$("xp").textContent=state.xp;$("hearts").textContent=state.hearts;
  return;
 }
 if(state.step<currentQuestions.length-1){
  state.step++;state.selected=null;renderExercise();$("lesson-check").onclick=checkHandler;return;
 }
 if(!state.reviewMode){state.reviewMode=true;currentQuestions=makeQuestions(state.lesson.index,30);state.step=0;state.selected=null;$ ("lesson-unit").textContent="30 TALIK TAKRORLASH";renderExercise();toast("Dars tugadi. Endi 30 ta takrorlash savoli!");return;}
 state.done[state.lang+"_"+state.level+"_"+state.lesson.index]=true;
 state.streak=Math.max(1,state.streak);persist();renderAll();closeModal();toast("Dars yakunlandi! XP qo‘shildi.");
}
$("language").onchange=()=>{state.lang=$("language").value;persist();renderAll()};$("level").onchange=()=>{state.level=$("level").value;persist();renderAll()};$("word-search").oninput=renderWords;$("word-category").onchange=renderWords;$("shuffle-words").onclick=()=>{const arr=VOCAB[state.lang];for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}renderWords();toast("So‘zlar aralashtirildi")};
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>showView(b.dataset.view));function showView(v){state.view=v;document.querySelectorAll(".view").forEach(x=>x.classList.add("hidden"));$("view-"+v).classList.remove("hidden");document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x.dataset.view===v));}
$("save-goal").onclick=()=>{state.goal=Number($("daily-goal").value);persist();renderAll();toast("Maqsad saqlandi")};
$("login-google").onclick=()=>{location.href="account.html"};
$("logout").onclick=()=>{toast("Siz mehmon rejimidasiz.")};
$("account-button").onclick=()=>{if(!state.user)location.href="account.html";else showView("profile")};

// Start the interface immediately; no network/Firebase request is required for lessons.
try { renderAll(); } catch (error) { console.error("POLYGO boot error", error); const root=document.getElementById("lesson-path"); if(root) root.innerHTML="<div class=\"info-card\">POLYGO yuklanishida xatolik. Sahifani yangilang.</div>"; }
