import './index.css';

const root = document.getElementById('root');
const STORE = 'wordwise-state-v1';
const base = { name:'', role:'player', page:'home', theme:'dark', sound:true, keyboard:true, reducedMotion:false, best:0, coins:120, streak:2, games:0, solved:0, correct:0, combo:0, knowledge:0, lastDaily:'', seen:[] };
let state = {...base, ...JSON.parse(localStorage.getItem(STORE) || '{}')}; if(!['player','admin'].includes(state.role)) state.role='player';
let game = null;

const icons = {
  home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
  play:'<path d="m8 5 11 7-11 7z"/>',
  book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v15M8 7h8M8 11h8"/>',
  list:'<path d="M5 6h14M5 12h14M5 18h14"/>',
  trophy:'<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0zM7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4"/>',
  chart:'<path d="M4 19V5M4 19h17M8 16v-5M12 16V7M16 16v-9M20 16v-4"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7.2v.1"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.1l2-1.5-2-3.4-2.3 1a7 7 0 0 0-1.9-1.1L14.4 3h-4.8l-.3 2.9a7 7 0 0 0-1.9 1.1l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.1l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 1.9 1.1l.3 2.9h4.8l.3-2.9a7 7 0 0 0 1.9-1.1l2.3 1 2-3.4-2-1.5c.1-.3.1-.7.1-1.1z"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.7 9a2.4 2.4 0 1 1 4.1 1.7c-1.2 1-1.8 1.3-1.8 2.8M12 17.2v.1"/>',
  logout:'<path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 15.5A8 8 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  hint:'<path d="M9 18h6M10 21h4M8.2 14.5A6 6 0 1 1 16 14c-.9.7-1.5 1.5-1.7 2H9.7c-.2-.5-.7-1-1.5-1.5z"/>',
  arrow:'<path d="M5 12h13M13 7l5 5-5 5"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n] || icons.help}</svg>`;
const save = () => localStorage.setItem(STORE, JSON.stringify(state));
const toast = msg => { const e=document.createElement('div'); e.className='toast'; e.textContent=msg; document.body.appendChild(e); setTimeout(()=>e.remove(),1900); };
const btn = (label, action, cls='') => `<button class="btn ${cls}" data-action="${action}">${label}</button>`;

const QUESTIONS = [
  {category:'Science', clue:'What gas do plants absorb from the air during photosynthesis?', answer:'CARBON DIOXIDE', fact:'Plants use carbon dioxide, water and light to make sugars and release oxygen.'},
  {category:'Geography', clue:'Which is the largest ocean on Earth?', answer:'PACIFIC', fact:'The Pacific Ocean covers more area than all of Earth’s land combined.'},
  {category:'Technology', clue:'What does CPU stand for?', answer:'CENTRAL PROCESSING UNIT', fact:'The CPU executes instructions and coordinates many operations inside a computer.'},
  {category:'History', clue:'Which ancient civilization built Machu Picchu?', answer:'INCA', fact:'Machu Picchu was built by the Inca civilization in the Andes of present-day Peru.'},
  {category:'Nature', clue:'What is the fastest land animal?', answer:'CHEETAH', fact:'A cheetah can accelerate rapidly and reach speeds around 100 km/h for short bursts.'},
  {category:'Space', clue:'What planet is known for its prominent ring system?', answer:'SATURN', fact:'Saturn’s rings are made mostly of ice particles with rocky material and dust.'},
  {category:'Literature', clue:'Who wrote the play Romeo and Juliet?', answer:'WILLIAM SHAKESPEARE', fact:'Shakespeare wrote the tragedy around the turn of the 17th century.'},
  {category:'Mathematics', clue:'What is the only even prime number?', answer:'TWO', fact:'A prime number has exactly two positive divisors: 1 and itself.'},
  {category:'Health', clue:'Which organ pumps blood around the human body?', answer:'HEART', fact:'The heart is a muscular organ that rhythmically pumps blood through the circulatory system.'},
  {category:'Computing', clue:'Which language is commonly used to style web pages?', answer:'CSS', fact:'CSS controls presentation such as layout, spacing, typography and responsive design.'},
  {category:'Physics', clue:'What force pulls objects toward Earth?', answer:'GRAVITY', fact:'Gravity is the attraction between masses and keeps planets and satellites in orbit.'},
  {category:'Environment', clue:'Which renewable energy source uses moving air?', answer:'WIND', fact:'Wind turbines convert the kinetic energy of moving air into electrical energy.'},
  {category:'Geography', clue:'What is the capital city of Japan?', answer:'TOKYO', fact:'Tokyo is Japan’s capital and one of the world’s most populous metropolitan areas.'},
  {category:'Biology', clue:'What molecule carries genetic instructions in most living organisms?', answer:'DNA', fact:'DNA stores hereditary information used in growth, development and reproduction.'},
  {category:'Astronomy', clue:'What is the name of our galaxy?', answer:'MILKY WAY', fact:'The Milky Way is a barred spiral galaxy containing hundreds of billions of stars.'},
  {category:'Civics', clue:'What is the system of government in which citizens choose representatives?', answer:'DEMOCRACY', fact:'Representative democracy allows citizens to select people who make decisions on their behalf.'}
];

const EXTRA_QUESTIONS = [
{category:'Science',clue:'What part of a cell contains most of its genetic material?',answer:'NUCLEUS',fact:'The nucleus stores chromosomes in eukaryotic cells and helps regulate cell activity.'},
{category:'Technology',clue:'What does URL stand for?',answer:'UNIFORM RESOURCE LOCATOR',fact:'A URL identifies the location of a resource on a network such as the web.'},
{category:'Geography',clue:'Which desert is the largest hot desert on Earth?',answer:'SAHARA',fact:'The Sahara stretches across much of North Africa and covers about 9 million square kilometres.'},
{category:'History',clue:'Which city was buried by Mount Vesuvius in AD 79?',answer:'POMPEII',fact:'Pompeii was preserved under volcanic ash after Vesuvius erupted in AD 79.'},
{category:'Space',clue:'What is the closest star to Earth after the Sun?',answer:'PROXIMA CENTAURI',fact:'Proxima Centauri is a red dwarf about 4.24 light-years away.'},
{category:'Biology',clue:'What pigment makes many plants appear green?',answer:'CHLOROPHYLL',fact:'Chlorophyll absorbs light energy for photosynthesis, especially in the blue and red parts of the spectrum.'},
{category:'Physics',clue:'What unit is used to measure electrical resistance?',answer:'OHM',fact:'The ohm measures resistance; one ohm allows one ampere under a one-volt potential difference.'},
{category:'Mathematics',clue:'What is the square root of 144?',answer:'TWELVE',fact:'12 × 12 equals 144, so 12 is the principal square root of 144.'},
{category:'Literature',clue:'Who wrote The Odyssey?',answer:'HOMER',fact:'The Odyssey is an ancient Greek epic traditionally attributed to Homer.'},
{category:'Environment',clue:'Which gas is most abundant in Earth’s atmosphere?',answer:'NITROGEN',fact:'Nitrogen makes up roughly 78 percent of Earth’s atmosphere by volume.'},
{category:'Computing',clue:'What does HTML stand for?',answer:'HYPERTEXT MARKUP LANGUAGE',fact:'HTML provides the structural markup used to organize content on web pages.'},
{category:'Civics',clue:'What is the supreme law of a country called?',answer:'CONSTITUTION',fact:'A constitution establishes fundamental principles, institutions and rights for a state.'},
{category:'Nature',clue:'What is the largest mammal on Earth?',answer:'BLUE WHALE',fact:'The blue whale can exceed 25 metres in length and is the largest known animal.'},
{category:'Health',clue:'Which vitamin is commonly produced in skin after sunlight exposure?',answer:'VITAMIN D',fact:'UVB exposure helps skin synthesize vitamin D, which supports calcium regulation and bone health.'},
{category:'Astronomy',clue:'What force keeps planets in orbit around the Sun?',answer:'GRAVITY',fact:'The Sun’s gravity continuously changes a planet’s direction, producing an orbit rather than a straight path.'},
{category:'Geography',clue:'Which river flows through Egypt and empties into the Mediterranean Sea?',answer:'NILE',fact:'The Nile has supported communities and agriculture in northeastern Africa for thousands of years.'},
{category:'Technology',clue:'What does RAM stand for?',answer:'RANDOM ACCESS MEMORY',fact:'RAM temporarily holds data and instructions that a computer is actively using.'},
{category:'Science',clue:'What is the boiling point of pure water at sea-level pressure in Celsius?',answer:'100',fact:'At standard atmospheric pressure, pure water boils at 100 degrees Celsius.'},
{category:'History',clue:'Which invention is Johannes Gutenberg strongly associated with?',answer:'PRINTING PRESS',fact:'Gutenberg’s movable-type printing system helped make books faster and cheaper to reproduce in Europe.'},
{category:'Space',clue:'Which planet is closest to the Sun?',answer:'MERCURY',fact:'Mercury completes an orbit in about 88 Earth days and has the shortest year of any planet.'},
{category:'Biology',clue:'What process do plants use to convert light energy into chemical energy?',answer:'PHOTOSYNTHESIS',fact:'Photosynthesis uses light energy to help convert carbon dioxide and water into energy-rich sugars.'},
{category:'Physics',clue:'What is the SI unit of force?',answer:'NEWTON',fact:'The newton is the SI unit of force and equals one kilogram metre per second squared.'},
{category:'Mathematics',clue:'How many sides does a hexagon have?',answer:'SIX',fact:'A hexagon is a polygon with six sides and six interior angles.'},
{category:'Literature',clue:'What is a story with a moral lesson often called?',answer:'FABLE',fact:'Fables commonly use animals or imagined characters to communicate a practical moral.'},
{category:'Environment',clue:'What layer helps protect Earth from much of the Sun’s ultraviolet radiation?',answer:'OZONE LAYER',fact:'The ozone-rich layer in the stratosphere absorbs much of the Sun’s harmful UV-B and UV-C radiation.'},
{category:'Computing',clue:'What does HTTP stand for?',answer:'HYPERTEXT TRANSFER PROTOCOL',fact:'HTTP is an application-layer protocol used for communication between web clients and servers.'},
{category:'Nature',clue:'What do bees collect from flowers to make honey?',answer:'NECTAR',fact:'Worker bees collect nectar and transform it through enzymes and evaporation into honey.'},
{category:'Health',clue:'Which organ is primarily responsible for filtering waste from the blood to form urine?',answer:'KIDNEYS',fact:'The kidneys filter blood, regulate fluid balance and produce urine.'},
{category:'Civics',clue:'What is the right to vote in an election called?',answer:'SUFFRAGE',fact:'Suffrage refers to the right to vote, historically expanded through major civic and legal reforms.'},
{category:'Astronomy',clue:'What is a rocky body that orbits the Sun, generally smaller than a planet?',answer:'ASTEROID',fact:'Asteroids are rocky or metallic objects found throughout the Solar System, with many concentrated in the main belt.'}
];
QUESTIONS.push(...EXTRA_QUESTIONS);

const SCRAMBLES = [
  {word:'ALGORITHM', category:'Computing', clue:'A step-by-step procedure used to solve a problem.', fact:'Algorithms are the logical recipes behind programs and many everyday digital services.'},
  {word:'VOLCANO', category:'Earth Science', clue:'A landform that can release lava, ash and gases.', fact:'Volcanoes often form near tectonic plate boundaries or above mantle hotspots.'},
  {word:'ECOSYSTEM', category:'Biology', clue:'A community of organisms interacting with their environment.', fact:'An ecosystem includes living organisms plus non-living factors such as water, soil and climate.'},
  {word:'PHOTON', category:'Physics', clue:'A quantum or packet of electromagnetic radiation.', fact:'Photons have no rest mass and travel at the speed of light in a vacuum.'},
  {word:'PYRAMID', category:'History', clue:'A monumental structure strongly associated with ancient Egypt.', fact:'The Great Pyramid of Giza is the oldest surviving wonder of the ancient world.'},
  {word:'QUASAR', category:'Space', clue:'An extremely bright active galactic nucleus.', fact:'Quasars can outshine entire galaxies because matter is falling toward a supermassive black hole.'}
];


const SEEDED_PLAYERS = [
  {name:'Aarav',score:2940,solved:24,correct:21,accuracy:88,streak:7,knowledge:31,last:'2 min ago'},
  {name:'Maya',score:2720,solved:21,correct:19,accuracy:90,streak:6,knowledge:28,last:'8 min ago'},
  {name:'Riya',score:2180,solved:18,correct:15,accuracy:83,streak:4,knowledge:22,last:'19 min ago'},
  {name:'Dev',score:1960,solved:16,correct:13,accuracy:81,streak:3,knowledge:19,last:'34 min ago'},
  {name:'Kiran',score:1740,solved:14,correct:12,accuracy:86,streak:5,knowledge:17,last:'1 hr ago'},
  {name:'Anika',score:1580,solved:13,correct:11,accuracy:85,streak:2,knowledge:15,last:'2 hrs ago'},
  {name:'Rohan',score:1420,solved:11,correct:9,accuracy:82,streak:2,knowledge:13,last:'3 hrs ago'},
  {name:'Nisha',score:1260,solved:10,correct:8,accuracy:80,streak:1,knowledge:12,last:'5 hrs ago'}
];
const PLAYER_STORE='wordwise-players-v1';
const CONTENT_STORE='wordwise-knowledge-v1';
const savedPlayers=JSON.parse(localStorage.getItem(PLAYER_STORE)||'[]');

const ALL_LEARN_TOPICS=()=>[...LEARN_TOPICS,...JSON.parse(localStorage.getItem(CONTENT_STORE)||'[]')];
const LEARN_TOPICS = [
  {title:'How memory works',tag:'Learning science',text:'Retrieval practice means trying to recall an answer instead of only rereading it. Short, repeated recall sessions can make knowledge easier to retrieve later.'},
  {title:'What makes a good algorithm?',tag:'Computing',text:'A useful algorithm is precise, finite and repeatable. Efficiency also matters: two algorithms can solve the same problem while using very different amounts of time or memory.'},
  {title:'The water cycle',tag:'Earth science',text:'Water continuously moves through evaporation, condensation, precipitation, infiltration and runoff. The same water can pass through many parts of the cycle.'},
  {title:'Why the sky looks blue',tag:'Physics',text:'Air molecules scatter shorter wavelengths of visible light more strongly than longer wavelengths. This makes blue light more prominent across the daytime sky.'},
  {title:'DNA basics',tag:'Biology',text:'DNA stores hereditary information using sequences built from four chemical bases. Cells copy and read this information to help make proteins and regulate biological processes.'},
  {title:'Ancient trade routes',tag:'History',text:'Trade networks connected distant communities long before modern transport. Goods, technologies, languages and ideas often travelled together with merchants.'},
  {title:'Map scale',tag:'Geography',text:'A map scale describes the relationship between distance on a map and distance in the real world. Large-scale maps show smaller areas in greater detail.'},
  {title:'Probability in everyday life',tag:'Mathematics',text:'Probability describes how likely an event is. It ranges from 0 for impossible events to 1 for certain events, or 0% to 100%.'},
  {title:'Renewable energy',tag:'Environment',text:'Solar, wind and hydropower are renewable energy sources because natural processes replenish them. Their output can vary with weather and location.'},
  {title:'How the internet moves data',tag:'Technology',text:'Internet data is divided into packets that can travel across networks and be reassembled at the destination. Protocols such as IP and TCP help coordinate this communication.'},
  {title:'Fact-checking habit',tag:'Critical thinking',text:'When a claim matters, check the original source, date, evidence and whether independent sources agree. A confident statement is not automatically a reliable one.'},
  {title:'Vocabulary builder',tag:'Language',text:'When learning a new word, connect its meaning to an example sentence, a synonym and a real context. Using the word later is stronger practice than memorizing a definition alone.'}
];
function syncCurrentPlayer(){
  if(!state.name||state.role!=='player')return;
  const list=JSON.parse(localStorage.getItem(PLAYER_STORE)||'[]');
  const now={name:state.name,score:Math.max(state.best||0,game?.score||0),solved:(state.solved||0)+(game&&!game.over?game.correct||0:0),correct:state.correct||0,accuracy:state.games?Math.round(state.correct/state.games*100):0,streak:state.streak||0,knowledge:state.knowledge||0,last:'just now'};
  const idx=list.findIndex(p=>p.name.toLowerCase()===now.name.toLowerCase());
  if(idx>=0)list[idx]=now;else list.push(now);
  localStorage.setItem(PLAYER_STORE,JSON.stringify(list));
}
function allPlayers(){
  const list=[...SEEDED_PLAYERS,...JSON.parse(localStorage.getItem(PLAYER_STORE)||[])];
  const map=new Map(); list.forEach(p=>map.set(p.name.toLowerCase(),p));
  return [...map.values()];
}
function login(){
  root.innerHTML=`<div class="login"><div class="login-panel"><div class="wordmark"><span class="mark"><i></i><i></i><i></i></span><div><b>WORDWISE</b><small>knowledge arcade</small></div></div><div class="login-copy"><span class="eyebrow">WORD PUZZLES + LEARNING</span><h1>Play with words.<br><em>Leave knowing more.</em></h1><p>Solve clue-based puzzles, discover facts and build a vocabulary across science, history, technology, geography and more.</p></div><label>CALLSIGN</label><input id="name" type="text" value="${state.name||''}" maxlength="18" placeholder="Enter your callsign" autocomplete="off" autocapitalize="words" spellcheck="false" inputmode="text" aria-label="Callsign"><label>PROFILE</label><div class="roles">${['player','admin'].map(r=>`<button type="button" class="role ${state.role===r?'selected':''}" data-role="${r}"><b>${r==='player'?'Player':'Admin'}</b><small>${r==='player'?'Solve puzzles and learn':'Manage the arcade and view insights'}</small></button>`).join('')}</div>${btn('Enter WordWise','login','primary wide')}<p class="login-note">No password required. Progress stays on this browser.</p></div><div class="login-side"><div class="simple-word-card"><span class="eyebrow">TODAY’S IDEA</span><div class="letter-row"><b>W</b><b>O</b><b>R</b><b>D</b></div><h2>Curiosity is a skill.</h2><p>Every answer includes a short fact so a game session can become a learning session.</p><div class="topic-list"><span>Science</span><span>History</span><span>Technology</span><span>Nature</span></div></div></div></div>`;
  bindLogin();
}
function bindLogin(){
  document.querySelectorAll('[data-role]').forEach(x=>x.onclick=()=>{state.role=x.dataset.role;document.querySelectorAll('.role').forEach(r=>r.classList.toggle('selected',r===x));});
  document.querySelectorAll('[data-action]').forEach(x=>x.onclick=()=>action(x.dataset.action));
  const nameInput=document.querySelector('#name'); if(nameInput){nameInput.oninput=e=>{state.name=e.target.value.slice(0,18);};nameInput.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();action('login');}};setTimeout(()=>{nameInput.focus();nameInput.setSelectionRange(nameInput.value.length,nameInput.value.length);},0);}
  applyTheme();
}
function shell(content,title='HOME'){
  const nav=state.role==='admin'?[['home','Dashboard','home'],['rankings','Players & scores','trophy'],['stats','Analytics','chart'],['learn','Knowledge bank','book'],['settings','Settings','settings']]:[['home','Dashboard','home'],['play','Play','play'],['learn','Learn','book'],['challenges','Challenges','list'],['rankings','Rankings','trophy'],['stats','My stats','chart'],['profile','Profile','user'],['how','How to play','help'],['about','About','info'],['settings','Settings','settings']];
  return `<div class="app"><aside><div class="brand"><span class="mark"><i></i><i></i><i></i></span><div><b>WORDWISE</b><small>knowledge arcade</small></div></div><div class="side-title">ARCADE</div>${nav.map(([p,l,i])=>`<button class="nav ${state.page===p?'active':''}" data-nav="${p}">${icon(i)}<span>${l}</span></button>`).join('')}<div class="spacer"></div><button class="nav" data-action="signout">${icon('logout')}<span>Sign out</span></button><div class="mini-profile"><span>${(state.name[0]||'W').toUpperCase()}</span><div><b>${state.name}</b><small>${state.role}</small></div></div></aside><main><header><div><span class="eyebrow">${title}</span><h1>${heading()}</h1></div><div class="header-actions"><span class="coins">${state.coins} coins</span><button class="round" data-action="toggle-theme" aria-label="Toggle theme">${state.theme==='dark'?icon('sun'):icon('moon')}</button><button class="user-btn" data-nav="profile">${(state.name[0]||'W').toUpperCase()}</button></div></header><section>${content}</section></main></div>`;
}
function heading(){return ({home:'Dashboard',play:'Pick a word challenge.',learn:'Turn answers into knowledge.',challenges:'Small goals, useful practice.',rankings:'The weekly knowledge board.',stats:'Your learning record.',profile:'Your WordWise profile.',how:'Learn the game in a minute.',about:'A word arcade built around curiosity.',settings:'Keep your experience simple.'}[state.page]||'WordWise');}

