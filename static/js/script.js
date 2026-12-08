const $ = (selector) => document.querySelector(selector);
const STORAGE_KEY = "myday_frontend_v2";

const translations = {
  ru: {
    workspace:"РАБОЧЕЕ ПРОСТРАНСТВО",overview:"Обзор",calendar:"Календарь",habits:"Привычки",news:"Новости",
    personal:"ЛИЧНОЕ",daily:"Вдохновение дня",profile:"Профиль",personal_space:"Личное пространство",
    home:"Главная",my_dashboard:"Моя панель",personal_dashboard:"ЛИЧНАЯ ПАНЕЛЬ УПРАВЛЕНИЯ",
    good_day:"Здравствуйте",welcome_subtitle:"Планируйте свой день, отслеживайте привычки и будьте в курсе событий.",
    today:"СЕГОДНЯ",habits_today:"Привычки на сегодня",completed_habits:"Выполненные привычки",
    streak:"Дней подряд",keep_going:"Продолжайте — у вас всё получится!",interests:"Интересы",
    topics_selected:"Выбранные темы",organize_time:"УПРАВЛЯЙТЕ СВОИМ ВРЕМЕНЕМ",
    selected_day:"Выбранная дата:",small_steps:"МАЛЕНЬКИЕ ШАГИ",my_habits:"Мои привычки",
    add:"Добавить",save:"Сохранить",no_habits:"Пока нет привычек. Добавьте свою первую привычку.",
    curated_for_you:"ПОДОБРАНО ДЛЯ ВАС",latest_news:"Последние новости",demo_content:"Демо",
    your_topics:"Ваши интересы",update:"Обновить",
    interest_hint:"Разделяйте темы запятыми. Пока отображаются демонстрационные новости.",
    a_little_magic:"НЕМНОГО ВДОХНОВЕНИЯ ДЛЯ ВАШЕГО ДНЯ",daily_inspiration:"Вдохновение дня",
    daily_message:"СОВЕТ ДНЯ",horoscope:"Гороскоп",
    horoscope_placeholder:"Развлекательный совет на выбранный день.",open:"Открыть",
    tarot:"Карта Таро",tarot_placeholder:"Нажмите кнопку, чтобы выбрать карту.",
    draw_card:"Вытянуть карту",dice:"Кубик",roll_dice:"Бросить кубик",
    entertainment_note:"Гороскоп и Таро представлены только в развлекательных целях. Не полагайтесь на них при принятии важных решений.",
    make_it_yours:"НАСТРОЙТЕ ПОД СЕБЯ",your_profile:"Ваш профиль",your_name:"Ваше имя",
    birth_date:"Дата рождения",your_age:"Ваш возраст",zodiac:"Знак зодиака",
    save_profile:"Сохранить профиль",recommendation_adaptation:"Адаптация рекомендаций",
    adaptation_subtitle:"На основе ваших отзывов",reset:"Сбросить",no_feedback:"Пока нет отзывов.",
    made_for_you:"Ваш день — ваш порядок.",habit_placeholder:"Название новой привычки...",
    saved:"Сохранено",invalid_birth:"Проверьте дату рождения.",interests_saved:"Интересы обновлены.",
    adaptation_reset:"Настройки рекомендаций сброшены.",interesting:"Интересно",
    not_interesting:"Не интересно",reason:"Причина",source:"Источник",
    news_liked:"Новость отмечена как интересная.",news_disliked:"Новость отмечена как неинтересная.",
    horoscope_result:"Сегодня хороший день, чтобы узнать что-то новое. Найдите время для себя.",
    profile_saved:"Профиль сохранён.",habit_added:"Привычка добавлена.",
    already_exists:"Такая привычка уже существует.",select_day:"Сначала выберите дату в календаре."
  }
};

