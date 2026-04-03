import { useState, useEffect, useRef } from "react";

// ── Constants ──────────────────────────────────────────────────
const ACTS=[{id:'act1',label:'Act 1',full:'Act 1 — Setup',color:'#4ade80'},{id:'act2a',label:'Act 2A',full:'Act 2A — Rising',color:'#fbbf24'},{id:'mid',label:'Midpoint',full:'Midpoint',color:'#f97316'},{id:'act2b',label:'Act 2B',full:'Act 2B — Dark Night',color:'#fb923c'},{id:'act3',label:'Act 3',full:'Act 3 — Resolution',color:'#a78bfa'}];
const WORLD_CATS=['Locations','History & Lore','Culture','Magic / Tech','Factions','Other'];
const CHAR_ROLES=['Protagonist','Antagonist','Supporting','Mentor','Love Interest','Other'];
const CH_STATUS=['Not started','Drafting','Drafted','Revised','Final'];
const S_COL={'Not started':'#64748b',Drafting:'#3b82f6',Drafted:'#f59e0b',Revised:'#8b5cf6',Final:'#22c55e'};
const REL_TYPES=[{id:'ally',label:'Ally',color:'#4ade80'},{id:'enemy',label:'Enemy',color:'#ef4444'},{id:'romantic',label:'Romantic',color:'#f472b6'},{id:'family',label:'Family',color:'#fbbf24'},{id:'mentor',label:'Mentor',color:'#60a5fa'},{id:'rival',label:'Rival',color:'#f97316'},{id:'other',label:'Other',color:'#94a3b8'}];
const CHAR_COLS={Protagonist:'#4ade80',Antagonist:'#ef4444',Supporting:'#fbbf24',Mentor:'#60a5fa','Love Interest':'#f472b6',Other:'#94a3b8'};
const THEME_PALS=['#ef4444','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899'];
const RES_TYPES=['Thought','Link','Image','Reference','Quote'];
const TEMPLATES=[
  {id:'blank',name:'Blank Canvas',icon:'◻',desc:'Start fresh — no pre-filled beats.',beats:[]},
  {id:'three_act',name:'Three-Act',icon:'◆',desc:'The classic beginning, middle, end.',beats:[
    {act:'act1',title:'Opening Image',description:"A snapshot of the hero's world before change.",tension:2},
    {act:'act1',title:'Set-Up',description:'Introduce the protagonist and their ordinary world.',tension:2},
    {act:'act1',title:'Inciting Incident',description:'The event that shatters the status quo.',tension:4},
    {act:'act1',title:'First Plot Point',description:'Protagonist commits to the journey — no turning back.',tension:5},
    {act:'act2a',title:'Rising Action',description:'Escalating challenges and complications.',tension:6},
    {act:'act2a',title:'Subplot',description:'A secondary story that mirrors the central theme.',tension:5},
    {act:'mid',title:'Midpoint',description:'Major revelation — protagonist becomes proactive.',tension:7},
    {act:'act2b',title:'Bad Guys Close In',description:'Allies fall, plans fail, stakes skyrocket.',tension:8},
    {act:'act2b',title:'All Is Lost',description:'The lowest point. Everything seems hopeless.',tension:10},
    {act:'act2b',title:'Dark Night of the Soul',description:'Internal reckoning. What does the protagonist truly need?',tension:9},
    {act:'act3',title:'Climax',description:'Final confrontation where all threads converge.',tension:10},
    {act:'act3',title:'Resolution',description:'New equilibrium. Show the changed world.',tension:3},
  ]},
  {id:'save_cat',name:'Save the Cat',icon:'🐱',desc:"Blake Snyder's 15-beat sheet.",beats:[
    {act:'act1',title:'Opening Image',description:'Visual that sets the tone and mood.',tension:2},
    {act:'act1',title:'Theme Stated',description:'Someone states what the story is really about.',tension:2},
    {act:'act1',title:'Set-Up',description:"Introduce the hero's world and what needs fixing.",tension:3},
    {act:'act1',title:'Catalyst',description:'Life-changing event that kicks off the story.',tension:4},
    {act:'act1',title:'Debate',description:"Hero resists. Should they cross the threshold?",tension:4},
    {act:'act2a',title:'Break into Two',description:'Hero leaves the old world, enters the new.',tension:5},
    {act:'act2a',title:'B Story',description:'Love story or mentor relationship carrying the theme.',tension:5},
    {act:'act2a',title:'Fun and Games',description:"The promise of the premise — why we came.",tension:5},
    {act:'mid',title:'Midpoint',description:'False victory or false defeat. Stakes raised.',tension:6},
    {act:'act2b',title:'Bad Guys Close In',description:'Team falls apart. Hero internalises the flaw.',tension:7},
    {act:'act2b',title:'All Is Lost',description:'The worst thing happens. A whiff of death.',tension:10},
    {act:'act2b',title:'Dark Night of the Soul',description:'How did it come to this?',tension:10},
    {act:'act3',title:'Break into Three',description:'A-story and B-story combine to crack the problem.',tension:7},
    {act:'act3',title:'Finale',description:"Hero storms the castle using everything they've learned.",tension:10},
    {act:'act3',title:'Final Image',description:'Opposite of Opening Image — proof of change.',tension:3},
  ]},
  {id:'heros_journey',name:"Hero's Journey",icon:'⚔',desc:"Campbell's 12-stage monomyth.",beats:[
    {act:'act1',title:'Ordinary World',description:"The hero's normal life before the adventure.",tension:2},
    {act:'act1',title:'Call to Adventure',description:'A challenge or quest is presented.',tension:3},
    {act:'act1',title:'Refusal of the Call',description:'The hero is reluctant or afraid.',tension:3},
    {act:'act1',title:'Meeting the Mentor',description:'The hero receives guidance or a gift.',tension:4},
    {act:'act2a',title:'Crossing the Threshold',description:'Hero commits — no going back.',tension:5},
    {act:'act2a',title:'Tests, Allies & Enemies',description:'The hero is tested and makes companions.',tension:6},
    {act:'act2a',title:'Approach to the Cave',description:'Hero nears the central ordeal.',tension:7},
    {act:'mid',title:'The Ordeal',description:'Greatest challenge — near death experience.',tension:9},
    {act:'act2b',title:'Reward',description:'Hero seizes the sword and survives.',tension:7},
    {act:'act2b',title:'The Road Back',description:'Hero begins the journey home, still in danger.',tension:8},
    {act:'act3',title:'Resurrection',description:'Hero is purified by a final ordeal.',tension:10},
    {act:'act3',title:'Return with the Elixir',description:'Hero returns transformed, with wisdom to share.',tension:4},
  ]},
  {id:'story_circle',name:'Story Circle',icon:'◎',desc:"Dan Harmon's 8-step transformation.",beats:[
    {act:'act1',title:'You — Comfort Zone',description:'A character in a zone of comfort.',tension:2},
    {act:'act1',title:'Need — Want Something',description:'They want or need something.',tension:3},
    {act:'act2a',title:'Go — Unfamiliar Situation',description:'They enter an unfamiliar situation.',tension:5},
    {act:'act2a',title:'Search — Adapt',description:'They adapt to their new situation.',tension:6},
    {act:'mid',title:'Find — Get What They Wanted',description:'They find what they were looking for.',tension:7},
    {act:'act2b',title:'Take — Pay the Price',description:'They pay a heavy price for it.',tension:9},
    {act:'act3',title:'Return — Back to Familiar',description:'They return to their familiar situation.',tension:7},
    {act:'act3',title:'Change — Having Changed',description:'They have fundamentally changed.',tension:4},
  ]},
  {id:'seven_point',name:'Seven-Point',icon:'◈',desc:"Dan Wells' story structure.",beats:[
    {act:'act1',title:'Hook',description:'Start opposite to the resolution.',tension:2},
    {act:'act1',title:'Plot Turn 1',description:'Hero is called to action.',tension:5},
    {act:'act2a',title:'Pinch Point 1',description:'Antagonist pressure — protagonist must act.',tension:7},
    {act:'mid',title:'Midpoint',description:'Hero moves from reactive to proactive.',tension:6},
    {act:'act2b',title:'Pinch Point 2',description:'More pressure — things seem hopeless.',tension:9},
    {act:'act2b',title:'Plot Turn 2',description:'Hero gains everything needed to win.',tension:7},
    {act:'act3',title:'Resolution',description:'Hero uses new power to resolve everything.',tension:10},
  ]},
];

