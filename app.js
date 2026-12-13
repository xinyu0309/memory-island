const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const views = ["island","about","assessment","rehab","care","assistant"];
let currentView="island", activeTool="ad8", answers={}, player={x:50,y:52}, drive=false;
const stationOrder=["about","assessment","rehab","care","assistant"];
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function showView(name){if(!views.includes(name))return;currentView=name;$$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));$$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$(".topnav").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"});if(name==="assessment")renderAssessment();if(name==="island")$("#driveHud").classList.toggle("hidden",!drive)}
$$("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
$("#menuToggle").addEventListener("click",()=>$(".topnav").classList.toggle("open"));
$$("[data-station]").forEach(b=>b.addEventListener("click",()=>{const n=b.dataset.station;if(n==="assessment"||n==="rehab"||n==="assistant"||n==="about"||n==="care")showView(n)}));
$("#mapToggle").addEventListener("click",()=>$("#mapOverlay").classList.toggle("hidden"));
$("#focusToggle").addEventListener("click",()=>{const scene=$("#islandScene");scene.classList.toggle("focus-mode");const first=$(".station");first.classList.toggle("selected",scene.classList.contains("focus-mode"));toast(scene.classList.contains("focus-mode")?"已開啟聚焦模式":"已關閉聚焦模式")});
$("#driveToggle").addEventListener("click",()=>{drive=!drive;$("#driveHud").classList.toggle("hidden",!drive);toast(drive?"探索模式已開啟：使用方向鍵移動":"已離開探索模式")});
function nearestStation(){let best=null,dist=1e9;$$(".station").forEach(s=>{const r=s.getBoundingClientRect(),scene=$("#islandScene").getBoundingClientRect(),x=(r.left+r.width/2-scene.left)/scene.width*100,y=(r.top+r.height/2-scene.top)/scene.height*100,d=Math.hypot(x-player.x,y-player.y);if(d<dist){dist=d;best=s}});return dist<20?best:null}
function movePlayer(dx,dy){player.x=Math.max(8,Math.min(92,player.x+dx));player.y=Math.max(12,Math.min(88,player.y+dy));$("#playerPos").style.position="absolute";$("#playerPos").style.left=player.x+"%";$("#playerPos").style.top=player.y+"%";$("#playerPos").style.fontSize="25px";const n=nearestStation();$("#driveHud").firstChild.textContent=n?"靠近 "+n.querySelector("b").textContent+" · 按 Enter 進入 ":"探索模式：使用方向鍵或 WASD 移動 · Enter 進入最近站點 "}
document.addEventListener("keydown",e=>{if(["INPUT","TEXTAREA"].includes(document.activeElement.tagName))return;if(e.key==="Escape")closeModal();if(drive&&currentView==="island"){const k=e.key.toLowerCase();if(["arrowup","w"].includes(k)){e.preventDefault();movePlayer(0,-4)}if(["arrowdown","s"].includes(k)){e.preventDefault();movePlayer(0,4)}if(["arrowleft","a"].includes(k)){e.preventDefault();movePlayer(-4,0)}if(["arrowright","d"].includes(k)){e.preventDefault();movePlayer(4,0)}if(k==="enter"){const n=nearestStation();if(n)showView(n.dataset.station);else toast("靠近站點後即可進入")}}else if(currentView==="island"&&["ArrowRight","ArrowLeft"].includes(e.key)){const idx=stationOrder.indexOf(currentView);showView(stationOrder[(idx+(e.key==="ArrowRight"?1:4))%5])}});
const toolData={
 ad8:{title:"認知變化觀察（教學示範題）",intro:"請依照與過去相比的變化回答。此處為自編示範題，並非正式 AD8 量表。",questions:["判斷力或處理問題的能力是否變差？","對活動或嗜好的興趣是否降低？","是否反覆詢問相同問題或重複說同一件事？","是否較難學會使用新的工具或家電？","是否忘記正確的月份或年份？","是否難以處理複雜的財務或帳務？","是否較常忘記約定或重要事情？","是否出現思考或記憶方面的持續困難？"],opts:["沒有改變","有改變","不確定"]},
 daily:{title:"日常生活功能觀察",intro:"觀察長者近期完成日常活動時所需的協助程度。此表為非標準化紀錄。",questions:["穿衣是否需要他人提醒或協助？","洗澡是否需要他人提醒或協助？","是否能自行準備簡單餐點？","是否能依照既定方式安全服藥？","是否能處理簡單購物或金錢事務？","是否能在熟悉環境中安全移動？"],opts:["可獨立完成","需要提醒","需要部分協助","需要全程協助"]},
 mini:{title:"認知小練習",intro:"這是互動體驗，不是 Mini-Cog 正式施測。請依指示完成簡單任務。",questions:["請選出與「蘋果」同類型的物品。","以下哪一個是交通工具？","請選出可以用來看時間的物品。"],opts:["香蕉","汽車","時鐘"],practice:true}
};
function renderAssessment(){const d=toolData[activeTool],panel=$("#assessmentPanel");answers={};$("#assessmentResult").classList.add("hidden");panel.innerHTML=`<h3>${d.title}</h3><p class="muted">${d.intro}</p>`+d.questions.map((q,i)=>`<div class="question"><p>${i+1}. ${q}</p><div class="choices">${d.opts.map((o,j)=>`<button class="choice" data-q="${i}" data-a="${j}">${o}</button>`).join("")}</div></div>`).join("")+`<div class="assessment-actions"><span class="muted">已完成 <b id="answerCount">0</b> / ${d.questions.length} 題</span><button class="btn btn-primary" id="submitAssessment">查看紀錄摘要</button></div>`;
$$(".tool-tab").forEach(b=>b.classList.toggle("active",b.dataset.tool===activeTool));
$$(".choice",panel).forEach(b=>b.addEventListener("click",()=>{const q=+b.dataset.q;answers[q]=+b.dataset.a;$$(`.choice[data-q="${q}"]`,panel).forEach(x=>x.classList.toggle("selected",x===b));$("#answerCount").textContent=Object.keys(answers).length}));
$("#submitAssessment").addEventListener("click",()=>{if(Object.keys(answers).length!==d.questions.length){toast("請先完成所有題目");return}const result=$("#assessmentResult");let body;if(activeTool==="ad8"){const changed=Object.values(answers).filter(x=>x===1).length;body=`有 ${changed} 題回覆為「有改變」。這表示值得進一步了解長者的認知與生活狀況，但不能據此診斷失智症。建議記錄具體例子，並與醫療專業人員討論。`}else if(activeTool==="daily"){const need=Object.values(answers).filter(x=>x>0).length;body=`有 ${need} 項活動回覆需要提醒或協助。可優先選擇長者重視的一項生活任務，設定小步驟目標，並觀察提示程度是否改變。`}else{body="已完成認知小練習。這些題目僅供互動體驗，並未依 Mini-Cog 標準程序施測或計分，不能作為認知篩檢結果。"}result.innerHTML=`<h3>📋 你的紀錄摘要</h3><p>${body}</p><p class="muted">本摘要僅整理本次回答，不會上傳或儲存個人資料。若認知或生活能力有持續變化，請安排專業評估。</p><button class="btn btn-light" id="resetAssessment">重新填寫</button>`;result.classList.remove("hidden");result.scrollIntoView({behavior:"smooth",block:"nearest"});$("#resetAssessment").addEventListener("click",renderAssessment)})}
$$(".tool-tab").forEach(b=>b.addEventListener("click",()=>{activeTool=b.dataset.tool;renderAssessment()}));
$$(".filter").forEach(b=>b.addEventListener("click",()=>{$$(".filter").forEach(x=>x.classList.toggle("active",x===b));$$(".activity-card").forEach(c=>c.classList.toggle("hidden",b.dataset.filter!=="all"&&c.dataset.category!==b.dataset.filter))}));
const activities={
 memory:{title:"生活回憶聊一聊",goal:"透過熟悉的回憶素材，促進交流與情緒連結。",steps:["準備一張熟悉的照片、歌曲或生活物件。","以開放式問題邀請分享，例如「看到這張照片，讓你想到什麼？」","耐心聆聽，不要求長者一定要答對日期或細節。","若長者不想談，尊重意願並換成較輕鬆的話題。"]},
 sorting:{title:"物品分類挑戰",goal:"練習注意力、分類與語言表達。",steps:["準備 4–6 件安全且熟悉的生活用品。","先示範依用途分類，例如廚房用品與衣物。","讓長者自行選擇分類方式，必要時提供提示。","完成後給予具體肯定，不以速度或正確率評價。"]},
 tea:{title:"泡一杯熟悉的茶",goal:"將生活任務拆解成可練習的小步驟。",steps:["先確認環境安全，熱水由照顧者依風險協助。","準備茶杯、茶包與適合的飲用水。","依能力練習取杯、放茶包、倒水及收拾。","觀察需要多少口語或動作提示，記錄成功步驟。"]},
 medicine:{title:"藥盒與日常提醒",goal:"建立安全的服藥支持流程。",steps:["由家屬或藥師先確認正確藥物與服用方式。","使用清楚標示的示範藥盒或空盒練習辨識。","搭配固定地點、日曆或提醒工具。","實際藥物的分裝與調整須由家屬及專業人員確認，不可自行更改處方。"]},
 hands:{title:"手指暖身操",goal:"以舒適的動作促進手部活動與協調。",steps:["坐穩並讓肩膀放鬆。","慢慢張開手掌，再輕輕握拳，重複數次。","依序輕觸拇指與其他手指。","若有疼痛、麻木或不適，立即停止並詢問專業人員。"]},
 sound:{title:"聲音猜猜看",goal:"運用熟悉聲音引發注意與生活聯想。",steps:["播放音量舒適的生活聲音，例如雨聲、鳥鳴或門鈴。","詢問「你覺得這是什麼聲音？」","可提供兩個選項或實物圖片作為提示。","延伸聊聊這個聲音曾出現在哪些生活情境。"]}
};
function openModal(html){$("#modalContent").innerHTML=html;$("#modalBackdrop").classList.remove("hidden")}
function closeModal(){$("#modalBackdrop").classList.add("hidden")}
$("#modalClose").addEventListener("click",closeModal);$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
$$("[data-activity]").forEach(b=>b.addEventListener("click",()=>{const a=activities[b.dataset.activity];openModal(`<span class="eyebrow">復能活動指引</span><h2 id="modalTitle">${a.title}</h2><p><b>活動目標：</b>${a.goal}</p><ol>${a.steps.map(s=>`<li>${s}</li>`).join("")}</ol><div class="notice"><b>活動提醒</b><p>依長者能力、意願及安全條件調整；可中途休息或停止。</p></div><button class="btn btn-primary" id="activityDone">完成閱讀</button>`);$("#activityDone").addEventListener("click",()=>{closeModal();toast("已開啟活動指引")})}));
function addMessage(text,who){const el=document.createElement("div");el.className="message "+who;const b=document.createElement("b");b.textContent=who==="user"?"你":"衛教助手";const p=document.createElement("p");p.textContent=text;el.append(b,p);$("#chatMessages").append(el);$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight}
const safeReplies=[
{keys:["忘記","記憶","重複"],reply:"如果家人近期常忘記事情，建議先記錄發生的情境、頻率，以及是否影響煮飯、服藥、金錢處理等日常生活。可以溫和提醒、使用固定位置與行事曆。若變化持續或影響生活，請陪同至記憶門診或相關科別評估。"},
{keys:["活動","復能","訓練"],reply:"可以從長者熟悉且有興趣的活動開始，例如整理照片、物品分類、聽熟悉歌曲、摺毛巾或準備簡單點心。一次只設定一個小目標，依能力提供提示，並以參與和愉快為優先。"},
{keys:["溝通","生氣","情緒"],reply:"溝通時可先靠近、保持眼神高度，使用簡短句子，一次說一件事，並留時間讓長者回應。若長者焦慮或生氣，先回應情緒、降低環境刺激，避免爭辯或反覆糾正。"},
{keys:["藥","服藥"],reply:"服藥安全請以醫師處方及藥師指示為準，不要自行停藥、加減藥或改變服藥時間。可與藥師討論藥盒、清楚標示、固定提醒及家屬覆核方式。"},
{keys:["診斷","確診","是不是失智"],reply:"單靠忘記事情或網站量表無法確診失智症。醫師通常會綜合病史、認知評估、日常功能、身體檢查及必要檢查判斷。若突然出現意識混亂、說話不清或單側無力，請立即就醫。"}
];
function demoReply(q){const hit=safeReplies.find(x=>x.keys.some(k=>q.includes(k)));return (hit?hit.reply:"我可以提供一般失智症衛教方向。建議先觀察具體情境、記錄發生頻率與對生活的影響，再與醫療或長照專業人員討論。你也可以告訴我目前最困擾的生活情境，我會協助整理可詢問專業人員的問題。")+"\n\n提醒：這是示範模式的預設回覆，不是醫療診斷或個別治療建議。"}
async function askAI(q){const endpoint=window.MEMORY_ISLAND_CONFIG?.apiEndpoint||"/api/chat";try{const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q})});if(!r.ok)throw new Error("API not available");const d=await r.json();return d.reply||d.message||"目前沒有收到回覆。"}catch(e){return demoReply(q)}}
$("#chatForm").addEventListener("submit",async e=>{e.preventDefault();const input=$("#chatInput"),q=input.value.trim();if(!q)return;input.value="";addMessage(q,"user");const pending=document.createElement("div");pending.className="message bot";pending.textContent="正在整理回覆…";$("#chatMessages").append(pending);const a=await askAI(q);pending.remove();addMessage(a,"bot")});
$$("[data-prompt]").forEach(b=>b.addEventListener("click",()=>{$("#chatInput").value=b.dataset.prompt;$("#chatForm").requestSubmit()}));
fetch("/api/health").then(r=>r.ok?r.json():Promise.reject()).then(()=>{$("#apiStatus").textContent="AI 服務已連線。請勿輸入可識別個人身分的資料。"}).catch(()=>{$("#apiStatus").textContent="目前為示範模式：未連接 AI 後端時，系統會使用內建衛教範例回覆。部署 API 後可啟用生成式 AI。"});
renderAssessment();