const sampleNews = [
  {id:1,category:"Технологии",title:"Инструменты искусственного интеллекта меняют разработку продуктов",description:"Практические способы применения искусственного интеллекта в повседневной разработке программного обеспечения.",source:"Демо-новости",tags:["технологии","ии","python"],url:"#"},
  {id:2,category:"Программирование",title:"Python продолжает развиваться в backend-разработке",description:"Python остаётся популярным выбором для API, автоматизации, работы с данными и веб-приложений.",source:"Новости разработчиков",tags:["python","программирование","технологии"],url:"#"},
  {id:3,category:"Наука",title:"Учёные исследуют более эффективные способы хранения энергии",description:"Исследователи проверяют подходы, которые могут сделать хранение энергии более эффективным.",source:"Научный обзор",tags:["наука","инновации"],url:"#"}
];
const tarotCards = ["Солнце — оптимизм и ясность","Звезда — надежда и вдохновение","Отшельник — размышление и терпение","Маг — творчество и инициатива","Мир — завершение и развитие"];
const defaultState = {name:"Nurhayot",birthDate:"",interests:["Python","Технологии","Наука"],habits:[{id:1,name:"Читать 20 минут"},{id:2,name:"Изучать программирование"},{id:3,name:"Заниматься спортом"}],checks:{},feedback:{},language:"ru",selectedDate:localISO(new Date()),viewYear:new Date().getFullYear(),viewMonth:new Date().getMonth()};
let state = loadState();