const uid=()=>Math.random().toString(36).slice(2);
const todayKey=()=>new Date().toISOString().slice(0,10);
const stor={
  get:async k=>{try{const r=await window.storage.get(k);return r?JSON.parse(r.value):null;}catch{return null;}},
  set:async(k,v)=>{try{await window.storage.set(k,JSON.stringify(v));}catch{}},
};

// ── Styles ─────────────────────────────────────────────────────
const BG='#0d0d12',CARD='#181820',BOR='#25253a',GOLD='#e2c98a',MUT='#7878a0',ACC='#c9a84c';
const cs={background:CARD,border:`1px solid ${BOR}`,borderRadius:10,padding:16,marginBottom:12};
const IS={background:'#0e0e1a',border:`1px solid ${BOR}`,borderRadius:6,color:'#d4d4e8',padding:'9px 11px',width:'100%',fontFamily:'Georgia,serif',fontSize:14,outline:'none',boxSizing:'border-box',lineHeight:1.6};
const btnS=(c=ACC,tc='#0a0a10')=>({background:c,color:tc,border:'none',borderRadius:6,padding:'7px 15px',cursor:'pointer',fontFamily:'Georgia,serif',fontSize:13,fontWeight:'bold',whiteSpace:'nowrap'});
const ghostS={background:'none',border:`1px solid ${BOR}`,color:MUT,borderRadius:6,padding:'5px 9px',cursor:'pointer',fontSize:12,fontFamily:'Georgia,serif'};
const lblS={display:'block',color:MUT,fontSize:12,marginBottom:5,fontFamily:'Georgia,serif'};