function adminHome(){
  const totalSolved=allPlayers().reduce((n,p)=>n+p.solved,0);
  const avgAccuracy=Math.round(allPlayers().reduce((n,p)=>n+p.accuracy,0)/allPlayers().length);
  const active=allPlayers().filter(p=>p.last.includes('min')).length;
  return `<div class="admin-hero"><div><span class="pill">ADMIN WORKSPACE</span><h2>Manage the arcade from one dashboard.</h2><p>Review player activity, learning content, puzzle health and engagement without exposing administrative controls to players.</p></div><div class="admin-badge"><b>${allPlayers().length}</b><span>tracked players</span></div></div><div class="stats"><div><small>PLAYERS</small><b>${allPlayers().length}</b><span>active profiles</span></div><div><small>TOTAL SOLVES</small><b>${totalSolved}</b><span>across all players</span></div><div><small>AVG ACCURACY</small><b>${avgAccuracy}%</b><span>all-player average</span></div><div><small>ACTIVE NOW</small><b>${active}</b><span>recent activity</span></div></div><div class="admin-grid"><article class="admin-card"><span class="eyebrow">PLAYER ACTIVITY</span><h3>Recent learning activity</h3>${allPlayers().slice(0,6).map(p=>`<div class="admin-row"><span class="avatar-small">${p.name[0]}</span><div><b>${p.name}</b><small>${p.solved} solved · ${p.last}</small></div><strong>${p.score.toLocaleString()}</strong></div>`).join('')}</article><article class="admin-card"><span class="eyebrow">ADMIN TOOLS</span><h3>Keep WordWise fresh</h3><p>Use the sections below to review content and understand the whole player community.</p><div class="admin-actions">${btn('Review knowledge bank','learn','primary')}${btn('Players & scores','rankings')}${btn('All-player analytics','stats')}${btn('Manage content','learn')}</div><div class="admin-mini-grid"><div><b>${QUESTIONS.length}</b><small>clue questions</small></div><div><b>${SCRAMBLES.length}</b><small>word forge terms</small></div><div><b>${LEARN_TOPICS.length}</b><small>learning guides</small></div><div><b>${allPlayers().reduce((n,p)=>n+p.knowledge,0)}</b><small>facts discovered</small></div></div></article></div>`;
}
function home(){const today=QUESTIONS[(new Date().getDate()*3+new Date().getMonth())%QUESTIONS.length];return `<div class="hero-card"><div><span class="pill">TODAY'S PICK · ${today.category.toUpperCase()}</span><h2>Train your brain<br><em>one word at a time.</em></h2><p>WordWise mixes fast clues, vocabulary, surprising facts and score combos. Every session changes the question set so you keep discovering something new.</p><div class="hero-actions">${btn('Start Brain Sprint','play','primary')}${btn('Explore Learn Lab','learn')}</div></div><div class="word-art interactive-card"><div class="word-art-label">TODAY'S CLUE</div><span>${today.answer.split(' ')[0]}</span><small>${today.clue}</small><div class="mini-meter"><i></i></div><b>+100 base · speed + combo bonuses</b></div></div><div class="stats"><div><small>BEST SCORE</small><b>${state.best||'—'}</b><span>personal record</span></div><div><small>KNOWLEDGE POINTS</small><b>${state.knowledge}</b><span>facts discovered</span></div><div><small>ACCURACY</small><b>${state.games?Math.round(state.correct/state.games*100):0}%</b><span>answers correct</span></div><div><small>STREAK</small><b>${state.streak}</b><span>sessions on a roll</span></div></div><div class="section-title"><div><span class="eyebrow">PLAY LAB</span><h3>Pick your challenge</h3></div></div><div class="mode-grid"><article><div class="mode-icon">${icon('book')}</div><h3>Brain Sprint</h3><p>Five mixed-subject clues with speed bonuses and combo scoring.</p>${btn('Start sprint','play','dark')}</article><article><div class="mode-icon">${icon('list')}</div><h3>Word Forge</h3><p>Unscramble useful terms, then unlock the fact behind each word.</p>${btn('Forge words','scramble','dark')}</article><article><div class="mode-icon">${icon('trophy')}</div><h3>Daily Quest</h3><p>A timed set with a rotating mix of subjects and a daily record.</p>${btn("Take today's quest",'daily','dark')}</article></div><div class="feature-strip"><div><b>⚡ Speed bonus</b><span>Answer quickly for extra points.</span></div><div><b>🔥 Combo meter</b><span>Chain correct answers to multiply rewards.</span></div><div><b>🧠 Learn after play</b><span>Every solution includes a useful fact.</span></div><div><b>🔀 Fresh questions</b><span>Sessions shuffle from a larger question bank.</span></div></div>`;}
function makeGame(mode='clue'){
  clearInterval(game?.timer);
  const pool = mode==='scramble' ? SCRAMBLES : QUESTIONS;
  const seed = mode==='daily' ? new Date().toISOString().slice(0,10) : String(Date.now()+Math.random());
  const available=pool.filter((q,i)=>!state.seen.includes(q.answer||q.word));
  const source=available.length>=5?available:[...pool];
  const shuffled=[...source].sort(()=>Math.random()-.5);
  const items=shuffled.slice(0,5);
  game={mode,items,index:0,score:0,correct:0,usedHint:false,time:mode==='daily'?180:null,letters:mode==='scramble'?scrambleLetters(items[0].word):[],lettersByRound:mode==='scramble'?items.map(q=>scrambleLetters(q.word)):[],input:'',over:false,combo:0,startedAt:Date.now(),seed,power:'none',skipUsed:false,answeredCorrect:null};
  state.games++; state.page='play'; save(); render(); if(game.time) startClock();
}
function startClock(){game.timer=setInterval(()=>{if(!game||game.over)return;game.time--;const e=document.querySelector('#timer');if(e)e.textContent=fmt(game.time);if(game.time<=0){game.over=true;clearInterval(game.timer);render();toast('Time is up.');}},1000);}
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function current(){return game?.items?.[game.index];}
function normalizeWord(x){return String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'');}
function answerQuestion(answer){
  if(!game||game.over||game.answered)return;
  const item=current(); const ok=normalizeWord(answer)===normalizeWord(item.answer||item.word);
  game.answered=true; game.answeredCorrect=ok;
  if(ok){
    game.correct++; state.correct++; game.combo++; state.combo=game.combo; state.seen=[...new Set([...(state.seen||[]),item.answer||item.word])].slice(-120);
    const speed=Math.max(0,Math.min(40,Math.floor((Date.now()-game.startedAt)/1000)<12?40:20));
    const baseScore=game.usedHint?70:100; const comboBonus=Math.min(50,(game.combo-1)*10); const gained=baseScore+speed+comboBonus;
    game.score+=gained; state.coins+=10; state.knowledge++;
    toast(`Correct! +${gained} points${game.combo>1?' · '+game.combo+'× combo':''}`);
  } else { game.combo=0; state.combo=0; toast(`Wrong — correct answer: ${item.answer||item.word}`); }
  save(); syncCurrentPlayer(); render();
}
function submitClue(){answerQuestion(document.querySelector('#answer')?.value||'');}
function nextQuestion(){
  if(!game)return;
  if(game.index>=game.items.length-1){finishGame();return;}
  game.index++;
  game.answered=false;
  game.answeredCorrect=null;
  game.usedHint=false;
  game.input='';
  game.power='none';
  if(game.mode==='scramble')restoreRoundLetters();else game.letters=[];
  game.startedAt=Date.now();
  save();syncCurrentPlayer();render();
}
function finishGame(){game.over=true;clearInterval(game.timer);state.solved+=game.correct;state.best=Math.max(state.best,game.score);if(game.correct===game.items.length)state.streak++;else if(game.correct<2)state.streak=0;save();syncCurrentPlayer();render();}
function scrambleLetters(word){
  const letters=String(word).replace(/[^A-Z0-9]/gi,'').toUpperCase().split('').map((char,id)=>({char,id}));
  if(letters.length<2)return letters;
  let shuffled=[...letters];
  for(let attempt=0;attempt<30;attempt++){
    shuffled=[...letters].sort(()=>Math.random()-.5);
    if(shuffled.some((x,i)=>x.id!==letters[i].id))return shuffled;
  }
  return [...letters.slice(1),letters[0]];
}
function restoreRoundLetters(){
  if(!game||game.mode!=='scramble')return;
  const item=current();
  if(!item)return;
  if(!Array.isArray(game.lettersByRound))game.lettersByRound=game.items.map(q=>scrambleLetters(q.word));
  if(!game.lettersByRound[game.index])game.lettersByRound[game.index]=scrambleLetters(item.word);
  game.letters=[...game.lettersByRound[game.index]];
}
function chooseLetter(i){
  if(!game||game.answered||game.mode!=='scramble')return;
  const tile=game.letters[i]; if(!tile)return;
  game.input+=tile.char;
  game.letters=game.letters.filter((_,idx)=>idx!==i);
  render();
}
function removeLetter(){
  if(!game||game.answered||game.mode!=='scramble')return;
  const last=game.input.slice(-1); if(!last)return;
  game.input=game.input.slice(0,-1);
  const original=Array.isArray(game.lettersByRound?.[game.index])
    ? [...game.lettersByRound[game.index]]
    : scrambleLetters(current().word);
  const target=game.input.split('');
  const keepIds=new Set();
  target.forEach(char=>{const tile=original.find(x=>x.char===char&&!keepIds.has(x.id));if(tile)keepIds.add(tile.id);});
  const returned=original.filter(x=>!keepIds.has(x.id));
  game.letters=[...returned].sort(()=>Math.random()-.5);
}
function hint(){if(!game||game.answered||game.usedHint)return toast('Hint already used for this clue.');game.usedHint=true;const item=current();const answer=item.answer||item.word;toast(`Hint: starts with “${answer[0]}” · reward reduced`);render();}
function skip(){
  if(!game||game.answered)return toast('Check this clue before moving on.');
  if(game.skipUsed)return toast('One skip per session.');
  game.skipUsed=true;
  game.index++;
  if(game.index>=game.items.length){finishGame();return;}
  game.usedHint=false;game.input='';
  if(game.mode==='scramble')restoreRoundLetters();else game.letters=[];
  game.startedAt=Date.now();
  render();toast('Skipped. A fresh clue is ready.');
}
function pulse(){if(!game||game.answered)return toast('Use Focus before checking a clue.');game.power='focus';toast('Focus activated · speed bonus protected for this clue.');render();}
function play(){if(!game||game.over){makeGame('clue');return;}const item=current(); if(game.mode==='scramble'){
    if(!game.answered&&!game.input&&!game.letters.length)restoreRoundLetters();
    const status=game.answered?`<div class="answer-result ${game.answeredCorrect?'correct':'wrong'}"><span class="result-label">${game.answeredCorrect?'CORRECT':'WRONG'}</span><b>${game.answeredCorrect?'✓ Correct!':'✕ Wrong'}</b><small>${game.answeredCorrect?'Great build.':'Correct answer: '+item.word}</small></div>`:'';
    return `<div class="game-layout"><article class="game-card"><div class="game-top"><span class="pill">${item.category.toUpperCase()}</span><span>${game.index+1} / ${game.items.length}</span></div><div class="clue-box"><span class="eyebrow">CLUE</span><h2>${item.clue}</h2></div><div class="answer-line"><span>${game.input||'_'}</span></div>${status}<div class="letter-bank">${game.letters.map((l,i)=>`<button type="button" class="letter" data-letter="${i}" aria-label="Use letter ${l.char}">${l.char}</button>`).join('')}</div><div class="game-actions">${btn('Backspace','backspace')}${btn('Hint','hint')}${btn('Skip','skip')}${btn('Focus','pulse')}${btn(game.answered?(game.index===game.items.length-1?'Finish':'Next'):(normalizeWord(game.input).length===normalizeWord(item.word).length?'Check answer':'Build word'),game.answered?(game.index===game.items.length-1?'finish':'next'):'submit-scramble','primary')}</div></article><aside class="side-card"><span class="eyebrow">SESSION</span><div class="big-score">${game.score}</div><span>points</span><div class="combo-panel"><b>${game.combo||0}× combo</b><small>Chain correct answers</small></div><hr><b>How it works</b><p>Each tile has its own identity, so repeated letters can always be selected separately. Use every tile once to rebuild the answer.</p></aside></div>${game.answered?factCard(item):''}`;
  }
  return `<div class="game-layout"><article class="game-card"><div class="game-top"><span class="pill">${item.category.toUpperCase()}</span><span class="combo-badge">${game.combo>1?game.combo+'× COMBO':'BUILD A STREAK'}</span>${game.time?`<span id="timer">${fmt(game.time)}</span>`:`<span>${game.index+1} / ${game.items.length}</span>`}</div><div class="clue-box"><span class="eyebrow">QUESTION</span><h2>${item.clue}</h2></div><input class="answer-input" id="answer" type="text" value="${game.input||''}" placeholder="Type your answer" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-label="Your answer" ${game.answered?'disabled':''}>${game.answered?`<div class="answer-result ${game.answeredCorrect?'correct':'wrong'}"><span class="result-label">${game.answeredCorrect?'CORRECT':'WRONG'}</span><b>${game.answeredCorrect?'✓ Correct!':'✕ Wrong'}</b><small>Correct answer: ${item.answer}</small></div>`:''}<div class="game-actions">${btn('Hint','hint')}${btn(game.answered?(game.index===game.items.length-1?'Finish':'Next'):'Check answer',game.answered?(game.index===game.items.length-1?'finish':'next'):'submit','primary')}</div></article><aside class="side-card"><span class="eyebrow">SESSION SCORE</span><div class="big-score">${game.score}</div><span>points</span><hr><b>Knowledge note</b><p>After you check an answer, read the short explanation below the puzzle.</p></aside></div>${game.answered?factCard(item):''}`;
}
function factCard(item){return `<div class="fact-card"><div class="fact-label">${icon('book')} LEARN THIS</div><h3>${item.answer||item.word}</h3><p>${item.fact}</p>${btn('Continue','next','dark')}</div>`;}
function renderPlay(){if(!game)return `<div class="play-picker"><div class="learn-intro"><span class="eyebrow">PLAY LAB</span><h2>Choose your game.</h2><p>WordWise has two core games. Play a typed clue sprint or build answers letter by letter in Word Builder.</p></div><div class="mode-grid two-games"><article><div class="mode-icon">${icon('book')}</div><span class="pill">GAME 01 · TYPING</span><h3>Clue Sprint</h3><p>Read a knowledge clue, enter the answer manually, check it, then move to the next question. Five clues make one session.</p>${btn('Start Clue Sprint','play','primary')}</article><article><div class="mode-icon">${icon('list')}</div><span class="pill">GAME 02 · LETTERS</span><h3>Word Builder</h3><p>Build the answer by selecting its letters. Each question gets its own fresh letter bank.</p>${btn('Start Word Builder','scramble','primary')}</article></div></div>`;if(game.over)return `<div class="result"><div><span class="pill">SESSION COMPLETE</span><h2>${game.score} points</h2><p>You solved ${game.correct} of ${game.items.length}. Keep playing to build both your score and your knowledge.</p>${btn('Play again','newgame','primary')} ${btn('Back home','leave')}</div></div>`;return play();}
function learn(){
  const cards=ALL_LEARN_TOPICS().map((t,i)=>`<article class="learn-card"><span class="pill">${t.tag}</span><h3>${t.title}</h3><p>${t.text}</p><small>Guide ${String(i+1).padStart(2,'0')}</small></article>`).join('');
  const facts=QUESTIONS.slice(0,16).map((q,i)=>`<article class="learn-card fact-learn"><span class="pill">${q.category}</span><h3>${q.answer}</h3><p>${q.fact}</p><small>Quick fact ${String(i+1).padStart(2,'0')}</small></article>`).join('');
  return `<div class="learn-intro"><span class="eyebrow">LEARN LAB</span><h2>Build knowledge, not just a score.</h2><p>Use these mini-guides and quick facts between puzzle sessions. The goal is to make every answer easier to remember and easier to use.</p></div><div class="learn-grid">${cards}${facts}</div>`;
}
function challenges(){return `<div class="challenge-grid"><article><span class="pill">WEEKLY</span><h2>Curious Mind</h2><p>Solve 20 clues this week across at least four subjects.</p><strong>Progress · ${Math.min(state.solved,20)}/20</strong>${btn('Start clue sprint','play','primary')}</article><article><span class="pill">SKILL</span><h2>Perfect Five</h2><p>Finish a five-question session with no incorrect answers.</p><strong>Best · ${state.best}</strong>${btn('Try now','play')}</article><article><span class="pill">VOCABULARY</span><h2>Word Builder</h2><p>Play three scramble sessions and learn six new terms.</p><strong>Sessions · ${Math.min(state.games,3)}/3</strong>${btn('Start scramble','scramble')}</article></div>`;}
function knowledgeAdmin(){
  const custom=JSON.parse(localStorage.getItem(CONTENT_STORE)||'[]');
  const all=[...LEARN_TOPICS,...custom];
  const cards=all.map((t,i)=>{
    const isCustom=i>=LEARN_TOPICS.length;
    const customIndex=i-LEARN_TOPICS.length;
    return `<div class="admin-row"><span class="avatar-small">${isCustom?'K':'W'}</span><div><b>${t.title}</b><small>${t.tag} · ${t.text}</small></div>${isCustom?`<button class="btn" data-action="delete-content-${customIndex}">Delete</button>`:''}</div>`;
  }).join('');
  return `<div class="admin-card content-manager"><span class="eyebrow">KNOWLEDGE BANK</span><h2>Manage learning content</h2><p>Keep the WordWise learning library available to players and add new lessons whenever you want. New lessons are saved on this browser and appear in the Player Learn section together with the built-in lessons.</p><div class="content-form"><input id="content-title" placeholder="Topic title" maxlength="60"><input id="content-tag" placeholder="Category / tag" maxlength="30"><textarea id="content-text" placeholder="Write the learning content..." maxlength="500"></textarea>${btn('Add to knowledge bank','add-content','primary')}</div><hr><h3>Knowledge library · ${all.length} lessons</h3><div class="content-list">${cards}</div></div>`;
}
function rankings(){const rows=allPlayers().map(p=>[p.name,p.score.toLocaleString(),p.accuracy+'%']).sort((a,b)=>Number(b[1].replace(/,/g,''))-Number(a[1].replace(/,/g,'')));return `<div class="table"><div class="tr th"><span>#</span><span>PLAYER</span><span>SCORE</span><span>ACCURACY</span></div>${rows.map((r,i)=>`<div class="tr"><b>${i+1}</b><span>${r[0]}</span><strong>${r[1]}</strong><em>${r[2]}</em></div>`).join('')}</div>`;}
function stats(){
  const totalSolved=allPlayers().reduce((n,p)=>n+p.solved,0);
  const totalCorrect=allPlayers().reduce((n,p)=>n+p.correct,0);
  const avgAccuracy=Math.round(allPlayers().reduce((n,p)=>n+p.accuracy,0)/allPlayers().length);
  const avgSolved=(totalSolved/allPlayers().length).toFixed(1);
  const totalKnowledge=allPlayers().reduce((n,p)=>n+p.knowledge,0);
  const categoryCounts=QUESTIONS.reduce((m,q)=>(m[q.category]=(m[q.category]||0)+1,m),{});
  const topCategories=Object.entries(categoryCounts).sort((a,b)=>b[1]-a[1]).slice(0,6);
  return `<div class="stats-page"><article><span class="eyebrow">PLAYERS</span><b>${allPlayers().length}</b><p>Total tracked players</p></article><article><span class="eyebrow">TOTAL SOLVES</span><b>${totalSolved}</b><p>Across all players</p></article><article><span class="eyebrow">AVG ACCURACY</span><b>${avgAccuracy}%</b><p>Community average</p></article><article><span class="eyebrow">FACTS FOUND</span><b>${totalKnowledge}</b><p>Learning discoveries</p></article></div><div class="analytics-layout"><article class="admin-card"><span class="eyebrow">ALL PLAYERS</span><h3>Player performance</h3><div class="analytics-table"><div class="analytics-head"><span>PLAYER</span><span>SOLVED</span><span>ACCURACY</span><span>STREAK</span><span>SCORE</span></div>${allPlayers().map(p=>`<div class="analytics-row"><b>${p.name}</b><span>${p.solved}</span><span><i class="metric-bar"><em style="width:${p.accuracy}%"></em></i>${p.accuracy}%</span><span>${p.streak}🔥</span><strong>${p.score.toLocaleString()}</strong></div>`).join('')}</div></article><aside class="admin-card"><span class="eyebrow">COMMUNITY INSIGHTS</span><h3>What players are learning</h3><div class="insight-list"><div><b>${avgSolved}</b><small>average puzzles solved per player</small></div><div><b>${totalCorrect}</b><small>correct answers across players</small></div>${topCategories.map(([name,count])=>`<div><b>${count}</b><small>${name} questions in the bank</small></div>`).join('')}</div></aside></div>`;
}
function profile(){return `<div class="profile-layout"><article class="profile-card"><span class="avatar-large">${(state.name[0]||'W').toUpperCase()}</span><span class="pill">${state.role}</span><h2>${state.name}</h2><p>WordWise member</p>${btn('Change callsign','rename')}${btn('Sign out','signout')} </article><article class="profile-card"><span class="eyebrow">RECORD</span><div class="record"><b>${state.best}</b><span>best score</span></div><div class="record"><b>${state.solved}</b><span>puzzles solved</span></div><div class="record"><b>${state.streak}</b><span>current streak</span></div></article></div>`;}
function how(){return `<div class="info-grid"><article class="info-card"><span class="step-number">01</span><h2>Read the clue</h2><p>Each question points to a useful word or concept from a real knowledge area.</p></article><article class="info-card"><span class="step-number">02</span><h2>Type or build</h2><p>Clue Sprint uses typed answers. Word Scramble lets you rebuild the answer from letters.</p></article><article class="info-card"><span class="step-number">03</span><h2>Check your answer</h2><p>Correct answers earn points. Hints reduce the score for that question.</p></article><article class="info-card"><span class="step-number">04</span><h2>Read the fact</h2><p>Every completed clue includes a short learning note. That is the part that stays after the game.</p></article></div><div class="rules-panel"><h2>Scoring</h2><ul><li>Correct without a hint: 100 points.</li><li>Correct with a hint: 70 points.</li><li>Five correct answers complete a strong session.</li><li>Your best score and learning progress are saved locally.</li></ul></div>`;}
function about(){return `<div class="about-panel"><div class="about-mark"><i></i><i></i><i></i></div><span class="eyebrow">ABOUT WORDWISE</span><h2>A puzzle game with a useful aftertaste.</h2><p>WordWise turns short word games into small learning moments. Questions span science, technology, history, geography, nature, mathematics and everyday knowledge.</p><div class="about-facts"><div><b>7+</b><span>knowledge areas</span></div><div><b>5</b><span>questions per session</span></div><div><b>1</b><span>fact after every answer</span></div></div></div>`;}
function settings(){return `<div class="settings"><div><span class="eyebrow">GAME PREFERENCES</span><h2>Make WordWise work your way.</h2><p>Appearance is controlled from the top-right theme button. These settings focus on gameplay and local experience.</p></div><div class="setting"><div><b>Sound feedback</b><small>Use short interface feedback sounds</small></div><button class="switch ${state.sound?'on':''}" data-action="toggle-sound" aria-label="Toggle sound"><i></i></button></div><div class="setting"><div><b>Keyboard controls</b><small>Press Enter to check typed answers quickly</small></div><button class="switch ${state.keyboard?'on':''}" data-action="toggle-keyboard" aria-label="Toggle keyboard controls"><i></i></button></div><div class="setting"><div><b>Reduced motion</b><small>Use fewer transitions and animations</small></div><button class="switch ${state.reducedMotion?'on':''}" data-action="toggle-motion" aria-label="Toggle reduced motion"><i></i></button></div><div class="setting"><div><b>Local progress</b><small>Reset score, coins and session history</small></div>${btn('Reset progress','reset')}</div></div>`;}
function render(){if(!state.name){login();return;}if(state.role==='admin'&&['play','challenges','how','about'].includes(state.page))state.page='home';if(state.role==='player'&&!['home','play','learn','challenges','rankings','stats','profile','how','about','settings'].includes(state.page))state.page='home';let content=state.page==='home'?(state.role==='admin'?adminHome():home()):state.page==='play'?renderPlay():state.page==='learn'?(state.role==='admin'?knowledgeAdmin():learn()):state.page==='challenges'?challenges():state.page==='rankings'?rankings():state.page==='stats'?stats():state.page==='profile'?profile():state.page==='how'?how():state.page==='about'?about():settings();root.innerHTML=shell(content,state.page.toUpperCase());bind();}
function bind(){
  document.querySelectorAll('[data-nav]').forEach(x=>x.onclick=()=>{state.page=x.dataset.nav;save();render();});
  document.querySelectorAll('[data-action]').forEach(x=>x.onclick=()=>action(x.dataset.action));
  document.querySelectorAll('[data-theme]').forEach(x=>x.onclick=()=>{state.theme=x.dataset.theme;save();applyTheme();render();});
  document.querySelectorAll('[data-letter]').forEach(x=>x.onclick=()=>chooseLetter(+x.dataset.letter));
  const answer=document.querySelector('#answer'); if(answer){answer.oninput=e=>{game.input=e.target.value;};answer.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submitClue();}};if(!game.answered){answer.focus();answer.setSelectionRange(answer.value.length,answer.value.length);}}
  applyTheme();
  if(game?.mode==='scramble'&&game?.letters.length===0&&!game.answered){game.letters=scrambleLetters(current().word);}
}
function action(a){
  if(['home','rankings','stats','learn','settings','profile','challenges','how','about'].includes(a)){state.page=a;save();render();return;}
  if(a==='login'){
    const n=document.querySelector('#name')?.value.trim();if(!n)return toast('Enter a callsign first.');
    const selectedRole=['player','admin'].includes(state.role)?state.role:'player';
    const cleanName=n.slice(0,18);
    if(selectedRole==='player'){
      const profile=JSON.parse(localStorage.getItem(PLAYER_STORE)||'[]').find(p=>p.name.toLowerCase()===cleanName.toLowerCase());
      state={...base,...state,name:cleanName,role:'player',page:'home'};
      if(profile){
        state.best=profile.score||0; state.solved=profile.solved||0; state.correct=profile.correct||0;
        state.streak=profile.streak||0; state.knowledge=profile.knowledge||0; state.games=profile.games||0;
      }
    }else{
      state={...base,...state,name:cleanName,role:'admin',page:'home'};
    }
    save();syncCurrentPlayer();render();toast('Welcome to WordWise.');
  }
  else if(a==='play')makeGame('clue'); else if(a==='scramble')makeGame('scramble'); else if(a==='daily')makeGame('daily'); else if(a==='learn'){state.page='learn';save();render();} else if(a==='challenges'){state.page='challenges';save();render();}
  else if(a==='submit')submitClue(); else if(a==='submit-scramble'){const item=current();if(!item)return;if(normalizeWord(game.input).length<normalizeWord(item.word).length)return toast('Use every letter before checking.');answerQuestion(game.input);}
  else if(a==='backspace')removeLetter(); else if(a==='hint')hint(); else if(a==='skip')skip(); else if(a==='pulse')pulse(); else if(a==='next')nextQuestion(); else if(a==='finish')finishGame(); else if(a==='newgame')makeGame(game?.mode||'clue');
  else if(a==='leave'){clearInterval(game?.timer);game=null;state.page='home';save();render();}
  else if(a==='toggle-theme'){state.theme=state.theme==='dark'?'light':'dark';save();render();}
  else if(a==='toggle-sound'){state.sound=!state.sound;save();render();}
  else if(a==='toggle-keyboard'){state.keyboard=!state.keyboard;save();render();}
  else if(a==='toggle-motion'){state.reducedMotion=!state.reducedMotion;save();applyTheme();render();}
  else if(a==='add-content'){
    if(state.role!=='admin')return;
    const title=document.querySelector('#content-title')?.value.trim(); const tag=document.querySelector('#content-tag')?.value.trim()||'General'; const text=document.querySelector('#content-text')?.value.trim();
    if(!title||!text)return toast('Add a title and learning content.');
    const list=JSON.parse(localStorage.getItem(CONTENT_STORE)||'[]'); list.push({title,tag,text}); localStorage.setItem(CONTENT_STORE,JSON.stringify(list)); render(); toast('Knowledge added for players.');
  }
  else if(a.startsWith('delete-content-')&&state.role==='admin'){
    const i=Number(a.split('-').pop()); const list=JSON.parse(localStorage.getItem(CONTENT_STORE)||'[]'); list.splice(i,1); localStorage.setItem(CONTENT_STORE,JSON.stringify(list)); render(); toast('Content removed.');
  }
  else if(a==='rename'){const n=prompt('New callsign',state.name);if(n?.trim()){state.name=n.trim().slice(0,18);save();render();}}
  else if(a==='reset'&&confirm('Reset local progress?')){state={...base,name:state.name,role:state.role,theme:state.theme,keyboard:state.keyboard,reducedMotion:state.reducedMotion};save();render();}
  else if(a==='signout'){clearInterval(game?.timer);game=null;state.name='';state.page='home';save();login();}
}
function applyTheme(){document.documentElement.dataset.theme=state.theme;document.documentElement.dataset.motion=state.reducedMotion?'reduced':'full';}
render();