function localISO(date){const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,"0"),d=String(date.getDate()).padStart(2,"0");return `${y}-${m}-${d}`;}
function loadState(){
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const merged = {...defaultState, ...saved, language:"ru"};
    const oldHabitNames = {
      "Read for 20 minutes":"Читать 20 минут",
      "Practice coding":"Изучать программирование",
      "Take a short walk":"Заниматься спортом"
    };
    merged.habits = (merged.habits || defaultState.habits).map(h => ({
      ...h, name: oldHabitNames[h.name] || h.name
    }));
    const oldInterests = {Technology:"Технологии", Science:"Наука"};
    merged.interests = (merged.interests || defaultState.interests).map(x => oldInterests[x] || x);
    return merged;
  } catch {
    return {...defaultState};
  }
}
function persist(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
function t(key){return translations.ru[key] || key;}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2300);}
function formatDate(date,opts={day:"numeric",month:"long",year:"numeric"}){return new Intl.DateTimeFormat("ru-RU",opts).format(date);}
function applyLanguage(){
  state.language = "ru";
  document.documentElement.lang = "ru";
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (t(key)) el.textContent = t(key);
  });
  const languageSelect = $("#languageSelect");
  if (languageSelect) languageSelect.value = "ru";
  $("#habitInput").placeholder = t("habit_placeholder");
  $("#interestsInput").value = state.interests.join(", ");
  persist();
  render();
}
function calcAge(dateString){if(!dateString)return "—";const birth=new Date(dateString+"T00:00:00"),now=new Date();if(Number.isNaN(birth.getTime())||birth>now)return "—";let age=now.getFullYear()-birth.getFullYear();if(now.getMonth()<birth.getMonth()||(now.getMonth()===birth.getMonth()&&now.getDate()<birth.getDate()))age--;return age;}
function zodiac(dateString){if(!dateString)return "—";const d=new Date(dateString+"T00:00:00");if(Number.isNaN(d.getTime()))return "—";const m=d.getMonth()+1,day=d.getDate();const signs=[["Козерог",1,20],["Водолей",2,19],["Рыбы",3,20],["Овен",4,20],["Телец",5,21],["Близнецы",6,21],["Рак",7,22],["Лев",8,23],["Дева",9,23],["Весы",10,23],["Скорпион",11,22],["Стрелец",12,22],["Козерог",12,31]];return (day<signs[m-1][2]?signs[m-1][0]:signs[m][0]);}
function selectedChecks(){return state.checks[state.selectedDate]||[];}
function renderHeader(){const now=new Date();$("#todayDate").textContent=formatDate(now,{day:"numeric",month:"short",year:"numeric"});$("#welcomeName").textContent=state.name||"Пользователь";$("#sideName").textContent=state.name||"Пользователь";$("#avatarInitial").textContent=($("#welcomeName").textContent[0]||"N").toUpperCase();$("#profileShortcut").textContent=$("#avatarInitial").textContent;}
function renderCalendar(){const weekdays=["Пн","Вт","Ср","Чт","Пт","Сб","Вс"];$("#weekdays").innerHTML=weekdays.map(x=>`<span>${x}</span>`).join("");const first=new Date(state.viewYear,state.viewMonth,1),offset=(first.getDay()+6)%7,daysInMonth=new Date(state.viewYear,state.viewMonth+1,0).getDate();$("#monthLabel").textContent=formatDate(first,{month:"long",year:"numeric"});let html="";for(let i=0;i<offset;i++)html+=`<span class="calendar-day muted-day"></span>`;for(let d=1;d<=daysInMonth;d++){const date=new Date(state.viewYear,state.viewMonth,d),iso=localISO(date),classes=["calendar-day"];if(iso===localISO(new Date()))classes.push("today");if(iso===state.selectedDate)classes.push("selected");if((state.checks[iso]||[]).length)classes.push("has-habit");html+=`<button class="${classes.join(" ")}" data-date="${iso}">${d}</button>`;}$("#calendarDays").innerHTML=html;$("#selectedDateLabel").textContent=formatDate(new Date(state.selectedDate+"T00:00:00"));$("#calendarDays").querySelectorAll("[data-date]").forEach(btn=>btn.addEventListener("click",()=>{state.selectedDate=btn.dataset.date;persist();render();}));}
function renderHabits(){const done=selectedChecks();$("#habitList").innerHTML=state.habits.map(h=>{const checked=done.includes(h.id);return `<div class="habit-item"><button class="habit-check ${checked?"done":""}" data-habit="${h.id}" aria-label="Отметить выполнение привычки">${checked?"✓":""}</button><span class="habit-name ${checked?"done-text":""}">${escapeHTML(h.name)}</span><span class="habit-day">${checked?"✓":""}</span></div>`;}).join("");$("#habitEmpty").classList.toggle("hidden",state.habits.length>0);$("#habitList").querySelectorAll("[data-habit]").forEach(btn=>btn.addEventListener("click",()=>toggleHabit(Number(btn.dataset.habit))));const count=done.length,total=state.habits.length;$("#habitStat").textContent=`${count}/${total}`;$("#habitProgress").style.width=(total?count/total*100:0)+"%";$("#streakStat").textContent=calculateStreak();$("#interestStat").textContent=state.interests.length;}
function calculateStreak(){let n=0,d=new Date();for(let i=0;i<365;i++){const key=localISO(d);if((state.checks[key]||[]).length===0)break;n++;d.setDate(d.getDate()-1);}return n;}
function toggleHabit(id){const list=selectedChecks(),index=list.indexOf(id);if(index>=0)list.splice(index,1);else list.push(id);state.checks[state.selectedDate]=list;persist();render();}
function renderNews(){const interests=state.interests.map(x=>x.toLowerCase());const scored=sampleNews.map(n=>{const score=n.tags.reduce((sum,tag)=>sum+(interests.some(i=>tag.includes(i)||i.includes(tag))?2:0),0)+(state.feedback[n.id]==="like"?3:state.feedback[n.id]==="dislike"?-4:0);return {...n,score};}).sort((a,b)=>b.score-a.score);$("#newsList").innerHTML=scored.map(n=>{const feedback=state.feedback[n.id];const matched=n.tags.filter(tag=>interests.some(i=>tag.includes(i)||i.includes(tag)));const why=matched.length?`${t("reason")}: ${matched.join(", ")}`:t("reason")+": "+(feedback==="like"?"положительный отзыв":"общие интересы");return `<article class="news-item"><div class="news-meta"><span class="news-category">${escapeHTML(n.category)}</span><span>${t("demo_content")}</span></div><h3>${escapeHTML(n.title)}</h3><p>${escapeHTML(n.description)}</p><div class="news-meta"><span>${t("source")}: ${escapeHTML(n.source)}</span><span title="${escapeHTML(why)}">ⓘ ${escapeHTML(why)}</span></div><div class="news-footer"><span class="news-source"><a href="${n.url}" aria-label="Открыть новость">Открыть ↗</a></span><div class="feedback-actions"><button class="feedback-button ${feedback==="like"?"active":""}" data-feedback="like" data-id="${n.id}" title="${t("interesting")}">＋</button><button class="feedback-button ${feedback==="dislike"?"active":""}" data-feedback="dislike" data-id="${n.id}" title="${t("not_interesting")}">−</button></div></div></article>`;}).join("");$("#newsList").querySelectorAll("[data-feedback]").forEach(btn=>btn.addEventListener("click",()=>{state.feedback[btn.dataset.id]=btn.dataset.feedback;persist();renderNews();renderHabits();toast(btn.dataset.feedback==="like"?t("news_liked"):t("news_disliked"));}));const feedbackCount=Object.keys(state.feedback).length;$("#adaptationStatus").textContent=feedbackCount?`${feedbackCount} отзывов учтено`:t("no_feedback");}
function renderProfile(){ $("#nameInput").value=state.name||"";$("#birthInput").value=state.birthDate||"";$("#birthInput").max=localISO(new Date());$("#ageValue").textContent=calcAge(state.birthDate);$("#zodiacValue").textContent=zodiac(state.birthDate);}
function render(){renderHeader();renderCalendar();renderHabits();renderNews();renderProfile();}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}