export default function App() {
  // ── Profile state ─────────────────────────────────────────────
  const [profLoaded,setProfLoaded]=useState(false);
  const [profiles,setProfiles]=useState([]);
  const [profile,setProfile]=useState(null);
  const [newName,setNewName]=useState('');

  // ── Data state ────────────────────────────────────────────────
  const [tab,setTab]=useState('dashboard');
  const [novel,setNovelRaw]=useState({title:'',genre:'',logline:'',targetWords:80000});
  const [chars,setChars]=useState([]);
  const [plots,setPlots]=useState([]);
  const [world,setWorld]=useState([]);
  const [chapters,setChapters]=useState([]);
  const [timeline,setTimeline]=useState({});
  const [relations,setRelations]=useState([]);
  const [relPos,setRelPos]=useState({});
  const [daily,setDaily]=useState({});
  const [dailyInput,setDailyInput]=useState('');
  const [dailyGoal,setDailyGoal]=useState(500);
  const [themes,setThemes]=useState([]);
  const [research,setResearch]=useState([]);
  const [worldCat,setWorldCat]=useState('Locations');
  const [ai,setAi]=useState({open:false,prompt:'',response:'',loading:false});
  const [modal,setModal]=useState(null);
  const [form,setForm]=useState({});
  const [notif,setNotif]=useState(null);
  const [driveLoad,setDriveLoad]=useState(false);
  const [dataReady,setDataReady]=useState(false);
  const [beatInputs,setBeatInputs]=useState({});
  const [tmplModal,setTmplModal]=useState(false);
  const svgRef=useRef(null);

  // ── Profiles ──────────────────────────────────────────────────
  useEffect(()=>{(async()=>{
    const ps=await stor.get('np_profiles')||[];
    const cp=await stor.get('np_current');
    setProfiles(ps);
    if(cp){const f=ps.find(p=>p.id===cp);if(f)setProfile(f);}
    setProfLoaded(true);
  })();},[]);

  useEffect(()=>{
    if(!profile)return;
    setDataReady(false);
    (async()=>{
      const p=profile.id;
      const [n,c,pl,w,ch,tl,rl,rp,dy,th,rs]=await Promise.all([
        stor.get(`${p}_novel`),stor.get(`${p}_chars`),stor.get(`${p}_plots`),
        stor.get(`${p}_world`),stor.get(`${p}_chapters`),stor.get(`${p}_timeline`),
        stor.get(`${p}_relations`),stor.get(`${p}_relpos`),stor.get(`${p}_daily`),
        stor.get(`${p}_themes`),stor.get(`${p}_research`)
      ]);
      setNovelRaw(n||{title:'',genre:'',logline:'',targetWords:80000});
      setChars(c||[]);setPlots(pl||[]);setWorld(w||[]);setChapters(ch||[]);
      setTimeline(tl||{});setRelations(rl||[]);setRelPos(rp||{});
      setThemes(th||[]);setResearch(rs||[]);
      if(dy){setDaily(dy);const t=dy[todayKey()];if(t){setDailyInput(String(t.words));setDailyGoal(t.goal||500);}}
      else{setDaily({});setDailyInput('');}
      setDataReady(true);
    })();
  },[profile?.id]);

  const pickProfile=async p=>{setProfile(p);await stor.set('np_current',p.id);};
  const createProfile=async()=>{
    if(!newName.trim())return;
    const p={id:uid(),name:newName.trim(),created:new Date().toLocaleDateString('en-GB')};
    const updated=[...profiles,p];
    setProfiles(updated);await stor.set('np_profiles',updated);setNewName('');await pickProfile(p);
  };

  // ── Storage helpers ───────────────────────────────────────────
  const pfx=k=>profile?`${profile.id}_${k}`:k;
  const sv=(k,v)=>stor.set(pfx(k),v);
  const setNovel=p=>{const n={...novel,...p};setNovelRaw(n);sv('novel',n);};
  const upd=(setter,key)=>fn=>setter(prev=>{const next=typeof fn==='function'?fn(prev):fn;sv(key,next);return next;});
  const uC=upd(setChars,'chars'),uP=upd(setPlots,'plots'),uW=upd(setWorld,'world');
  const uCh=upd(setChapters,'chapters'),uTl=upd(setTimeline,'timeline');
  const uRl=upd(setRelations,'relations'),uRp=upd(setRelPos,'relpos');
  const uDy=upd(setDaily,'daily'),uTh=upd(setThemes,'themes'),uRs=upd(setResearch,'research');

  const toast=(msg,type='ok')=>{setNotif({msg,type});setTimeout(()=>setNotif(null),3500);};
  const openModal=(type,data,editing=false)=>{setModal({type,editing});setForm({...data});};
  const saveModal=()=>{
    const item=modal.editing?form:{...form,id:uid()};
    if(modal.type==='char')uC(p=>modal.editing?p.map(x=>x.id===item.id?item:x):[...p,item]);
    if(modal.type==='plot')uP(p=>modal.editing?p.map(x=>x.id===item.id?item:x):[...p,item]);
    if(modal.type==='world')uW(p=>modal.editing?p.map(x=>x.id===item.id?item:x):[...p,item]);
    if(modal.type==='chapter')uCh(p=>modal.editing?p.map(x=>x.id===item.id?item:x):[...p,item]);
    if(modal.type==='rel')uRl(p=>modal.editing?p.map(x=>x.id===item.id?item:x):[...p,item]);
    if(modal.type==='theme')uTh(p=>modal.editing?p.map(x=>x.id===item.id?item:x):[...p,item]);
    if(modal.type==='research')uRs(p=>modal.editing?p.map(x=>x.id===item.id?item:x):[...p,item]);
    setModal(null);
  };

  const applyTemplate=t=>{
    if(plots.length>0&&!window.confirm(`Replace your ${plots.length} existing plot points with "${t.name}"?`))return;
    uP(()=>t.beats.map(b=>({...b,id:uid(),tension:b.tension||5,themes:[]})));
    setTmplModal(false);
    if(t.beats.length)toast(`✓ Applied "${t.name}"`);
  };

  // ── Daily ─────────────────────────────────────────────────────
  const logDaily=()=>{const w=parseInt(dailyInput)||0,t=todayKey();uDy(prev=>({...prev,[t]:{words:w,goal:dailyGoal}}));toast(`Logged ${w.toLocaleString()} words!`);};
  const getStreak=()=>{let s=0;const d=new Date();for(let i=0;i<365;i++){const k=d.toISOString().slice(0,10);const e=daily[k];if(!e||e.words<(e.goal||500))break;s++;d.setDate(d.getDate()-1);}return s;};
  const last7=()=>Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const k=d.toISOString().slice(0,10);return{k,day:d.toLocaleDateString('en',{weekday:'short'}), ...(daily[k]||{words:0,goal:dailyGoal})};});

  // ── Timeline ──────────────────────────────────────────────────
  const addBeat=(laneId,actId)=>{const k=`${laneId}_${actId}`,val=(beatInputs[k]||'').trim();if(!val)return;uTl(p=>{const n={...p};if(!n[laneId])n[laneId]={};if(!n[laneId][actId])n[laneId][actId]=[];n[laneId][actId]=[...n[laneId][actId],{id:uid(),title:val}];return n;});setBeatInputs(p=>({...p,[k]:''}));};
  const removeBeat=(laneId,actId,beatId)=>uTl(p=>{const n={...p};if(n[laneId]?.[actId])n[laneId][actId]=n[laneId][actId].filter(b=>b.id!==beatId);return n;});

  // ── Relations drag ────────────────────────────────────────────
  const getPos=(charId,idx)=>relPos[charId]||(()=>{const total=Math.max(chars.length,1),angle=(idx/total)*Math.PI*2-Math.PI/2;return{x:300+150*Math.cos(angle),y:200+140*Math.sin(angle)};})();
  const onDragStart=(e,charId)=>{e.preventDefault();const svg=svgRef.current;if(!svg)return;const toSVG=(cx,cy)=>{const r=svg.getBoundingClientRect();return{x:(cx-r.left)*(600/r.width),y:(cy-r.top)*(400/r.height)};};const onMove=me=>{const{x,y}=toSVG(me.clientX,me.clientY);setRelPos(prev=>{const n={...prev,[charId]:{x:Math.max(30,Math.min(570,x)),y:Math.max(30,Math.min(370,y))}};stor.set(pfx('relpos'),n);return n;});};const onUp=()=>{window.removeEventListener('mousemove',onMove);window.removeEventListener('mouseup',onUp);};window.addEventListener('mousemove',onMove);window.addEventListener('mouseup',onUp);};

  // ── AI ────────────────────────────────────────────────────────
  const askAI=async()=>{
    if(!ai.prompt.trim()||ai.loading)return;
    setAi(s=>({...s,loading:true,response:''}));
    const ctx=`Novel:"${novel.title||'Untitled'}"|Genre:${novel.genre||'?'}|Logline:${novel.logline||'none'}\nChars:${chars.map(c=>`${c.name}(${c.role})`).join(',')||'none'}\nPlot:${plots.map(p=>p.title).join(',')||'none'}\nThemes:${themes.map(t=>t.name).join(',')||'none'}`;
    try{const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1000,system:`You are a creative writing coach. Context:\n${ctx}\nBe specific and inspiring.`,messages:[{role:'user',content:ai.prompt}]})});const d=await res.json();setAi(s=>({...s,loading:false,response:d.content?.filter(b=>b.type==='text').map(b=>b.text).join('')||''}));}
    catch{setAi(s=>({...s,loading:false,response:'⚠️ Could not reach AI.'}));}
  };

  const saveToDrive=async()=>{setDriveLoad(true);try{const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:500,mcp_servers:[{type:'url',url:'https://drive.mcp.claude.com/mcp',name:'gdrive'}],system:'Save to Google Drive.',messages:[{role:'user',content:`Create a Google Doc named "${novel.title||'My Novel'} — Plan" with: ${novel.title}`}]})});const d=await res.json();if(d.error)throw new Error();toast('✓ Saved to Drive!');}catch{toast('Google Drive not connected — use Export','warn');}setDriveLoad(false);};
  const exportFile=()=>{const b=new Blob([`# ${novel.title||'Untitled'}\n${novel.logline}`],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`${novel.title||'novel'}.txt`;a.click();toast('Downloaded!');};

  // ── UI helpers ────────────────────────────────────────────────
  const Field=({k:fk,label:lt,ta,sel,opts,optLabels,ph,type:tp,h})=>(
    <div style={{marginBottom:14}}>
      <label style={lblS}>{lt}</label>
      {ta
        ?<textarea style={{...IS,height:h||110,resize:'vertical'}} value={form[fk]||''} onChange={e=>setForm(f=>({...f,[fk]:e.target.value}))} placeholder={ph||''}/>
        :sel
          ?<select style={IS} value={form[fk]||opts?.[0]||''} onChange={e=>setForm(f=>({...f,[fk]:e.target.value}))}>{(opts||[]).map((o,i)=><option key={o} value={o}>{optLabels?optLabels[i]:o}</option>)}</select>
          :<input style={IS} type={tp||'text'} value={form[fk]||''} onChange={e=>setForm(f=>({...f,[fk]:e.target.value}))} placeholder={ph||''}/>}
    </div>
  );

  const ThemeChips=({itemThemes=[]})=>{const tagged=themes.filter(t=>(itemThemes||[]).includes(t.id));return tagged.length?<div style={{display:'flex',gap:4,flexWrap:'wrap',marginTop:7}}>{tagged.map(t=><span key={t.id} style={{background:t.color+'33',color:t.color,borderRadius:10,padding:'1px 8px',fontSize:10}}>{t.name}</span>)}</div>:null;};

  const ThemeSelect=({field='themes'})=>(
    <div style={{marginBottom:14}}>
      <label style={lblS}>Themes</label>
      {!themes.length?<div style={{color:MUT,fontSize:12}}>No themes yet — create them in 🎭 Themes tab.</div>
        :<div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:4}}>{themes.map(t=>{const sel=(form[field]||[]).includes(t.id);return<span key={t.id} onClick={()=>setForm(f=>({...f,[field]:sel?(f[field]||[]).filter(x=>x!==t.id):[...(f[field]||[]),t.id]}))} style={{background:sel?t.color+'44':t.color+'11',color:t.color,border:`1px solid ${t.color}${sel?'99':'33'}`,borderRadius:10,padding:'3px 10px',fontSize:12,cursor:'pointer',userSelect:'none'}}>{t.name}</span>})}</div>}
    </div>
  );

  // ── Screens ───────────────────────────────────────────────────
  if(!profLoaded)return<div style={{background:BG,height:'100vh',display:'flex',alignItems:'center',justifyContent:'center',color:GOLD,fontFamily:'Georgia,serif',fontSize:18}}>✦ Loading...</div>;

  if(!profile)return(
    <div style={{background:BG,height:'100vh',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'Georgia,serif',padding:20}}>
      <div style={{width:'100%',maxWidth:480}}>
        <div style={{textAlign:'center',marginBottom:32}}>
          <div style={{fontSize:40,color:GOLD,marginBottom:8}}>✦</div>
          <h1 style={{color:GOLD,fontSize:28,margin:'0 0 8px',letterSpacing:2}}>Novel Planner</h1>
          <p style={{color:MUT,margin:0,fontSize:14}}>Your creative writing companion</p>
        </div>
        {profiles.length>0&&(
          <div style={{marginBottom:24}}>
            <div style={{color:MUT,fontSize:11,textTransform:'uppercase',letterSpacing:1.5,marginBottom:12}}>Your Writing Profiles</div>
            {profiles.map(p=>(
              <div key={p.id} style={{...cs,display:'flex',alignItems:'center',gap:12,cursor:'pointer',marginBottom:8,transition:'border-color .2s'}} onClick={()=>pickProfile(p)}>
                <div style={{width:42,height:42,borderRadius:'50%',background:`${GOLD}22`,border:`2px solid ${GOLD}66`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,color:GOLD,flexShrink:0,fontWeight:'bold'}}>{p.name[0].toUpperCase()}</div>
                <div style={{flex:1}}>
                  <div style={{color:'#e2e2f2',fontWeight:'bold',fontSize:15}}>{p.name}</div>
                  <div style={{color:MUT,fontSize:11}}>Created {p.created}</div>
                </div>
                <div style={{color:GOLD,fontSize:16}}>→</div>
              </div>
            ))}
          </div>
        )}
        <div style={{...cs,marginBottom:0}}>
          <div style={{color:MUT,fontSize:11,textTransform:'uppercase',letterSpacing:1.5,marginBottom:12}}>{profiles.length?'New Profile':'Create Your First Profile'}</div>
          <div style={{display:'flex',gap:8}}>
            <input style={{...IS,flex:1}} placeholder="Your name or pen name..." value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&createProfile()} autoFocus/>
            <button style={btnS()} onClick={createProfile}>Start Writing →</button>
          </div>
        </div>
      </div>
    </div>
  );

  if(!dataReady)return<div style={{background:BG,height:'100vh',display:'flex',alignItems:'center',justifyContent:'center',color:GOLD,fontFamily:'Georgia,serif',fontSize:18}}>✦ Loading your story...</div>;

  const totalW=chapters.reduce((s,c)=>s+(parseInt(c.wordCount)||0),0);
  const prog=Math.min(100,Math.round((totalW/(novel.targetWords||80000))*100));
  const todayE=daily[todayKey()]||{words:0,goal:dailyGoal};
  const todayP=Math.min(100,Math.round((todayE.words/(todayE.goal||500))*100));
  const streak=getStreak(),days=last7();
  const maxDayW=Math.max(...days.map(d=>d.words||0),dailyGoal,100);
  const TABS=[['dashboard','⌂ Overview'],['plot','◆ Plot'],['timeline','⏱ Timeline'],['chars','◈ Characters'],['relations','◎ Relations'],['world','◉ World'],['chapters','◇ Chapters'],['themes','🎭 Themes'],['research','📌 Research']];

  return(
    <div style={{background:BG,height:'100vh',fontFamily:'Georgia,serif',color:'#d4d4e8',display:'flex',flexDirection:'column',overflow:'hidden'}}>
      {/* Header */}
      <div style={{borderBottom:`1px solid ${BOR}`,padding:'0 12px',display:'flex',alignItems:'stretch',background:CARD,height:46,flexShrink:0,gap:8}}>
        <div style={{color:GOLD,fontSize:14,fontWeight:'bold',display:'flex',alignItems:'center',paddingRight:12,borderRight:`1px solid ${BOR}`,whiteSpace:'nowrap',letterSpacing:1}}>✦ Novel Planner</div>
        <div style={{display:'flex',flex:1,overflowX:'auto'}}>
          {TABS.map(([id,l])=><button key={id} onClick={()=>setTab(id)} style={{background:'none',border:'none',borderBottom:tab===id?`2px solid ${GOLD}`:'2px solid transparent',color:tab===id?GOLD:MUT,padding:'0 9px',cursor:'pointer',fontSize:12,fontFamily:'Georgia,serif',whiteSpace:'nowrap'}}>{l}</button>)}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
          <div onClick={()=>{setProfile(null);stor.set('np_current',null);}} title="Switch profile" style={{width:28,height:28,borderRadius:'50%',background:`${GOLD}22`,border:`1px solid ${GOLD}66`,display:'flex',alignItems:'center',justifyContent:'center',color:GOLD,fontSize:13,cursor:'pointer',fontWeight:'bold'}}>{profile.name[0].toUpperCase()}</div>
          <button style={{...btnS('#6d28d9','#fff'),margin:'7px 0',fontSize:12,padding:'5px 12px'}} onClick={()=>setAi(s=>({...s,open:!s.open}))}>✦ AI</button>
        </div>
      </div>

      <div style={{flex:1,display:'flex',overflow:'hidden'}}>
        <div style={{flex:1,padding:16,overflowY:'auto'}}>

          {/* ── DASHBOARD ── */}
          {tab==='dashboard'&&<>
            <div style={cs}>
              <h3 style={{color:GOLD,margin:'0 0 12px',fontSize:14}}>✦ {profile.name}'s Novel</h3>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                <div style={{gridColumn:'1/-1'}}><label style={lblS}>Title</label><input style={{...IS,fontSize:18,fontWeight:'bold'}} value={novel.title} onChange={e=>setNovel({title:e.target.value})} placeholder="Untitled Novel..."/></div>
                <div><label style={lblS}>Genre</label><input style={IS} value={novel.genre} onChange={e=>setNovel({genre:e.target.value})} placeholder="Fantasy, Thriller..."/></div>
                <div><label style={lblS}>Target Words</label><input style={IS} type="number" value={novel.targetWords} onChange={e=>setNovel({targetWords:+e.target.value||80000})}/></div>
                <div style={{gridColumn:'1/-1'}}><label style={lblS}>Logline</label><textarea style={{...IS,height:60,resize:'none'}} value={novel.logline} onChange={e=>setNovel({logline:e.target.value})} placeholder="When [protagonist] must [goal], they discover [conflict]..."/></div>
              </div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8,marginBottom:12}}>
              {[['◈',chars.length,'Characters','chars'],['◆',plots.length,'Plot Points','plot'],['◉',world.length,'World Notes','world'],['◇',chapters.length,'Chapters','chapters']].map(([ic,v,l,t])=>(
                <div key={l} onClick={()=>setTab(t)} style={{...cs,marginBottom:0,textAlign:'center',padding:10,cursor:'pointer'}}>
                  <div style={{color:GOLD,fontSize:16}}>{ic}</div><div style={{fontSize:20,fontWeight:'bold',color:'#e2e2f2'}}>{v}</div><div style={{fontSize:10,color:MUT}}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{...cs,marginBottom:12}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:7}}><span style={{color:GOLD,fontSize:13}}>Total Progress</span><span style={{color:MUT,fontSize:12}}>{totalW.toLocaleString()} / {(novel.targetWords||80000).toLocaleString()}w</span></div>
              <div style={{background:BOR,borderRadius:4,height:8}}><div style={{background:`linear-gradient(90deg,${ACC},${GOLD})`,height:'100%',width:`${prog}%`,borderRadius:4,transition:'width .4s'}}/></div>
              <div style={{fontSize:11,color:MUT,textAlign:'right',marginTop:4}}>{prog}%</div>
            </div>
            <div style={cs}>
              <h3 style={{color:GOLD,margin:'0 0 12px',fontSize:14}}>✎ Daily Goal</h3>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:12}}>
                <div><label style={lblS}>Words written today</label><div style={{display:'flex',gap:6}}><input style={{...IS,flex:1}} type="number" value={dailyInput} onChange={e=>setDailyInput(e.target.value)} placeholder="0" onKeyDown={e=>e.key==='Enter'&&logDaily()}/><button style={{...btnS('#22c55e'),padding:'7px 12px'}} onClick={logDaily}>Log</button></div></div>
                <div><label style={lblS}>Daily goal</label><input style={IS} type="number" value={dailyGoal} onChange={e=>setDailyGoal(+e.target.value||500)}/></div>
              </div>
              <div style={{marginBottom:14}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}><span style={{color:'#d4d4e8',fontSize:13}}>Today: {(todayE.words||0).toLocaleString()} / {dailyGoal.toLocaleString()}w</span><span style={{color:streak>0?'#fbbf24':MUT,fontSize:13}}>🔥 {streak}-day streak</span></div>
                <div style={{background:BOR,borderRadius:4,height:10}}><div style={{background:todayP>=100?'#22c55e':'linear-gradient(90deg,#3b82f6,#60a5fa)',height:'100%',width:`${todayP}%`,borderRadius:4,transition:'width .4s'}}/></div>
                {todayP>=100&&<div style={{color:'#22c55e',fontSize:12,marginTop:4}}>✓ Goal reached today!</div>}
              </div>
              <div style={{display:'flex',alignItems:'flex-end',gap:5,height:72}}>
                {days.map(d=>{const barH=Math.max(4,Math.round((d.words/maxDayW)*56)),hit=d.words>=(d.goal||dailyGoal),isToday=d.k===todayKey();return(
                  <div key={d.k} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:3}}>
                    <div style={{fontSize:9,color:MUT,minHeight:12}}>{d.words>0?(d.words>=1000?Math.round(d.words/1000)+'k':d.words):''}</div>
                    <div style={{width:'100%',height:barH,background:hit?'#22c55e':isToday?'#3b82f6':BOR,borderRadius:'3px 3px 0 0'}}/>
                    <div style={{fontSize:9,color:isToday?GOLD:MUT}}>{d.day}</div>
                  </div>
                );})}
              </div>
            </div>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
              <button style={btnS('#22c55e')} onClick={saveToDrive} disabled={driveLoad}>{driveLoad?'⏳...':'☁ Save to Drive'}</button>
              <button style={ghostS} onClick={exportFile}>⬇ Export</button>
            </div>
          </>}

          {/* ── PLOT ── */}
          {tab==='plot'&&<>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
              <span style={{color:MUT,fontSize:13}}>{plots.length} plot points</span>
              <button style={btnS('#6d28d9','#fff')} onClick={()=>setTmplModal(true)}>📐 Choose Template</button>
            </div>
            {ACTS.map(act=>(
              <div key={act.id} style={{marginBottom:18}}>
                <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
                  <div style={{width:10,height:10,borderRadius:'50%',background:act.color,flexShrink:0}}/>
                  <span style={{color:act.color,fontWeight:'bold',fontSize:14}}>{act.full}</span>
                  <span style={{color:MUT,fontSize:12}}>({plots.filter(p=>p.act===act.id).length})</span>
                  <button style={{...ghostS,marginLeft:'auto',fontSize:11}} onClick={()=>openModal('plot',{act:act.id,title:'',description:'',tension:5,themes:[]})}>+ Add</button>
                </div>
                <div style={{paddingLeft:16,borderLeft:`2px solid ${act.color}44`}}>
                  {!plots.filter(p=>p.act===act.id).length&&<div style={{color:MUT,fontStyle:'italic',fontSize:13,padding:'6px 0'}}>No plot points yet...</div>}
                  {plots.filter(p=>p.act===act.id).map(pt=>(
                    <div key={pt.id} style={{...cs,display:'flex',gap:10}}>
                      <div style={{flex:1}}>
                        <div style={{color:'#e2e2f2',fontWeight:'bold',marginBottom:3}}>{pt.title}</div>
                        {pt.description&&<div style={{color:MUT,fontSize:13,lineHeight:1.6}}>{pt.description}</div>}
                        {pt.tension&&<div style={{marginTop:6,fontSize:11,color:act.color}}>Tension {'█'.repeat(pt.tension)}{'░'.repeat(10-pt.tension)} {pt.tension}/10</div>}
                        <ThemeChips itemThemes={pt.themes}/>
                      </div>
                      <div style={{display:'flex',flexDirection:'column',gap:4,flexShrink:0}}>
                        <button style={ghostS} onClick={()=>openModal('plot',pt,true)}>✎</button>
                        <button style={{...ghostS,color:'#ef4444'}} onClick={()=>uP(p=>p.filter(x=>x.id!==pt.id))}>✕</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>}

          {/* ── TIMELINE ── */}
          {tab==='timeline'&&<>
            <div style={{color:MUT,fontSize:13,marginBottom:12}}>Map beats across acts. Press Enter or + to add.</div>
            <div style={{overflowX:'auto'}}>
              <div style={{minWidth:680}}>
                <div style={{display:'grid',gridTemplateColumns:`130px repeat(${ACTS.length},1fr)`,gap:5,marginBottom:5}}>
                  <div/>
                  {ACTS.map(a=><div key={a.id} style={{padding:'7px 6px',borderRadius:6,background:a.color+'22',color:a.color,fontSize:12,fontWeight:'bold',textAlign:'center'}}>{a.label}</div>)}
                </div>
                {[{id:'__main__',name:'Main Plot',role:'Subplot'},...chars].map(lane=>(
                  <div key={lane.id} style={{display:'grid',gridTemplateColumns:`130px repeat(${ACTS.length},1fr)`,gap:5,marginBottom:5,alignItems:'start'}}>
                    <div style={{padding:'9px 8px',background:CARD,borderRadius:8,border:`1px solid ${BOR}`,minHeight:60}}>
                      <div style={{color:GOLD,fontSize:12,fontWeight:'bold',marginBottom:2}}>{lane.name}</div>
                      <div style={{color:MUT,fontSize:10,textTransform:'uppercase',letterSpacing:1}}>{lane.role}</div>
                    </div>
                    {ACTS.map(act=>{const beats=timeline[lane.id]?.[act.id]||[],bk=`${lane.id}_${act.id}`;return(
                      <div key={act.id} style={{background:CARD,border:`1px solid ${BOR}`,borderRadius:8,padding:7,minHeight:62}}>
                        {beats.map(b=><div key={b.id} style={{background:act.color+'20',border:`1px solid ${act.color}44`,borderRadius:5,padding:'3px 7px',marginBottom:4,display:'flex',justifyContent:'space-between',alignItems:'center',gap:4}}><span style={{color:'#d4d4e8',fontSize:11,flex:1,lineHeight:1.3}}>{b.title}</span><button style={{background:'none',border:'none',color:MUT,cursor:'pointer',fontSize:10,padding:0}} onClick={()=>removeBeat(lane.id,act.id,b.id)}>✕</button></div>)}
                        <div style={{display:'flex',gap:4,marginTop:beats.length?4:0}}>
                          <input style={{...IS,fontSize:11,padding:'3px 6px',flex:1}} placeholder="Add beat..." value={beatInputs[bk]||''} onChange={e=>setBeatInputs(p=>({...p,[bk]:e.target.value}))} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addBeat(lane.id,act.id);}}}/>
                          <button style={{background:act.color+'33',border:`1px solid ${act.color}55`,color:act.color,borderRadius:5,padding:'3px 8px',cursor:'pointer',fontSize:13}} onClick={()=>addBeat(lane.id,act.id)}>+</button>
                        </div>
                      </div>
                    );})}
                  </div>
                ))}
              </div>
            </div>
          </>}

          {/* ── CHARACTERS ── */}
          {tab==='chars'&&<>
            <div style={{display:'flex',justifyContent:'flex-end',marginBottom:12}}>
              <button style={btnS()} onClick={()=>openModal('char',{name:'',role:'Protagonist',goal:'',flaw:'',bio:'',arc:'',themes:[]})}>+ New Character</button>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(235px,1fr))',gap:12}}>
              {chars.map(c=>(
                <div key={c.id} style={{...cs,marginBottom:0}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                    <div><div style={{color:GOLD,fontWeight:'bold',fontSize:15}}>{c.name}</div><div style={{fontSize:10,color:ACC,textTransform:'uppercase',letterSpacing:1}}>{c.role}</div></div>
                    <div style={{display:'flex',gap:4}}><button style={ghostS} onClick={()=>openModal('char',c,true)}>✎</button><button style={{...ghostS,color:'#ef4444'}} onClick={()=>uC(p=>p.filter(x=>x.id!==c.id))}>✕</button></div>
                  </div>
                  {c.goal&&<div style={{fontSize:12,color:'#c4c4d8',marginBottom:3}}><span style={{color:MUT}}>Goal:</span> {c.goal}</div>}
                  {c.flaw&&<div style={{fontSize:12,color:'#c4c4d8',marginBottom:3}}><span style={{color:MUT}}>Flaw:</span> {c.flaw}</div>}
                  {c.arc&&<div style={{fontSize:12,color:'#c4c4d8',marginBottom:3}}><span style={{color:MUT}}>Arc:</span> {c.arc.slice(0,60)}{c.arc.length>60?'…':''}</div>}
                  {c.bio&&<div style={{fontSize:12,color:MUT,borderTop:`1px solid ${BOR}`,paddingTop:8,marginTop:8,lineHeight:1.5}}>{c.bio.slice(0,100)}{c.bio.length>100?'…':''}</div>}
                  <ThemeChips itemThemes={c.themes}/>
                </div>
              ))}
              {!chars.length&&<div style={{color:MUT,fontStyle:'italic',gridColumn:'1/-1',padding:'20px 0'}}>No characters yet!</div>}
            </div>
          </>}

          {/* ── RELATIONS ── */}
          {tab==='relations'&&<>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:10,alignItems:'center',flexWrap:'wrap',gap:8}}>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{REL_TYPES.map(rt=><div key={rt.id} style={{display:'flex',alignItems:'center',gap:4}}><div style={{width:16,height:2,background:rt.color,borderRadius:2}}/><span style={{color:MUT,fontSize:11}}>{rt.label}</span></div>)}</div>
              <button style={btnS()} onClick={()=>{if(chars.length<2){toast('Add 2+ characters first','warn');return;}openModal('rel',{from:chars[0].id,to:chars[1]?.id,type:'ally',label:''});}}>+ Add Relationship</button>
            </div>
            <div style={{background:CARD,border:`1px solid ${BOR}`,borderRadius:10,overflow:'hidden',marginBottom:12}}>
              <svg ref={svgRef} width="100%" viewBox="0 0 600 400" style={{display:'block',userSelect:'none'}}>
                <defs><pattern id="g" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M 30 0 L 0 0 0 30" fill="none" stroke="#ffffff08" strokeWidth="0.5"/></pattern></defs>
                <rect width="600" height="400" fill="url(#g)"/>
                {relations.map(rel=>{const fc=chars.find(c=>c.id===rel.from),tc=chars.find(c=>c.id===rel.to);if(!fc||!tc)return null;const fp=getPos(rel.from,chars.indexOf(fc)),tp=getPos(rel.to,chars.indexOf(tc)),rt=REL_TYPES.find(r=>r.id===rel.type)||REL_TYPES[0],mx=(fp.x+tp.x)/2,my=(fp.y+tp.y)/2;return(
                  <g key={rel.id}>
                    <line x1={fp.x} y1={fp.y} x2={tp.x} y2={tp.y} stroke={rt.color} strokeWidth={2} strokeOpacity={0.6}/>
                    <text x={mx} y={my-7} fill={rt.color} fontSize={9} textAnchor="middle" fontFamily="Georgia,serif">{rel.label||rt.label}</text>
                    <circle cx={mx} cy={my} r={7} fill={CARD} stroke={rt.color} strokeWidth={1} style={{cursor:'pointer'}} onClick={()=>uRl(p=>p.filter(r=>r.id!==rel.id))}/>
                    <text x={mx} y={my+4} fill={rt.color} fontSize={9} textAnchor="middle" style={{pointerEvents:'none'}}>✕</text>
                  </g>
                );})}
                {chars.map((c,idx)=>{const pos=getPos(c.id,idx),nc=CHAR_COLS[c.role]||'#94a3b8';return(
                  <g key={c.id} onMouseDown={e=>onDragStart(e,c.id)} style={{cursor:'grab'}}>
                    <circle cx={pos.x} cy={pos.y} r={30} fill={CARD} stroke={nc} strokeWidth={2}/>
                    <circle cx={pos.x} cy={pos.y} r={30} fill={nc} fillOpacity={0.12}/>
                    <text x={pos.x} y={pos.y+3} fill={nc} fontSize={10} textAnchor="middle" fontFamily="Georgia,serif" fontWeight="bold" style={{pointerEvents:'none'}}>{c.name.slice(0,10)}{c.name.length>10?'…':''}</text>
                    <text x={pos.x} y={pos.y+15} fill={MUT} fontSize={8} textAnchor="middle" style={{pointerEvents:'none'}}>{c.role}</text>
                  </g>
                );})}
                {!chars.length&&<text x={300} y={200} fill={MUT} fontSize={14} textAnchor="middle" fontFamily="Georgia,serif">Add characters first</text>}
              </svg>
            </div>
          </>}

          {/* ── WORLD ── */}
          {tab==='world'&&<>
            <div style={{display:'flex',gap:6,marginBottom:14,flexWrap:'wrap',alignItems:'center'}}>
              {WORLD_CATS.map(cat=><button key={cat} style={{...ghostS,color:worldCat===cat?GOLD:MUT,borderColor:worldCat===cat?GOLD:BOR,padding:'5px 11px'}} onClick={()=>setWorldCat(cat)}>{cat}</button>)}
              <button style={{...btnS(),marginLeft:'auto',fontSize:12,padding:'6px 13px'}} onClick={()=>openModal('world',{title:'',category:worldCat,notes:''})}>+ Add Note</button>
            </div>
            {world.filter(w=>w.category===worldCat).map(w=>(
              <div key={w.id} style={{...cs,display:'flex',gap:12}}>
                <div style={{flex:1}}><div style={{color:GOLD,fontWeight:'bold',marginBottom:6}}>{w.title}</div><div style={{color:'#c4c4d8',fontSize:13,whiteSpace:'pre-wrap',lineHeight:1.7}}>{w.notes}</div></div>
                <div style={{display:'flex',flexDirection:'column',gap:4,flexShrink:0}}><button style={ghostS} onClick={()=>openModal('world',w,true)}>✎</button><button style={{...ghostS,color:'#ef4444'}} onClick={()=>uW(p=>p.filter(x=>x.id!==w.id))}>✕</button></div>
              </div>
            ))}
            {!world.filter(w=>w.category===worldCat).length&&<div style={{color:MUT,fontStyle:'italic',padding:'20px 0'}}>No {worldCat} notes yet...</div>}
          </>}

          {/* ── CHAPTERS ── */}
          {tab==='chapters'&&<>
            <div style={{display:'flex',justifyContent:'flex-end',marginBottom:12}}>
              <button style={btnS()} onClick={()=>openModal('chapter',{title:'',pov:'',summary:'',wordCount:'',status:'Not started',themes:[]})}>+ New Chapter</button>
            </div>
            {chapters.map((c,i)=>(
              <div key={c.id} style={{...cs,display:'flex',gap:12,alignItems:'flex-start'}}>
                <div style={{color:MUT,fontSize:12,minWidth:32,paddingTop:3}}>Ch.{i+1}</div>
                <div style={{flex:1}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:3,flexWrap:'wrap'}}>
                    <span style={{color:'#e2e2f2',fontWeight:'bold'}}>{c.title||'Untitled'}</span>
                    <span style={{fontSize:11,background:S_COL[c.status]+'33',color:S_COL[c.status],padding:'2px 8px',borderRadius:10}}>{c.status}</span>
                    {c.pov&&<span style={{fontSize:11,color:MUT}}>POV: {c.pov}</span>}
                    {c.wordCount&&<span style={{fontSize:11,color:MUT}}>{parseInt(c.wordCount).toLocaleString()}w</span>}
                  </div>
                  {c.summary&&<div style={{fontSize:13,color:MUT,lineHeight:1.6}}>{c.summary}</div>}
                  <ThemeChips itemThemes={c.themes}/>
                </div>
                <div style={{display:'flex',gap:4,flexShrink:0}}><button style={ghostS} onClick={()=>openModal('chapter',c,true)}>✎</button><button style={{...ghostS,color:'#ef4444'}} onClick={()=>uCh(p=>p.filter(x=>x.id!==c.id))}>✕</button></div>
              </div>
            ))}
            {!chapters.length&&<div style={{color:MUT,fontStyle:'italic',padding:'20px 0'}}>No chapters yet!</div>}
          </>}

          {/* ── THEMES ── */}
          {tab==='themes'&&<>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
              <div style={{color:MUT,fontSize:13}}>Tag characters, plot points & chapters with themes. See where each theme lives.</div>
              <button style={btnS()} onClick={()=>openModal('theme',{name:'',description:'',color:THEME_PALS[themes.length%THEME_PALS.length]})}>+ New Theme</button>
            </div>
            {themes.map(th=>{
              const tC=chars.filter(c=>(c.themes||[]).includes(th.id));
              const tP=plots.filter(p=>(p.themes||[]).includes(th.id));
              const tCh=chapters.filter(c=>(c.themes||[]).includes(th.id));
              return(
                <div key={th.id} style={{...cs,borderLeft:`3px solid ${th.color}`}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:10}}>
                    <div><div style={{color:th.color,fontWeight:'bold',fontSize:16,marginBottom:3}}>{th.name}</div>{th.description&&<div style={{color:MUT,fontSize:13,lineHeight:1.5}}>{th.description}</div>}</div>
                    <div style={{display:'flex',gap:4,flexShrink:0}}><button style={ghostS} onClick={()=>openModal('theme',th,true)}>✎</button><button style={{...ghostS,color:'#ef4444'}} onClick={()=>uTh(p=>p.filter(x=>x.id!==th.id))}>✕</button></div>
                  </div>
                  <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
                    {[['Characters',tC,'name'],['Plot Points',tP,'title'],['Chapters',tCh,'title']].map(([lbl,items,field])=>(
                      <div key={lbl}>
                        <div style={{fontSize:11,color:MUT,marginBottom:5,textTransform:'uppercase',letterSpacing:1}}>{lbl} ({items.length})</div>
                        {items.map(item=><div key={item.id} style={{background:th.color+'11',border:`1px solid ${th.color}33`,borderRadius:5,padding:'3px 8px',marginBottom:4,fontSize:12,color:'#d4d4e8'}}>{item[field]||'Untitled'}</div>)}
                        {!items.length&&<div style={{color:MUT,fontSize:12,fontStyle:'italic'}}>None tagged</div>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {!themes.length&&<div style={{color:MUT,fontStyle:'italic',padding:'20px 0'}}>No themes yet — what is your story really about?</div>}
          </>}

          {/* ── RESEARCH ── */}
          {tab==='research'&&<>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
              <div style={{color:MUT,fontSize:13}}>Images, links, references & rough thoughts.</div>
              <button style={btnS()} onClick={()=>openModal('research',{type:'Thought',title:'',content:'',notes:''})}>+ Add Card</button>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(215px,1fr))',gap:12}}>
              {research.map(r=>{
                const tc={Thought:'#a78bfa',Link:'#3b82f6',Image:'#22c55e',Reference:'#f59e0b',Quote:'#f472b6'}[r.type]||MUT;
                return(
                  <div key={r.id} style={{...cs,marginBottom:0,display:'flex',flexDirection:'column',gap:8}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                      <div><span style={{fontSize:10,background:tc+'22',color:tc,borderRadius:10,padding:'2px 8px',textTransform:'uppercase',letterSpacing:1}}>{r.type}</span><div style={{color:GOLD,fontWeight:'bold',marginTop:6,fontSize:13}}>{r.title||'Untitled'}</div></div>
                      <div style={{display:'flex',gap:4,flexShrink:0,marginLeft:6}}><button style={ghostS} onClick={()=>openModal('research',r,true)}>✎</button><button style={{...ghostS,color:'#ef4444'}} onClick={()=>uRs(p=>p.filter(x=>x.id!==r.id))}>✕</button></div>
                    </div>
                    {r.type==='Image'&&r.content&&<img src={r.content} alt={r.title} style={{width:'100%',borderRadius:6,objectFit:'cover',maxHeight:150}} onError={e=>{e.target.style.display='none';}}/>}
                    {r.type==='Link'&&r.content&&<a href={r.content} target="_blank" rel="noopener noreferrer" style={{color:'#60a5fa',fontSize:12,wordBreak:'break-all',textDecoration:'none',lineHeight:1.5}}>🔗 {r.content.slice(0,55)}{r.content.length>55?'…':''}</a>}
                    {r.type==='Quote'&&r.content&&<div style={{borderLeft:`3px solid ${tc}`,paddingLeft:10,color:'#c4c4d8',fontSize:13,fontStyle:'italic',lineHeight:1.7}}>{r.content}</div>}
                    {(r.type==='Thought'||r.type==='Reference')&&r.content&&<div style={{color:'#c4c4d8',fontSize:13,lineHeight:1.7}}>{r.content}</div>}
                    {r.notes&&<div style={{color:MUT,fontSize:12,borderTop:`1px solid ${BOR}`,paddingTop:8,lineHeight:1.5}}>{r.notes}</div>}
                  </div>
                );
              })}
              {!research.length&&<div style={{color:MUT,fontStyle:'italic',gridColumn:'1/-1',padding:'20px 0'}}>No research cards yet. Collect images, links, quotes and ideas here.</div>}
            </div>
          </>}
        </div>

        {/* AI Panel */}
        {ai.open&&(
          <div style={{width:270,borderLeft:`1px solid ${BOR}`,background:CARD,display:'flex',flexDirection:'column',flexShrink:0}}>
            <div style={{padding:'11px 14px',borderBottom:`1px solid ${BOR}`,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{color:'#a78bfa',fontWeight:'bold',fontSize:13}}>✦ AI Coach</span>
              <button style={{...ghostS,padding:'2px 7px'}} onClick={()=>setAi(s=>({...s,open:false}))}>✕</button>
            </div>
            <div style={{flex:1,overflowY:'auto',padding:12}}>
              {!ai.response&&!ai.loading&&<div style={{color:MUT,fontSize:12,lineHeight:1.9}}>Try:<br/>• "Spot gaps in my timeline"<br/>• "What themes am I building?"<br/>• "Help develop my antagonist"<br/>• "Suggest a midpoint twist"<br/>• "What research should I do?"</div>}
              {ai.loading&&<div style={{color:'#a78bfa',fontSize:13}}>✦ Thinking...</div>}
              {ai.response&&<div style={{background:'#12122a',borderRadius:8,padding:12,fontSize:13,color:'#c4c4e8',lineHeight:1.75,whiteSpace:'pre-wrap'}}>{ai.response}</div>}
            </div>
            {ai.response&&<div style={{padding:'0 10px 6px'}}><button style={{...ghostS,width:'100%'}} onClick={()=>setAi(s=>({...s,response:'',prompt:''}))}>Clear</button></div>}
            <div style={{padding:10,borderTop:`1px solid ${BOR}`}}>
              <textarea style={{...IS,height:66,resize:'none',marginBottom:8,fontSize:12}} placeholder="Ask... (↵ to send)" value={ai.prompt} onChange={e=>setAi(s=>({...s,prompt:e.target.value}))} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();askAI();}}}/>
              <button style={{...btnS('#6d28d9','#fff'),width:'100%'}} onClick={askAI} disabled={ai.loading}>{ai.loading?'Thinking...':'Ask (↵)'}</button>
            </div>
          </div>
        )}
      </div>

      {/* ── MODAL ── */}
      {modal&&(
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.82)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:998,padding:20}} onClick={()=>setModal(null)}>
          <div style={{background:CARD,border:`1px solid ${BOR}`,borderRadius:14,padding:26,width:'100%',maxWidth:500,maxHeight:'92vh',overflowY:'auto',position:'relative'}} onClick={e=>e.stopPropagation()}>
            <h3 style={{color:GOLD,margin:'0 0 20px',fontSize:15}}>{modal.editing?'Edit':'New'} {{char:'Character',plot:'Plot Point',world:'World Note',chapter:'Chapter',rel:'Relationship',theme:'Theme',research:'Research Card'}[modal.type]}</h3>

            {modal.type==='char'&&<>
              <Field k="name" label="Name" ph="Character name"/>
              <Field k="role" label="Role" sel opts={CHAR_ROLES}/>
              <Field k="goal" label="Goal / Want" ph="What do they desperately want?"/>
              <Field k="flaw" label="Flaw / Fear" ph="What holds them back or haunts them?"/>
              <Field k="bio" label="Background" ta h={120} ph="Backstory, appearance, personality, history..."/>
              <Field k="arc" label="Character Arc" ta h={90} ph="How do they change by the end of the novel?"/>
              <ThemeSelect/>
            </>}

            {modal.type==='plot'&&<>
              <Field k="title" label="Plot Point Title" ph="e.g. The Inciting Incident"/>
              <Field k="act" label="Act" sel opts={ACTS.map(a=>a.id)} optLabels={ACTS.map(a=>a.full)}/>
              <Field k="description" label="What happens?" ta h={130} ph="Describe the scene or event. What changes? Why does it matter to the story?"/>
              <div style={{marginBottom:14}}><label style={lblS}>Tension: {form.tension||5}/10</label><input type="range" min={1} max={10} value={form.tension||5} onChange={e=>setForm(f=>({...f,tension:+e.target.value}))} style={{width:'100%',accentColor:ACC}}/></div>
              <ThemeSelect/>
            </>}

            {modal.type==='world'&&<>
              <Field k="title" label="Title" ph="e.g. The Shattered Kingdoms"/>
              <Field k="category" label="Category" sel opts={WORLD_CATS}/>
              <Field k="notes" label="Notes" ta h={180} ph="Details, history, rules, sensory details, lore, myths... write freely."/>
            </>}

            {modal.type==='chapter'&&<>
              <Field k="title" label="Chapter Title" ph="e.g. Into the Dark"/>
              <Field k="status" label="Status" sel opts={CH_STATUS}/>
              <Field k="pov" label="POV Character" ph="Whose perspective is this chapter told from?"/>
              <Field k="summary" label="Summary" ta h={130} ph="What happens in this chapter? What changes for the protagonist? What's the emotional arc?"/>
              <Field k="wordCount" label="Word Count" type="number" ph="0"/>
              <ThemeSelect/>
            </>}

            {modal.type==='rel'&&chars.length>=2&&<>
              <Field k="from" label="From Character" sel opts={chars.map(c=>c.id)} optLabels={chars.map(c=>c.name)}/>
              <Field k="to" label="To Character" sel opts={chars.map(c=>c.id)} optLabels={chars.map(c=>c.name)}/>
              <Field k="type" label="Relationship Type" sel opts={REL_TYPES.map(r=>r.id)} optLabels={REL_TYPES.map(r=>r.label)}/>
              <Field k="label" label="Description (optional)" ph='"Sworn enemies since childhood..."'/>
            </>}

            {modal.type==='theme'&&<>
              <Field k="name" label="Theme Name" ph="e.g. Redemption, Identity, Grief, Power..."/>
              <Field k="description" label="Description" ta h={100} ph="How does this theme manifest in your story? What question does it ask?"/>
              <div style={{marginBottom:14}}><label style={lblS}>Colour</label><div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:6}}>{THEME_PALS.map(c=><div key={c} onClick={()=>setForm(f=>({...f,color:c}))} style={{width:30,height:30,borderRadius:'50%',background:c,cursor:'pointer',border:form.color===c?'3px solid #fff':'3px solid transparent',boxSizing:'border-box',transition:'border .15s'}}/>)}</div></div>
            </>}

            {modal.type==='research'&&<>
              <Field k="type" label="Card Type" sel opts={RES_TYPES}/>
              <Field k="title" label="Title" ph="Short label for this card"/>
              <Field k="content" label={form.type==='Image'?'Image URL':form.type==='Link'?'URL':'Content'} ta={form.type!=='Image'&&form.type!=='Link'} h={form.type==='Thought'||form.type==='Reference'?140:80} ph={form.type==='Image'?'https://example.com/image.jpg':form.type==='Link'?'https://...':'Write your thoughts, reference, or quote here...'}/>
              <Field k="notes" label="Notes (optional)" ta h={80} ph="Additional context, your reaction, why this matters..."/>
            </>}

            <div style={{display:'flex',gap:8,justifyContent:'flex-end',marginTop:6,paddingTop:14,borderTop:`1px solid ${BOR}`}}>
              <button style={ghostS} onClick={()=>setModal(null)}>Cancel</button>
              <button style={btnS()} onClick={saveModal}>{modal.editing?'Save Changes':'Add'}</button>
            </div>
          </div>
        </div>
      )}

      {/* ── TEMPLATE MODAL ── */}
      {tmplModal&&(
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.85)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:998,padding:20}} onClick={()=>setTmplModal(false)}>
          <div style={{background:CARD,border:`1px solid ${BOR}`,borderRadius:14,padding:24,width:'100%',maxWidth:580,maxHeight:'90vh',overflowY:'auto'}} onClick={e=>e.stopPropagation()}>
            <h3 style={{color:GOLD,margin:'0 0 6px',fontSize:15}}>📐 Choose a Plot Structure Template</h3>
            <p style={{color:MUT,fontSize:13,margin:'0 0 20px',lineHeight:1.6}}>Pick a framework to pre-fill your plot beats. You can edit any beat after applying.</p>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
              {TEMPLATES.map(t=>(
                <div key={t.id} style={{...cs,marginBottom:0,cursor:'pointer'}} onClick={()=>applyTemplate(t)}>
                  <div style={{fontSize:24,marginBottom:8}}>{t.icon}</div>
                  <div style={{color:GOLD,fontWeight:'bold',fontSize:14,marginBottom:4}}>{t.name}</div>
                  <div style={{color:MUT,fontSize:12,lineHeight:1.5,marginBottom:8}}>{t.desc}</div>
                  <div style={{color:ACC,fontSize:11}}>{t.beats.length?`${t.beats.length} beats`:'Blank canvas'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {notif&&<div style={{position:'fixed',bottom:20,left:'50%',transform:'translateX(-50%)',background:notif.type==='warn'?'#3b1a00':'#052e16',color:notif.type==='warn'?'#fbbf24':'#4ade80',padding:'10px 20px',borderRadius:8,fontSize:13,zIndex:2000,border:`1px solid ${notif.type==='warn'?'#d97706':'#16a34a'}`,boxShadow:'0 4px 24px rgba(0,0,0,.5)',maxWidth:'80vw',textAlign:'center'}}>{notif.msg}</div>}
    </div>
  );
}
