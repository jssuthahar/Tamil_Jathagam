/* Jathagam calculator page: chart, questions and answers, PDF, Tamil/English. MIT License. */
(function () {
"use strict";
const PLACES=[["Chennai", 13.0827, 80.2707], ["Madurai", 9.9252, 78.1198], ["Coimbatore", 11.0168, 76.9558], ["Tiruchirappalli", 10.7905, 78.7047], ["Salem", 11.6643, 78.146], ["Tirunelveli", 8.7139, 77.7567], ["Thanjavur", 10.787, 79.1378], ["Pudukkottai", 10.3797, 78.8205], ["Vellore", 12.9165, 79.1325], ["Erode", 11.341, 77.7172], ["Tiruppur", 11.1085, 77.3411], ["Thoothukudi", 8.7642, 78.1348], ["Dindigul", 10.3673, 77.9803], ["Karur", 10.9601, 78.0766], ["Kanchipuram", 12.8342, 79.7036], ["Kumbakonam", 10.9617, 79.3881], ["Nagercoil", 8.1833, 77.4119], ["Kanyakumari", 8.0883, 77.5385], ["Sivakasi", 9.4533, 77.8024], ["Virudhunagar", 9.568, 77.9624], ["Ramanathapuram", 9.3639, 78.8395], ["Sivaganga", 9.8433, 78.4809], ["Karaikudi", 10.0735, 78.7732], ["Nagapattinam", 10.7672, 79.8449], ["Tiruvarur", 10.7661, 79.6344], ["Mayiladuthurai", 11.1018, 79.6521], ["Cuddalore", 11.748, 79.7714], ["Villupuram", 11.9401, 79.4861], ["Tiruvannamalai", 12.2253, 79.0747], ["Namakkal", 11.2189, 78.1674], ["Krishnagiri", 12.5186, 78.2137], ["Dharmapuri", 12.1211, 78.1582], ["Hosur", 12.7409, 77.8253], ["Ooty", 11.4102, 76.695], ["Theni", 10.0104, 77.4768], ["Perambalur", 11.232, 78.8806], ["Ariyalur", 11.1401, 79.0786], ["Puducherry", 11.9416, 79.8083], ["Kallakurichi", 11.7376, 78.9597], ["Tenkasi", 8.9594, 77.3152], ["Chengalpattu", 12.6819, 79.9888], ["Tiruvallur", 13.1231, 79.912], ["Ranipet", 12.9273, 79.3333], ["Tirupattur", 12.4955, 78.573], ["Bengaluru", 12.9716, 77.5946], ["Mumbai", 19.076, 72.8777], ["Delhi", 28.6139, 77.209], ["Hyderabad", 17.385, 78.4867], ["Kolkata", 22.5726, 88.3639], ["Thiruvananthapuram", 8.5241, 76.9366], ["Kochi", 9.9312, 76.2673], ["Mysuru", 12.2958, 76.6394], ["Tirupati", 13.6288, 79.4192], ["Pune", 18.5204, 73.8567], ["Colombo", 6.9271, 79.8612], ["Jaffna", 9.6615, 80.0255], ["Singapore", 1.3521, 103.8198], ["Kuala Lumpur", 3.139, 101.6869]];
const ZONE8=["Singapore","Kuala Lumpur"];
const J=window.Jathagam,PR=window.JathagamPredict;
const $=(id)=>document.getElementById(id);
const esc=(s)=>String(s).replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const L=()=>document.documentElement.lang==="en"?"en":"ta";
const RASI_EN=["Mesham","Rishabam","Mithunam","Kadagam","Simmam","Kanni","Thulam","Viruchigam","Dhanusu","Makaram","Kumbam","Meenam"];
const RASI_WEST=["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const PEN={Sun:"Sun",Moon:"Moon",Mars:"Mars",Mercury:"Mercury",Jupiter:"Jupiter",Venus:"Venus",Saturn:"Saturn",Rahu:"Rahu",Ketu:"Ketu",Lagna:"Lagna"};
const PSHORT_EN={Sun:"Su",Moon:"Mo",Mars:"Ma",Mercury:"Me",Jupiter:"Ju",Venus:"Ve",Saturn:"Sa",Rahu:"Ra",Ketu:"Ke",Lagna:"Asc"};
const DIG_EN={"உச்சம்":"exalted","நீசம்":"debilitated","ஆட்சி":"own sign","நட்பு":"friendly","பகை":"enemy","சமம்":"neutral","":""};
const WK_TA=["ஞாயிற்றுக்கிழமை","திங்கட்கிழமை","செவ்வாய்க்கிழமை","புதன்கிழமை","வியாழக்கிழமை","வெள்ளிக்கிழமை","சனிக்கிழமை"],WK_EN=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const MON={ta:["ஜன","பிப்","மார்","ஏப்","மே","ஜூன்","ஜூலை","ஆக","செப்","அக்","நவ","டிச"],en:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]};
const td=(s)=>{const [y,m,d]=s.split("-");return `${+d} ${MON[L()][m-1]} ${y}`};
const my=(s)=>{const [y,m]=s.split("-");return `${MON[L()][m-1]} ${y}`};
const rasi=(i)=>L()==="en"?RASI_EN[i]:J.RASI_TA[i];
const pl=(p)=>L()==="en"?PEN[p]:J.PTA[p]||"லக்னம்";
const nak=(i)=>L()==="en"?J.NAK_EN[i]:J.NAK_TA[i];
const T={
 ta:{rasi:"ராசி",navamsa:"நவாம்சம்",lagna:"லக்னம்",moonsign:"ராசி",star:"நட்சத்திரம், பாதம்",lagnaLord:"லக்னாதிபதி",rasiLord:"ராசியாதிபதி",nowDB:"இப்போதைய தசை–புக்தி",
  cap:"ராசி கட்டம் (D-1). மூலைவிட்டக் கோடு = லக்னம். (வ) = வக்ரம்.",sample:"மாதிரி ஜாதகம்: 14 மார்ச் 1998, காலை 6:45, மதுரை. உங்கள் விவரங்களைக் கொடுத்து கணிக்கவும்.",
  pan:["தமிழ் வருடம், மாதம்","கிழமை","திதி","நட்சத்திரம்","யோகம்","கரணம்","சூரிய உதயம்","உதயாதி நாழிகை","கணம், யோனி","ரஜ்ஜு","பிறப்பு தசை"],
  gh:["கிரகம்","ராசி","பாகை","நட்சத்திரம், பாதம்","பாவம்","நவாம்சம்","நிலை"],retro:"வக்ரம்",combust:"அஸ்தங்கம்",varg:"வர்கோத்தமம்",R:" (வ)",
  bh:["புக்தி","தொடக்கம்","முடிவு"],mh:["தசை","வருடம்","தொடக்கம்","முடிவு"],today:"இன்று",bhTitle:(d)=>d+" தசையின் புக்திகள்",
  now:(c)=>`<span class="tag">இன்று</span><b class="big">${c.dasa.ta} தசை, ${c.bhukti.ta} புக்தி</b><p style="margin:6px 0 0">தசை ${td(c.dasa.start)} முதல் ${td(c.dasa.end)} வரை; புக்தி ${td(c.bhukti.start)} முதல் ${td(c.bhukti.end)} வரை.</p>`,
  err1:"பிறந்த தேதியும் நேரமும் தேவை.",err2:"சரியான அட்சரேகை, தீர்க்கரேகை கொடுக்கவும்.",err3:"நேர மண்டலம் தேவை.",errC:"கணக்கிட முடியவில்லை: ",other:"வேறு ஊர் (அட்சரேகை/தீர்க்கரேகை)",
  copied:"நகலெடுக்கப்பட்டது.",forgot:"இந்தச் சாதனத்திலிருந்து விவரங்கள் அழிக்கப்பட்டன.",cusp:["பிறந்த நேரம் கவனம்","லக்னம் ராசி எல்லைக்கு அருகில் உள்ளது; சில நிமிடங்கள் மாறினால் லக்னம் மாறலாம். நேரத்தை உறுதிப்படுத்தவும்."],
  tone:["மிகச் சிறப்பு","நல்லது","கலப்பு","கவனம் தேவை"],
  area:{career:"தொழில், வேலை",finance:"பணம், வருமானம்",marriage:"திருமணம், உறவு",education:"கல்வி",property:"வீடு, வாகனம், சொத்து",children:"குழந்தைகள்",travel:"பயணம், வெளிநாடு",health:"உடல் நலம்"},
  ev:{marriage:"திருமணம் அல்லது முக்கியமான உறவு",career:"வேலை மாற்றம், பதவி உயர்வு அல்லது புதிய பொறுப்பு",property:"வீடு, நிலம் அல்லது வாகனம் வாங்குதல்",children:"குழந்தை பிறப்பு",travel:"வெளியூர்/வெளிநாடு பயணம் அல்லது இடமாற்றம்",education:"முக்கியமான தேர்வு வெற்றி அல்லது சேர்க்கை"},
  themes:{Sun:"அரசு, அதிகாரம், தந்தை, தன்னம்பிக்கை",Moon:"மனம், தாய், பயணம், மாற்றங்கள்",Mars:"முயற்சி, தைரியம், சொத்து, சகோதரர்",Mercury:"கல்வி, வணிகம், தகவல் தொடர்பு",Jupiter:"அறிவு, வளர்ச்சி, சுபகாரியம், குழந்தைகள்",Venus:"திருமணம், அன்பு, வசதி, வாகனம்",Saturn:"உழைப்பு, பொறுப்பு, தாமதம் பின் வெற்றி",Rahu:"திடீர் மாற்றம், வெளிநாடு, புதிய வாய்ப்புகள்",Ketu:"ஆன்மிகம், ஆராய்ச்சி, உள்நோக்கு"},
  chips:[["now","இப்போது எப்படி?"],["next12","அடுத்த 12 மாதம்"],["marriage","திருமணம் எப்போது?"],["career","வேலை, தொழில்"],["finance","பணம், வருமானம்"],["education","கல்வி"],["property","வீடு, சொத்து"],["children","குழந்தை பாக்கியம்"],["travel","வெளிநாடு வாய்ப்பு"],["health","உடல்நலம்"]],
  pastQ:(p,what)=>`<b>${my(p.start)} – ${my(p.end)}</b> (${J.PTA[p.D]} தசை, ${J.PTA[p.B]} புக்தி): ${what} நடந்ததா?`,
  goodPhase:(a)=>`${a} துறையில் நல்ல முன்னேற்றம்`,hardPhase:"சிரமமான அல்லது மெதுவான காலம்",yes:"ஆம்",no:"இல்லை",noPast:"சரிபார்க்க போதுமான கடந்த காலங்கள் இல்லை.",
  trust:(y,n)=>y>=2?`${n}-ல் ${y} ஒத்துப்போகின்றன: பிறந்த நேரம் சரியாக இருக்க வாய்ப்பு அதிகம்; கீழே உள்ள பலன்களை நம்பிக்கையுடன் படிக்கலாம்.`:y===1?`${n}-ல் 1 மட்டும் ஒத்துப்போகிறது: பலன்களை வழிகாட்டியாக மட்டும் கொள்ளுங்கள்.`:`எதுவும் ஒத்துப்போகவில்லை: பிறந்த நேரத்தை (சில நிமிடங்கள்) மீண்டும் சரிபாருங்கள்.`,
  unknownQ:"இந்தக் கேள்வி புரியவில்லை. கீழே உள்ள தலைப்புகளில் ஒன்றைத் தேர்வு செய்யுங்கள், அல்லது விரிவான பதிலுக்கு Claude agent-இடம் கேளுங்கள்.",
  windows:"வாய்ப்புள்ள காலங்கள்",nowP:"இப்போது",noWin:"அடுத்த 15 ஆண்டுகளில் தனியாகத் தெரியும் காலம் இல்லை; பொதுவாக நல்ல காலங்கள்:",
  period:(p)=>`${my(p.start)} – ${my(p.end)}: ${J.PTA[p.D]} தசை, ${J.PTA[p.B]} புக்தி`,
  ages:"(வயது ~",already:"இது ஏற்கனவே நடந்திருந்தால், இந்தக் காலங்கள் அந்தத் துறையில் வளர்ச்சியைக் குறிக்கும்.",
  disclaimer:"ஜோதிடம் ஒரு வழிகாட்டி மட்டுமே. உங்கள் முயற்சியும் முடிவுகளுமே முக்கியம்.",
  q:{now:"இப்போது எப்படி?",next12:"அடுத்த 12 மாதம் எப்படி?",marriage:"திருமணம் எப்போது?",career:"வேலை, தொழில் எப்படி?",finance:"பணம், வருமானம் எப்படி?",education:"கல்வி எப்படி?",property:"வீடு, சொத்து வாங்கும் வாய்ப்பு?",children:"குழந்தை பாக்கியம்?",travel:"வெளிநாடு வாய்ப்பு உண்டா?",health:"உடல்நலம் எப்படி?"},
  sevenL:(s,l,d)=>`7ம் இடம் ${s}; அதன் அதிபதி ${l} ${d}.`,tenL:(s,l,d)=>`10ம் இடம் ${s}; அதன் அதிபதி ${l} ${d}.`,in7:(x)=>`7ம் இடத்தில்: ${x}.`,in10:(x)=>`10ம் இடத்தில்: ${x}.`,
  inHouse:(h)=>`${h}ம் இடத்தில்`,chev:(s)=>`செவ்வாய் தோஷம்: ${s}.`,
  health:"உடல்நலத்தில் கவனம் தேவைப்படும் காலம்; நேரத்துக்கு உணவு, ஓய்வு, சிறு உடற்பயிற்சி உதவும். உடல்நலக் கேள்விகளுக்கு மருத்துவரை அணுகுங்கள்.",healthOk:"உடல்நலம் பொதுவாகச் சீராக இருக்கும் காலம். நல்ல பழக்கங்களைத் தொடருங்கள்.",
  sade:(s)=>`இன்றைய சனி: ${s}.`,themesL:"இந்த புக்தியின் கருப்பொருள்: ",strong:"வலுவான துறைகள்: ",
 },
 en:{rasi:"Rasi",navamsa:"Navamsa",lagna:"Lagna",moonsign:"Rasi (Moon sign)",star:"Nakshatra, pada",lagnaLord:"Lagna lord",rasiLord:"Rasi lord",nowDB:"Current dasa–bhukti",
  cap:"Rasi chart (D-1). Diagonal line = lagna. (R) = retrograde.",sample:"Sample chart: 14 March 1998, 6:45 AM, Madurai. Enter your details to calculate yours.",
  pan:["Tamil year, month","Weekday","Tithi","Nakshatra","Yoga","Karana","Sunrise","Udayadi nazhigai","Gana, yoni","Rajju","Dasa balance at birth"],
  gh:["Planet","Sign","Degree","Nakshatra, pada","House","Navamsa","Status"],retro:"retrograde",combust:"combust",varg:"vargottama",R:" (R)",
  bh:["Bhukti","Start","End"],mh:["Dasa","Years","Start","End"],today:"Today",bhTitle:(d)=>"Bhuktis of "+d+" dasa",
  now:(c)=>`<span class="tag">Today</span><b class="big">${PEN[c.dasa.lord]} dasa, ${PEN[c.bhukti.lord]} bhukti</b><p style="margin:6px 0 0">Dasa ${td(c.dasa.start)} to ${td(c.dasa.end)}; bhukti ${td(c.bhukti.start)} to ${td(c.bhukti.end)}.</p>`,
  err1:"Date and time of birth are needed.",err2:"Enter a valid latitude and longitude.",err3:"Time zone is needed.",errC:"Could not calculate: ",other:"Other place (latitude/longitude)",
  copied:"Copied.",forgot:"Your details were removed from this device.",cusp:["Check the birth time","The lagna is near a sign boundary; a few minutes' difference could change it. Please confirm the time."],
  tone:["Excellent","Good","Mixed","Take care"],
  area:{career:"career",finance:"money",marriage:"marriage and relationships",education:"education",property:"home, vehicle, property",children:"children",travel:"travel and abroad",health:"health"},
  ev:{marriage:"marriage or an important relationship",career:"a job change, promotion or new responsibility",property:"buying a house, land or vehicle",children:"the birth of a child",travel:"travel or moving to another place or abroad",education:"an important exam success or admission"},
  themes:{Sun:"government, authority, father, confidence",Moon:"mind, mother, travel, change",Mars:"effort, courage, property, siblings",Mercury:"studies, business, communication",Jupiter:"knowledge, growth, celebrations, children",Venus:"marriage, love, comforts, vehicles",Saturn:"hard work, responsibility, success after delay",Rahu:"sudden change, abroad, new openings",Ketu:"spirituality, research, inner focus"},
  chips:[["now","How is now?"],["next12","Next 12 months"],["marriage","When will I marry?"],["career","Job and career"],["finance","Money and income"],["education","Education"],["property","House and property"],["children","Children"],["travel","Going abroad"],["health","Health"]],
  pastQ:(p,what)=>`<b>${my(p.start)} – ${my(p.end)}</b> (${PEN[p.D]} dasa, ${PEN[p.B]} bhukti): did you see ${what}?`,
  goodPhase:(a)=>`good progress in ${a}`,hardPhase:"a difficult or slow phase",yes:"Yes",no:"No",noPast:"Not enough past periods to check yet.",
  trust:(y,n)=>y>=2?`${y} of ${n} match: the birth time is likely right, so you can read the answers below with confidence.`:y===1?`Only 1 of ${n} matches: treat the answers as general guidance.`:`None match: please re-check the birth time (a few minutes).`,
  unknownQ:"I could not understand that question. Pick one of the topics, or ask the Claude agent for a detailed answer.",
  windows:"Likely periods",nowP:"Now",noWin:"No single standout window in the next 15 years; generally good periods:",
  period:(p)=>`${my(p.start)} – ${my(p.end)}: ${PEN[p.D]} dasa, ${PEN[p.B]} bhukti`,
  ages:"(age ~",already:"If this has already happened, these periods point to growth in that area.",
  disclaimer:"Astrology is guidance only. Your own effort and choices matter most.",
  q:{now:"How is the present period?",next12:"How are the next 12 months?",marriage:"When will I get married?",career:"How is my career?",finance:"How is my money and income?",education:"How are my studies?",property:"When can I buy a house or property?",children:"When are children likely?",travel:"Is there a chance to go abroad?",health:"How is my health?"},
  sevenL:(s,l,d)=>`7th house is ${s}; its lord ${l} is ${d}.`,tenL:(s,l,d)=>`10th house is ${s}; its lord ${l} is ${d}.`,in7:(x)=>`In the 7th house: ${x}.`,in10:(x)=>`In the 10th house: ${x}.`,
  inHouse:(h)=>`in the ${h}th house`,chev:(s)=>`Chevvai dosham: ${s}.`,
  health:"A period to take care of health: regular meals, rest and light exercise help. For health concerns, please see a doctor.",healthOk:"Health is generally steady in this period. Keep up good habits.",
  sade:(s)=>`Saturn today: ${s}.`,themesL:"Themes of this bhukti: ",strong:"Strong areas: ",
 }};
const t=()=>T[L()];
const CHEV_EN={"இல்லை":"absent","உண்டு":"present","உண்டு, விதிவிலக்குகளால் குறைகிறது":"present, reduced by exceptions"};
const SANI_EN={"ஏழரைச் சனி (விரயச் சனி)":"sade sati (first phase)","ஏழரைச் சனி (ஜென்மச் சனி)":"sade sati (peak phase)","ஏழரைச் சனி (பாதச் சனி)":"sade sati (last phase)","அர்த்தாஷ்டமச் சனி":"ardhashtama sani (4th)","கண்டச் சனி":"kandaka sani (7th)","அஷ்டமச் சனி":"ashtama sani (8th)","ஏழரை/அஷ்டம சனி இல்லை":"no sade sati or ashtama sani"};
const chevTxt=(s)=>L()==="en"?CHEV_EN[s]||s:s, saniTxt=(s)=>L()==="en"?SANI_EN[s]||s:s;

const sel=$("place");
function fillPlaces(){const v=sel.value;sel.innerHTML=PLACES.map((p,i)=>`<option value="${i}">${esc(p[0])}</option>`).join("")+`<option value="x">${t().other}</option>`;if(v)sel.value=v}
sel.addEventListener("change",()=>{const p=PLACES[sel.value];if(p){$("lat").value=p[1];$("lon").value=p[2];$("tz").value=ZONE8.includes(p[0])?8:5.5}});
const GRID=[[11,0,1,2],[10,-1,-1,3],[9,-1,-1,4],[8,7,6,5]];
function kattam(el,r,key,title,lag){
  const cells={};for(const k in r.P){const x=r.P[k];(cells[x[key]]=cells[x[key]]||[]).push((L()==="en"?PEN[k]:x.ta)+(x.retro?t().R:""))}
  let h="",c=false;
  GRID.forEach((row,ri)=>row.forEach((s,ci)=>{if(s<0){if(!c){h+=`<div class="c"><b>${title}</b><span>${esc(r.input.name||"")}</span></div>`;c=true}return}
   h+=`<div class="h${s===lag?" lg":""}" style="grid-row:${ri+1};grid-column:${ci+1}"><small>${rasi(s)}</small><div class="p">${(cells[s]||[]).join("<br>")}</div></div>`}));
  el.innerHTML=h;
}
let last=null,periods=null,pastAns={};
function render(r){
  last=r;const x=t();
  kattam($("rasi"),r,"sign",x.rasi,r.lagna.sign);
  kattam($("nav"),r,"nav",x.navamsa,r.P.Lagna.nav);
  const cur=r.dasa.cur;
  $("facts").innerHTML=[[rasi(r.lagna.sign),x.lagna],[rasi(r.rasi.sign),x.moonsign],[nak(r.nakshatra.i)+" "+r.nakshatra.pada,x.star],[pl(r.lagna.lord),x.lagnaLord],[pl(r.rasi.lord),x.rasiLord],[cur.dasa?pl(cur.dasa.lord)+"–"+pl(cur.bhukti.lord):"-",x.nowDB]].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join("");
  const p=r.panchangam,wk=L()==="en"?WK_EN[WK_TA.indexOf(p.weekday)]||p.weekday:p.weekday;
  const vals=[`${p.year}, ${p.month} ${p.date}`,wk,p.paksha+" "+p.tithi,`${J.NAK_TA[r.nakshatra.i]} (${r.nakshatra.en}), ${r.nakshatra.pada}`,p.yoga,p.karana,p.sunrise,p.nazhigai,r.nakshatra.gana+", "+r.nakshatra.yoni,r.nakshatra.rajju,r.dasa.balance];
  $("pan").innerHTML=x.pan.map((a,i)=>`<tr><th>${a}</th><td>${esc(vals[i])}</td></tr>`).join("");
  const order=["Lagna","Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu"];
  $("gh").innerHTML=x.gh.map(h=>`<th>${h}</th>`).join("");
  $("gt").innerHTML=order.map(k=>{const q=r.P[k];const st=[L()==="en"?DIG_EN[q.dignity]:q.dignity,q.retro?x.retro:"",q.combust?x.combust:"",q.vargottama?x.varg:""].filter(Boolean).join(", ");
   return "<tr>"+[pl(k),rasi(q.sign),q.dms,nak(q.nak)+" "+q.pada,q.house,rasi(q.nav),st].map((v,i)=>`<td data-l="${x.gh[i]}"${i===2?' class="n"':""}>${esc(v)}</td>`).join("")+"</tr>"}).join("");
  $("bh").innerHTML=x.bh.map(h=>`<th>${h}</th>`).join("");$("mh").innerHTML=x.mh.map(h=>`<th>${h}</th>`).join("");
  if(cur.dasa){
   $("now").innerHTML=x.now(cur);$("bh-title").textContent=x.bhTitle(pl(cur.dasa.lord));
   $("bt").innerHTML=cur.dasa.bhuktis.map(b=>`<tr${b===cur.bhukti?' style="font-weight:600;color:var(--red)"':""}><td>${pl(b.lord)}</td><td class="n">${td(b.start)}</td><td class="n">${td(b.end)}</td></tr>`).join("");
  } else { $("now").innerHTML=""; $("bt").innerHTML=""; }
  $("md").innerHTML=r.dasa.list.map(m=>`<tr${m===cur.dasa?' style="font-weight:600;color:var(--red)"':""}><td>${pl(m.lord)}</td><td class="n">${m.years}</td><td class="n">${td(m.start)}</td><td class="n">${td(m.end)}</td></tr>`).join("");
  const d=r.doshas,tr=r.transits,en=L()==="en";
  const cards=en?[["Chevvai dosham: "+chevTxt(d.chevvai.status),"Mars from lagna, Moon and Venus: houses "+Object.values(d.chevvai.houses).join(", ")+(d.chevvai.exceptions.length?`. ${d.chevvai.exceptions.length} classical exception(s) apply.`:"")],
    ["Rahu–Ketu dosham: "+chevTxt(d.rahuKetu.status),d.rahuKetu.details.length?d.rahuKetu.details.length+" placement(s) in houses 1, 2, 7 or 8 from lagna or Moon.":"No Rahu or Ketu in houses 1, 2, 7, 8 from lagna or Moon."],
    ["Kala sarpa: "+chevTxt(d.kalaSarpa),"Whether all planets sit on one side of the Rahu–Ketu axis."],
    ["Punarphoo (Moon–Saturn): "+chevTxt(d.punarphoo),"May suggest patience in marriage matters; nothing to fear."],
    ["Saturn today: "+saniTxt(tr.sani),`Saturn in ${rasi(RASI_TA_IDX(tr.saturn))} (${tr.saturnFromMoon} from Moon), Jupiter in ${rasi(RASI_TA_IDX(tr.jupiter))} (${tr.jupiterFromMoon} from Moon); guru balam ${tr.guruBalam?"yes":"no"}.`]]
   :[["செவ்வாய் தோஷம்: "+d.chevvai.status,"செவ்வாய் இடம்: "+Object.entries(d.chevvai.houses).map(([k,v])=>k+" "+v).join(", ")+(d.chevvai.exceptions.length?". விதிவிலக்கு: "+d.chevvai.exceptions.join("; "):"")],
    ["ராகு–கேது தோஷம்: "+d.rahuKetu.status,d.rahuKetu.details.join("; ")||"லக்னம், சந்திரனிலிருந்து 1, 2, 7, 8ம் இடங்களில் ராகு-கேது இல்லை."],
    ["கால சர்ப்பம்: "+d.kalaSarpa,"எல்லா கிரகங்களும் ராகு-கேது அச்சின் ஒரு பக்கம் உள்ளனவா என்ற ஆய்வு."],
    ["புனர்பூ (சந்திரன்-சனி): "+d.punarphoo,"திருமண விஷயங்களில் நிதானத்தைக் குறிக்கலாம்; பயப்படத் தேவையில்லை."],
    ["இன்றைய சனி: "+tr.sani,`சனி ${tr.saturn} (ராசிக்கு ${tr.saturnFromMoon}), குரு ${tr.jupiter} (ராசிக்கு ${tr.jupiterFromMoon}); குரு பலம் ${tr.guruBalam?"உண்டு":"இல்லை"}.`]];
  $("dosh").innerHTML=cards.map(([a,b])=>`<div class="card"><span class="tag">${esc(a)}</span><p>${esc(b)}</p></div>`).join("")+(r.lagna.nearCusp?`<div class="card"><span class="tag">${x.cusp[0]}</span><p>${x.cusp[1]}</p></div>`:"");
  periods=PR.build(r,new Date());
  renderPast();renderChips();
  $("answers").innerHTML="";
}
const RASI_TA_IDX=(name)=>J.RASI_TA.indexOf(name);

// ---------- questions and answers ----------
function eventPhrase(p){const x=t();if(p.events.length)return x.ev[p.events[0]];
  const young={marriage:20,children:22,property:21,career:18};
  const top=Object.entries(p.areas).filter(([k])=>k!=="health"&&!(young[k]&&p.age<young[k])&&!(k==="education"&&p.age>=26)).sort((a,b)=>b[1]-a[1])[0][0];
  return p.total>=1?x.goodPhase(x.area[top]):x.hardPhase}
function renderPast(){
  const x=t(),past=(periods||[]).filter(p=>p.when==="past"&&p.age>=16);
  const pick=past.filter(p=>p.events.length).sort((a,b)=>b.total-a.total).slice(0,2);
  const extra=past.filter(p=>!pick.includes(p)).sort((a,b)=>Math.abs(b.total)-Math.abs(a.total));
  while(pick.length<3&&extra.length)pick.push(extra.shift());
  pick.sort((a,b)=>a.start<b.start?-1:1);
  if(!pick.length){$("past").innerHTML=`<p class="note">${x.noPast}</p>`;$("trust").hidden=true;return}
  $("past").innerHTML=pick.map((p,i)=>`<div class="pastq"><div>${x.pastQ(p,eventPhrase(p))}</div><div class="yn noprint"><button class="btn s" type="button" data-i="${p.start}" data-v="1" aria-pressed="${pastAns[p.start]===1}">${x.yes}</button><button class="btn s" type="button" data-i="${p.start}" data-v="0" aria-pressed="${pastAns[p.start]===0}">${x.no}</button></div></div>`).join("");
  $("past").dataset.n=pick.length;updateTrust();
}
$("past").addEventListener("click",(e)=>{const b=e.target.closest("button[data-i]");if(!b)return;pastAns[b.dataset.i]=+b.dataset.v;renderPast()});
function updateTrust(){const n=+$("past").dataset.n,vals=Object.values(pastAns);if(!vals.length){$("trust").hidden=true;return}
  const y=vals.filter(v=>v===1).length;$("trust").hidden=false;$("trust").textContent=t().trust(y,Math.max(vals.length,1))}
function renderChips(){$("chips").innerHTML=t().chips.map(([k,l])=>`<button type="button" data-k="${k}">${l}</button>`).join("")}
$("chips").addEventListener("click",(e)=>{const b=e.target.closest("button[data-k]");if(b)answer(b.dataset.k)});
const KW=[["marriage",/திருமண|கல்யாண|கணவ|மனைவி|வரன்|marri|wedding|spouse|husband|wife/i],["career",/வேலை|தொழில்|பதவி|உத்தியோக|job|career|work|promotion|business/i],["finance",/பணம்|வருமான|செல்வ|கடன்|money|income|wealth|finance|debt/i],["education",/கல்வி|படிப்பு|தேர்வு|educat|stud|exam|college/i],["property",/வீடு|சொத்து|நிலம்|வாகன|house|home|property|land|car|vehicle/i],["children",/குழந்தை|பிள்ளை|child|baby|kid/i],["travel",/வெளிநாடு|பயண|abroad|foreign|travel|visa|overseas/i],["health",/உடல்|ஆரோக்கிய|health/i],["next12",/அடுத்த|வருட|next|year|future|எதிர்கால/i],["now",/இப்போது|தற்போது|now|present|current/i]];
$("qf").addEventListener("submit",(e)=>{e.preventDefault();const q=$("q").value.trim();if(!q)return;const hit=KW.find(([,re])=>re.test(q));
  if(hit)answer(hit[0],q);else $("answers").insertAdjacentHTML("afterbegin",`<div class="ans"><h4>${esc(q)}</h4><p>${t().unknownQ}</p></div>`)});
function dign(p){const d=last.P[p].dignity;return L()==="en"?(DIG_EN[d]||"")+", "+t().inHouse(last.P[p].house):(d?d+", ":"")+t().inHouse(last.P[p].house)}
function li(p,extra){const x=t();return `<li><b>${x.period(p)}</b> ${x.ages}${Math.round(p.age)})${extra?": "+extra:""}</li>`}
function answer(k,qtext){
  if(!last||!periods)return;const x=t(),r=last,ls=r.lagna.sign,today=new Date();
  const fut=periods.filter(p=>p.when!=="past"),pres=periods.find(p=>p.when==="present");
  let body="";
  if(k==="now"||k==="next12"){
    const lim=new Date(today.getTime()+365*864e5).toISOString().slice(0,10);
    const ps=k==="now"?[pres].filter(Boolean):fut.filter(p=>p.start<=lim);
    body="<ul>"+ps.map(p=>{const top=Object.entries(p.areas).filter(([a,v])=>a!=="health"&&v>1.5).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([a])=>x.area[a]);
      return li(p,`<b>${x.tone[p.tone]}</b>. ${x.themesL}${x.themes[p.B]}.${top.length?" "+x.strong+top.join(", ")+".":""}${p.events.length?" "+p.events.map(e=>x.ev[e]).join("; ")+".":""}`)}).join("")+"</ul>";
    body+=`<p>${x.sade(saniTxt(r.transits.sani))}</p>`;
  } else if(k==="health"){
    const ps=fut.slice(0,4);
    body="<ul>"+ps.map(p=>li(p,p.areas.health<-1.5?x.health:x.healthOk)).join("")+"</ul>";
  } else {
    const ev=k==="finance"?null:k;
    let win=ev?fut.filter(p=>p.events.includes(ev)):[];
    if(!win.length){const best=fut.slice().sort((a,b)=>b.areas[k]-a.areas[k]).slice(0,3).sort((a,b)=>a.start<b.start?-1:1);body+=ev?`<p>${x.noWin}</p>`:"";win=best}
    body+=`<p><b>${x.windows}:</b></p><ul>`+win.slice(0,4).map(p=>li(p,`${x.tone[p.tone]}; ${x.themes[p.B]}`)).join("")+"</ul>";
    if(k==="marriage"){const s7=(ls+6)%12,l7=J.LORD[s7];const occ=Object.keys(r.P).filter(p=>p!=="Lagna"&&r.P[p].house===7).map(pl);
      body+=`<p>${x.sevenL(rasi(s7),pl(l7),dign(l7))}${occ.length?" "+x.in7(occ.join(", ")):""} ${x.chev(chevTxt(r.doshas.chevvai.status))}</p>`}
    if(k==="career"){const s10=(ls+9)%12,l10=J.LORD[s10];const occ=Object.keys(r.P).filter(p=>p!=="Lagna"&&r.P[p].house===10).map(pl);
      body+=`<p>${x.tenL(rasi(s10),pl(l10),dign(l10))}${occ.length?" "+x.in10(occ.join(", ")):""}</p>`}
    if(ev&&periods.some(p=>p.when==="past"&&p.events.includes(ev)))body+=`<p class="note">${x.already}</p>`;
    if(pres)body+=`<p><b>${x.nowP}:</b> ${x.period(pres)}: ${x.tone[pres.tone]}.</p>`;
  }
  body+=`<p class="note">${x.disclaimer}</p>`;
  $("answers").insertAdjacentHTML("afterbegin",`<div class="ans"><h4>${esc(qtext||x.q[k])}</h4>${body}</div>`);
  document.querySelectorAll("#chips button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k));
}

// ---------- form ----------
function readForm(){
  const x=t(),dv=$("date").value,tv=$("time").value,lat=parseFloat($("lat").value),lon=parseFloat($("lon").value),tz=parseFloat($("tz").value);
  if(!dv||!tv) return x.err1;
  if(!isFinite(lat)||!isFinite(lon)||Math.abs(lat)>66) return x.err2;
  if(!isFinite(tz)) return x.err3;
  const [y,m,d]=dv.split("-").map(Number),[hh,mm]=tv.split(":").map(Number);
  return {name:$("name").value.trim(),gender:$("gender").value,y,m,d,hh,mm,lat,lon,tz,place:sel.value};
}
let isSample=false;
function run(save){
  const o=readForm();
  if(typeof o==="string"){$("err").textContent=o;return}
  $("err").textContent="";
  try{ pastAns={}; render(J.compute(Object.assign({},o,{on:new Date()}))); }
  catch(e){ $("err").textContent=t().errC+e.message; return; }
  isSample=!save&&!saved; $("sample").textContent=isSample?t().sample:t().cap;
  if(save){try{localStorage.setItem("tj-last",JSON.stringify(o))}catch(e){}}
}
$("f").addEventListener("submit",(e)=>{e.preventDefault();run(true);$("rasi").scrollIntoView({behavior:"smooth",block:"start"})});
$("print").addEventListener("click",()=>{const old=document.title;const n=last&&last.input.name;document.title=(L()==="en"?"Jathagam":"ஜாதகம்")+(n?" - "+n:"");window.print();setTimeout(()=>{document.title=old},500)});
$("forget").addEventListener("click",()=>{try{localStorage.removeItem("tj-last")}catch(e){};$("copied").textContent=t().forgot});
$("copy").addEventListener("click",async()=>{if(!last)return;const r=last,c=r.dasa.cur,en=L()==="en";
  const txt=en?`${r.input.name?r.input.name+"'s ":""}jathagam: lagna ${rasi(r.lagna.sign)}, rasi ${rasi(r.rasi.sign)}, nakshatra ${nak(r.nakshatra.i)} pada ${r.nakshatra.pada}.${c.dasa?" Now "+PEN[c.dasa.lord]+" dasa, "+PEN[c.bhukti.lord]+" bhukti.":""} Chevvai dosham: ${chevTxt(r.doshas.chevvai.status)}. https://jssuthahar.github.io/Tamil_Jathagam/jathagam/`
   :`${r.input.name?r.input.name+" ":""}ஜாதகம்: லக்னம் ${r.lagna.ta}, ராசி ${r.rasi.ta}, நட்சத்திரம் ${r.nakshatra.ta} ${r.nakshatra.pada}ம் பாதம். இப்போது ${c.dasa?c.dasa.ta+" தசை, "+c.bhukti.ta+" புக்தி":""}. செவ்வாய் தோஷம்: ${r.doshas.chevvai.status}. https://jssuthahar.github.io/Tamil_Jathagam/jathagam/`;
  try{await navigator.clipboard.writeText(txt);$("copied").textContent=t().copied}catch(e){$("copied").textContent=txt}});
let saved=null;try{saved=JSON.parse(localStorage.getItem("tj-last")||"null")}catch(e){}
const init=saved||{name:"",gender:"F",y:1998,m:3,d:14,hh:6,mm:45,place:"1",lat:9.9252,lon:78.1198,tz:5.5};
fillPlaces();
$("name").value=init.name;$("gender").value=init.gender;
$("date").value=`${init.y}-${String(init.m).padStart(2,"0")}-${String(init.d).padStart(2,"0")}`;
$("time").value=`${String(init.hh).padStart(2,"0")}:${String(init.mm).padStart(2,"0")}`;
sel.value=init.place??"x";$("lat").value=init.lat;$("lon").value=init.lon;$("tz").value=init.tz;
run(false);
document.addEventListener("tj-lang",()=>{fillPlaces();if(last){const keep=pastAns;const open=[...document.querySelectorAll("#chips button[aria-pressed=true]")].map(b=>b.dataset.k);render(last);pastAns=keep;renderPast();open.forEach(k=>answer(k))}$("sample").textContent=isSample?t().sample:t().cap});
})();