$("#prevMonth").addEventListener("click",()=>{state.viewMonth--;if(state.viewMonth<0){state.viewMonth=11;state.viewYear--;}persist();renderCalendar();});
$("#nextMonth").addEventListener("click",()=>{state.viewMonth++;if(state.viewMonth>11){state.viewMonth=0;state.viewYear++;}persist();renderCalendar();});
$("#todayButton").addEventListener("click",()=>{const d=new Date();state.selectedDate=localISO(d);state.viewYear=d.getFullYear();state.viewMonth=d.getMonth();persist();render();});
$("#addHabitOpen").addEventListener("click",()=>{$("#addHabitForm").classList.toggle("hidden");$("#habitInput").focus();});
$("#addHabitForm").addEventListener("submit",e=>{e.preventDefault();const name=$("#habitInput").value.trim();if(!name)return;if(state.habits.some(h=>h.name.toLowerCase()===name.toLowerCase()))return toast(t("already_exists"));state.habits.push({id:Date.now(),name});$("#habitInput").value="";persist();render();toast(t("habit_added"));});
$("#profileForm").addEventListener("submit",e=>{e.preventDefault();const birth=$("#birthInput").value;if(birth&&calcAge(birth)==="—")return toast(t("invalid_birth"));state.name=$("#nameInput").value.trim()||"Пользователь";state.birthDate=birth;persist();render();toast(t("profile_saved"));});
$("#saveInterests").addEventListener("click",()=>{state.interests=$("#interestsInput").value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,12);persist();renderNews();$("#interestStat").textContent=state.interests.length;toast(t("interests_saved"));});
$("#resetAdaptation").addEventListener("click",()=>{state.feedback={};persist();renderNews();toast(t("adaptation_reset"));});
$("#horoscopeButton").addEventListener("click",()=>{$("#horoscopeText").textContent=t("horoscope_result");});
$("#tarotButton").addEventListener("click",()=>{$("#tarotText").textContent=tarotCards[Math.floor(Math.random()*tarotCards.length)];});
$("#diceButton").addEventListener("click",()=>{$("#diceResult").textContent=String(Math.floor(Math.random()*6)+1);});
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>$("#sidebar").classList.remove("open")));
$("#profileShortcut").addEventListener("click",()=>$("#profile").scrollIntoView({behavior:"smooth"}));

applyLanguage();
