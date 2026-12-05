// PvZ Web Port 1.0.2 — Data, Localization, Sprite Cleaner, Audio & Cross-Save Storage
const SCREEN_W = 1280;
const SCREEN_H = 720;
const GRID_COLS = 9;
const GRID_ROWS = 5;
const VERSION_TEXT = "Версия 1.0.2";

const X_LINES = [229, 304, 377, 453, 530, 608, 679, 756, 818, 909];
const Y_LINES = [198, 303.5, 387.0, 470.5, 554.0, 660];

const DEFAULT_SETTINGS = {
  fullscreen: false,
  resolution: [1280, 720],
  render_quality: "high",
  show_fps: false,
  show_plant_hp: true,
  show_zombie_hp: true,
  game_speed: 1.0,
  language: "ru",
  show_version: true,
  show_records: true,
  fps_limit: 60,
  music_volume: 50,
};

let SETTINGS = { ...DEFAULT_SETTINGS };

const LANG = {
  ru: {
    play: "Играть (Бесконечный)", levels: "Играть по уровням", soon: "Скоро", index: "Индекс",
    create_acc: "Создать аккаунт", login: "Войти", logout: "Выйти", music: "Музыка",
    settings: "Настройки", your_id: "Ваш ID", records_waves: "Рекорд волн", records_kills: "Рекорд убийств",
    paused: "Ваша игра на паузе", continue: "Продолжить", restart: "Заново", how_to_play: "Как играть",
    reset_settings: "Сброс настроек", graphics: "Графика", controls: "Геймплей", saves: "Сохранения и UI",
    language_lbl: "Язык", fullscreen: "Полноэкранный режим",
    render_quality: "Качество / FPS", show_fps: "Показывать FPS", show_plant_hp: "HP растений",
    show_zombie_hp: "HP зомби", game_speed: "Скорость игры", show_version: "Показывать версию",
    show_records: "Показывать рекорды", reset_progress: "Сброс прогресса", save: "Сохранить",
    close: "Закрыть", yes: "Да", no: "Нет", are_you_sure_exit: "Сохранить изменения настроек?",
    are_you_sure_reset_progress: "Вы уверены, что хотите сбросить весь прогресс?",
    stop: "Пауза", play_btn: "Пуск", off: "Выключить", volume: "Громкость", back: "Назад",
    menu_title: "ГЛАВНОЕ МЕНЮ", guest_hint: "Гость — войдите в аккаунт", sun_lbl: "СОЛНЦЕ",
    shovel: "Лопата", wave_lbl: "Волна", kills_lbl: "Убийств", menu_btn: "Меню",
    plants_tab: "Растения", zombies_tab: "Зомби", unknown: "Неизвестно",
    unlocked_lbl: "Открыто", unlock_wave: "Волна {w}",
    cost_lbl: "Цена", hp_lbl: "Здоровье", cd_lbl: "Перезарядка", armor_lbl: "Броня", speed_lbl: "Скорость",
    create_title: "Создание аккаунта", login_title: "Вход в аккаунт",
    create_hint_top: "Придумайте ID из 8 цифр. Обязательно запомните его!",
    login_hint_top: "Введите свой ID из 8 цифр для входа.",
    login_hint_sub: "Аккаунт сохраняется в том же формате, что и на ПК (.json).",
    confirm: "Подтвердить", err_need_acc: "Сначала создайте или войдите в аккаунт!",
    err_id_taken: "Этот ID уже занят!", err_id_not_found: "Аккаунт не найден.",
    err_id_len: "ID должен состоять ровно из 8 цифр.",
    loading_tips: ["Рекомендуем играть не в полном экране,", "для лучшего качества картинки."],
    author_text: "Автор игры: TikTok - @demidius01",
    playing_now: "Играет", paused_now: "Пауза",
    zombies_ate: "ЗОМБИ СЪЕЛИ ВАШИ МОЗГИ!", you_win: "ПОБЕДА!", wave_announce: "ВОЛНА {w}",
    play_again: "Заново (R)", to_menu: "В меню (Esc)",
    export_json: "Экспорт .json", import_json: "Импорт .json",
    copy_sync: "Ссылка переноса", paste_sync: "Вставить код",
    pc_connected: "ПК-сейвы (Documents\\PvZ_Saves) подключены",
    pc_login_oneclick: "Войти с ПК: {id}",
    sync_copied: "Ссылка переноса скопирована!",
    sync_imported: "Аккаунт загружен! ID: {id}",
    sync_bad: "Неверный код или ссылка переноса",
    sync_need_acc: "Сначала войдите в аккаунт!",
    how_to_play_text: [
      "1. Сажай растения на грядки, выбирая карточки сверху.",
      "2. Собирай солнце кликом или касанием экрана.",
      "3. Не дай зомби дойти до левого края и дома.",
      "4. Клавиши 1–6 (или тап): выбор растения, 7: лопата.",
      "5. Esc / Меню: пауза, R: быстрый рестарт."
    ],
  },
  en: {
    play: "Play (Endless)", levels: "Play Levels", soon: "Soon", index: "Almanac",
    create_acc: "Create Account", login: "Login", logout: "Logout", music: "Music",
    settings: "Settings", your_id: "Your ID", records_waves: "Best Wave", records_kills: "Best Kills",
    paused: "Your game is paused", continue: "Continue", restart: "Restart", how_to_play: "How to play",
    reset_settings: "Reset settings", graphics: "Graphics", controls: "Gameplay", saves: "Saves & UI",
    language_lbl: "Language", fullscreen: "Fullscreen",
    render_quality: "Quality / FPS", show_fps: "Show FPS", show_plant_hp: "Show plant HP",
    show_zombie_hp: "Show zombie HP", game_speed: "Game speed", show_version: "Show version",
    show_records: "Show records", reset_progress: "Reset progress", save: "Save",
    close: "Close", yes: "Yes", no: "No", are_you_sure_exit: "Save your settings changes?",
    are_you_sure_reset_progress: "Are you sure you want to reset all progress?",
    stop: "Pause", play_btn: "Play", off: "Turn Off", volume: "Volume", back: "Back",
    menu_title: "MAIN MENU", guest_hint: "Guest — please sign in", sun_lbl: "SUN",
    shovel: "Shovel", wave_lbl: "Wave", kills_lbl: "Kills", menu_btn: "Menu",
    plants_tab: "Plants", zombies_tab: "Zombies", unknown: "Unknown",
    unlocked_lbl: "Unlocked", unlock_wave: "Wave {w}",
    cost_lbl: "Sun Cost", hp_lbl: "Health", cd_lbl: "Recharge", armor_lbl: "Armor", speed_lbl: "Speed",
    create_title: "Create Account", login_title: "Account Login",
    create_hint_top: "Pick an 8-digit ID. Make sure to remember it!",
    login_hint_top: "Enter your saved 8-digit ID to log in.",
    login_hint_sub: "Account format matches desktop .exe/.py saves (.json).",
    confirm: "Confirm", err_need_acc: "Create or sign in to an account first!",
    err_id_taken: "This ID is already taken!", err_id_not_found: "Account not found.",
    err_id_len: "ID must be exactly 8 digits.",
    loading_tips: ["Windowed mode is recommended", "for the sharpest visual quality."],
    author_text: "Game Author: TikTok - @demidius01",
    playing_now: "Playing", paused_now: "Paused",
    zombies_ate: "ZOMBIES ATE YOUR BRAINS!", you_win: "YOU WIN!", wave_announce: "WAVE {w}",
    play_again: "Restart (R)", to_menu: "Menu (Esc)",
    export_json: "Export .json", import_json: "Import .json",
    copy_sync: "Transfer Link", paste_sync: "Paste Code",
    pc_connected: "PC Saves (Documents\\PvZ_Saves) connected",
    pc_login_oneclick: "Quick PC Login: {id}",
    sync_copied: "Transfer link copied!",
    sync_imported: "Account loaded! ID: {id}",
    sync_bad: "Invalid transfer code or link",
    sync_need_acc: "Sign in to an account first!",
    how_to_play_text: [
      "1. Plant defenders on the lawn using seed packets.",
      "2. Click or tap suns to collect energy.",
      "3. Stop zombies before they reach your house.",
      "4. Keys 1–6 (or tap): choose plant, 7: shovel.",
      "5. Esc / Menu: pause, R: quick restart."
    ],
  },
  be: {
    play: "Гуляць (Бясконцы)", levels: "Гуляць па ўзроўнях", soon: "Хутка", index: "Індэкс",
    create_acc: "Стварыць акаўнт", login: "Увайсці", logout: "Выйсці", music: "Музыка",
    settings: "Налады", your_id: "Ваш ID", records_waves: "Рэкорд хваль", records_kills: "Рэкорд забойстваў",
    paused: "Ваша гульня на паўзе", continue: "Працягнуць", restart: "Нанава", how_to_play: "Як гуляць",
    reset_settings: "Скід налад", graphics: "Графіка", controls: "Геймплэй", saves: "Захаванні і UI",
    language_lbl: "Мова", fullscreen: "Поўнаэкранны рэжым",
    render_quality: "Якасць / FPS", show_fps: "Паказваць FPS", show_plant_hp: "HP раслін",
    show_zombie_hp: "HP зомбі", game_speed: "Хуткасць гульні", show_version: "Паказваць версію",
    show_records: "Паказваць рэкорды", reset_progress: "Скід прагрэсу", save: "Захаваць",
    close: "Закрыць", yes: "Так", no: "Не", are_you_sure_exit: "Захаваць змены налад?",
    are_you_sure_reset_progress: "Вы ўпэўнены, што хочаце скінуць увесь прагрэс?",
    stop: "Паўза", play_btn: "Пуск", off: "Выключыць", volume: "Гучнасць", back: "Назад",
    menu_title: "ГАЛОЎНАЕ МЕНЮ", guest_hint: "Госць — увайдзіце ў акаўнт", sun_lbl: "СОНЦА",
    shovel: "Рыдлёўка", wave_lbl: "Хваля", kills_lbl: "Забойстваў", menu_btn: "Меню",
    plants_tab: "Расліны", zombies_tab: "Зомбі", unknown: "Невядома",
    unlocked_lbl: "Адкрыта", unlock_wave: "Хваля {w}",
    cost_lbl: "Кошт", hp_lbl: "Здароўе", cd_lbl: "Перазарадка", armor_lbl: "Браня", speed_lbl: "Хуткасць",
    create_title: "Стварэнне акаўнта", login_title: "Уваход у акаўнт",
    create_hint_top: "Прыдумайце ID з 8 лічбаў. Запомніце яго!",
    login_hint_top: "Увядзіце свой стары ID з 8 лічбаў.",
    login_hint_sub: "Фармат акаўнта супадае з ПК-версіямі (.json).",
    confirm: "Пацвердзіць", err_need_acc: "Спачатку стварыце або ўвайдзіце ў акаўнт!",
    err_id_taken: "Гэты ID ужо заняты!", err_id_not_found: "Акаўнт не знойдзены.",
    err_id_len: "ID павінен складацца роўна з 8 лічбаў.",
    loading_tips: ["Рэкамендуем гуляць не ў поўным экране,", "для лепшай якасці выявы."],
    author_text: "Аўтар гульні: TikTok - @demidius01",
    playing_now: "Грае", paused_now: "Паўза",
    zombies_ate: "ЗОМБІ З'ЕЛІ ВАШЫ МАЗГІ!", you_win: "ПЕРАМОГА!", wave_announce: "ХВАЛЯ {w}",
    play_again: "Нанава (R)", to_menu: "У меню (Esc)",
    export_json: "Экспарт .json", import_json: "Імпарт .json",
    copy_sync: "Спасылка пераносу", paste_sync: "Уставіць код",
    pc_connected: "ПК-сэйвы (Documents\\PvZ_Saves) падключаны",
    pc_login_oneclick: "Увайсці з ПК: {id}",
    sync_copied: "Спасылка пераносу скапіявана!",
    sync_imported: "Акаўнт загружаны! ID: {id}",
    sync_bad: "Няправільны код або спасылка",
    sync_need_acc: "Спачатку увайдзіце ў акаўнт!",
    how_to_play_text: [
      "1. Саджай расліны на градкі, выбіраючы карткі зверху.",
      "2. Збірай сонца клікам або дотыкам экрана.",
      "3. Не дай зомбі дайсці да дома злева.",
      "4. Клавішы 1–6 (або тап): расліна, 7: рыдлёўка.",
      "5. Esc / Меню: паўза, R: хуткі рэстарт."
    ],
  },
};

function t(key) {
  return (LANG[SETTINGS.language] || LANG.ru)[key] || key;
}

const CARD_LABELS = {
  ru: { sunflower: "Подсолнух", peashooter: "Горохострел", wallnut: "Стенорех", potato_mine: "Карт. мина", snow_pea: "Лед. горох", chomper: "Зубастик" },
  en: { sunflower: "Sunflower", peashooter: "Peashooter", wallnut: "Wall-nut", potato_mine: "Potato Mine", snow_pea: "Snow Pea", chomper: "Chomper" },
  be: { sunflower: "Сланечнік", peashooter: "Гарохастрэл", wallnut: "Сценарэх", potato_mine: "Бульб. міна", snow_pea: "Лед. гарох", chomper: "Зубасцік" },
};

const PLANT_COSTS = { sunflower: 50, peashooter: 100, wallnut: 50, potato_mine: 25, snow_pea: 175, chomper: 150 };
const PLANT_MAX_CD = { sunflower: 390, peashooter: 300, wallnut: 1800, potato_mine: 1800, snow_pea: 300, chomper: 450 };

const ALMANAC_DATA = {
  plants: {
    sunflower: { wave: 1, cost: 50, hp: 300, cd: "6.5s", name: { ru: "Подсолнух", en: "Sunflower", be: "Сланечнік" }, desc: { ru: "Основа вашей экономики. Регулярно вырабатывает +50 солнца для посадки новых защитников.", en: "The backbone of your defense. Periodically produces +50 sun to fund your army.", be: "Аснова вашай эканомікі. Рэгулярна выпрацоўвае +50 сонца для пасадкі новых раслін." } },
    peashooter: { wave: 1, cost: 100, hp: 300, cd: "5.0s", name: { ru: "Горохострел", en: "Peashooter", be: "Гарохастрэл" }, desc: { ru: "Надежный стрелок. Выпускает горошины (20 урона) по первому зомби на своей линии.", en: "Your classic frontline defender. Fires peas (20 dmg) at zombies walking down its lane.", be: "Надзейны стралок. Выпускае гарошыны (20 урону) па першым зомбі на сваёй лініі." } },
    wallnut: { wave: 1, cost: 50, hp: 2000, cd: "30s", name: { ru: "Стенорех", en: "Wall-nut", be: "Сценарэх" }, desc: { ru: "Крепкий щит на 2000 HP. Задерживает толпы зомби, пока стрелки за ним ведут огонь.", en: "Heavy 2000 HP barrier that stalls zombies so your backline plants have time to strike.", be: "Моцны шчыт на 2000 HP. Затрымлівае зомбі, пакуль стралкі за ім вядуць агонь." } },
    potato_mine: { wave: 2, cost: 25, hp: 300, cd: "30s", name: { ru: "Картофельная мина", en: "Potato Mine", be: "Бульбяная міна" }, desc: { ru: "Дешевая ловушка. Заряжается 15 сек, затем взрывает наступившего зомби (900 урона Гаргантюа).", en: "Cheap explosive trap. Takes 15s to arm, then blasts incoming zombies (900 dmg to Gargantuar).", be: "Танная пастка. Зараджаецца 15 сек, затым узрывае зомбі (900 урону Гарганцюа)." } },
    snow_pea: { wave: 4, cost: 175, hp: 300, cd: "5.0s", name: { ru: "Ледяной горохострел", en: "Snow Pea", be: "Ледзяны гарохастрэл" }, desc: { ru: "Стреляет ледяными горошинами (20 урона), замедляя зомби на 50% на 3 секунды.", en: "Fires frozen peas (20 dmg) that chill zombies, slowing their movement by 50% for 3s.", be: "Страляе ледзянымі гарошынамі (20 урону), запавольваючы зомбі на 50% на 3 секунды." } },
    chomper: { wave: 6, cost: 150, hp: 300, cd: "7.5s", name: { ru: "Зубастик", en: "Chomper", be: "Зубасцік" }, desc: { ru: "Проглатывает обычных зомби целиком и жует 15 сек. Гаргантюа кусает по 40 урона.", en: "Swallows most zombies whole in one bite, then chews for 15s. Bites Gargantuars for 40 dmg.", be: "Праглынае звычайных зомбі цалкам і жуе 15 сек. Гарганцюа кусае па 40 урону." } },
  },
  zombies: {
    zombie: { wave: 1, hp: 270, armor: "0", speed: "0.33", name: { ru: "Обычный зомби", en: "Zombie", be: "Звычайны зомбі" }, desc: { ru: "Классический любитель мозгов. Неторопливый, но опасен в больших группах.", en: "A regular brain-hungry walker. Slow alone, dangerous in swarms.", be: "Класічны аматар мазгоў. Павольны, але небяспечны ў вялікіх групах." } },
    zombie_cone: { wave: 3, hp: 560, armor: "290", speed: "0.33", name: { ru: "Зомби с конусом", en: "Conehead Zombie", be: "Зомбі з конусам" }, desc: { ru: "Дорожный конус на голове делает его вдвое прочнее обычного зомби.", en: "His traffic cone helmet grants more than double the durability of a normal zombie.", be: "Дарожны конус на галаве робіць яго ўдвая мацнейшым за звычайнага зомбі." } },
    zombie_newspaper: { wave: 4, hp: 270, armor: "150", speed: "0.33 / 1.15", name: { ru: "Зомби с газетой", en: "Newspaper Zombie", be: "Зомбі з газетай" }, desc: { ru: "Газета поглощает 150 урона. Когда она рвется, он приходит в ярость и ускоряется в 3.5 раза!", en: "His newspaper blocks 150 dmg. Once shredded, he rages and sprints 3.5x faster!", be: "Газета паглынае 150 урону. Калі яна рвецца, ён прыходзіць у лютасць і паскараецца ў 3.5 разы!" } },
    zombie_bucket: { wave: 5, hp: 800, armor: "530", speed: "0.33", name: { ru: "Зомби с ведром", en: "Buckethead Zombie", be: "Зомбі з вядром" }, desc: { ru: "Железное ведро выдерживает 800 урона. Используйте Ледяной горох, Стенорех или Мину.", en: "Iron bucket armor brings total durability to 800 HP. Pair Snow Peas with Wall-nuts.", be: "Жалезнае вядро вытрымлівае 800 урону. Выкарыстоўвайце Ледзяны гарох або Сценарэх." } },
    zombie_door: { wave: 6, hp: 270, armor: "550", speed: "0.33", name: { ru: "Зомби с дверью", en: "Screen Door Zombie", be: "Зомбі з дзвярыма" }, desc: { ru: "Держит впереди прочный стальной щит на 550 HP. Эффективны взрывы и Зубастик.", en: "Carries a tough 550 HP metal shield in front. Potato Mines and Chompers counter him well.", be: "Трымае наперадзе моцны сталёвы шчыт на 550 HP. Эфектыўныя міны і Зубасцік." } },
    zombie_gargantuar: { wave: 7, hp: 1500, armor: "0", speed: "0.25", name: { ru: "Гаргантюа", en: "Gargantuar", be: "Гарганцюа" }, desc: { ru: "Гигант на 1500 HP. Уничтожает растения с одного удара! Необходимы мины и замедление.", en: "Towering 1500 HP brute that smashes plants in one hit. Slow and blast him fast!", be: "Гігант на 1500 HP. Знішчае расліны з аднаго ўдару! Патрэбныя міны і запавольванне." } },
  },
};

// Account & Save system (localStorage + live bridge to server.py or desktop pvz.exe/pvz.py -> Documents/PvZ_Saves)
let serverSyncAvailable = false;
let API_BASE = "";
let pcBridgeAccount = "";
let pcBridgeAccounts = [];
let syncStatusMsg = "";
let syncStatusColor = "#68ca58";
let syncStatusUntil = 0;
let currentUserId = null;
let bestWave = 0;
let bestKills = 0;
let unlockedPlants = ["sunflower", "peashooter", "wallnut"];
let unlockedZombies = ["zombie"];

const LS_ACC_PREFIX = "pvz_acc_";
const LS_SET_PREFIX = "pvz_set_";
const LS_CURR_KEY = "pvz_current_account";
const PUBLIC_PLAY_URL = "https://demid815.github.io/pvz-game/play.html";
const LOCAL_BRIDGE_URL = "http://127.0.0.1:27750";

function setSyncStatus(msg, isErr = false) {
  syncStatusMsg = msg || "";
  syncStatusColor = isErr ? "#ea4c46" : "#68ca58";
  syncStatusUntil = performance.now() + 5000;
}

function encodeUtf8Base64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeUtf8Base64Url(tok) {
  let b64 = tok.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function buildSyncUrl(uid) {
  if (!uid || !/^\d{8}$/.test(uid)) return "";
  const prog = loadProgress(uid) || {
    best_wave: bestWave, best_kills: bestKills,
    unlocked_plants: unlockedPlants, unlocked_zombies: unlockedZombies,
  };
  const sett = {};
  for (const k of Object.keys(DEFAULT_SETTINGS)) sett[k] = SETTINGS[k];
  const payload = JSON.stringify({ u: uid, p: prog, s: sett });
  return `${PUBLIC_PLAY_URL}?sync=${encodeUtf8Base64Url(payload)}`;
}

function importSyncToken(raw) {
  if (!raw || typeof raw !== "string") return { ok: false };
  let txt = raw.trim();
  try {
    if (txt.includes("sync=")) {
      const u = new URL(txt.startsWith("http") ? txt : ("https://x/" + txt.replace(/^\/+/, "")));
      const qp = u.searchParams.get("sync");
      if (qp) txt = qp.trim();
    }
    let obj = null;
    if (txt.startsWith("{")) {
      obj = JSON.parse(txt);
    } else {
      if (txt.toUpperCase().startsWith("PVZ1-")) txt = txt.slice(5).trim();
      obj = JSON.parse(decodeUtf8Base64Url(txt));
    }
    if (!obj || typeof obj !== "object") return { ok: false };
    const uid = String(obj.u || currentUserId || "").trim();
    if (!/^\d{8}$/.test(uid)) return { ok: false };
    const prog = (obj.p && typeof obj.p === "object") ? obj.p : ("best_wave" in obj ? obj : null);
    if (!prog || typeof prog !== "object") return { ok: false };
    const sett = (obj.s && typeof obj.s === "object") ? obj.s : null;
    currentUserId = uid;
    saveProgress(uid, prog);
    if (sett) {
      for (const k of Object.keys(DEFAULT_SETTINGS)) {
        if (k in sett) SETTINGS[k] = sett[k];
      }
      saveUserSettings(uid);
    }
    saveCurrentAccount(uid);
    updateBestScores();
    loadUserSettings(uid);
    return { ok: true, uid };
  } catch (_) {
    return { ok: false };
  }
}

function consumeSyncUrlParam() {
  try {
    const url = new URL(location.href);
    const tok = url.searchParams.get("sync");
    if (!tok) return false;
    const res = importSyncToken(tok);
    if (res.ok) {
      url.searchParams.delete("sync");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
      setSyncStatus(t("sync_imported").replace("{id}", res.uid), false);
      return true;
    }
  } catch (_) {}
  return false;
}

async function _probeEndpoint(base) {
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), 700);
  try {
    const r = await fetch(`${base}/api/ping`, { cache: "no-store", signal: ctrl.signal });
    clearTimeout(tm);
    if (r.ok) {
      const j = await r.json();
      if (j && j.ok) return j;
    }
  } catch (_) {
    clearTimeout(tm);
  }
  return null;
}

async function checkServerSync(allowBridge = false) {
  const tryLocalOrigin = location.protocol !== "file:" && !location.hostname.endsWith("github.io");
  const candidates = [];
  if (tryLocalOrigin) candidates.push("");
  if (allowBridge && (location.hostname !== "127.0.0.1" && location.hostname !== "localhost" || API_BASE === LOCAL_BRIDGE_URL || !tryLocalOrigin)) {
    candidates.push(LOCAL_BRIDGE_URL);
  } else if (allowBridge && tryLocalOrigin && !serverSyncAvailable) {
    candidates.push(LOCAL_BRIDGE_URL);
  }
  for (const base of candidates) {
    const j = await _probeEndpoint(base);
    if (j) {
      serverSyncAvailable = true;
      API_BASE = base;
      pcBridgeAccount = j.current_account || "";
      pcBridgeAccounts = Array.isArray(j.accounts) ? j.accounts : [];
      if (!currentUserId && j.current_account && base === "") {
        currentUserId = j.current_account;
        localStorage.setItem(LS_CURR_KEY, currentUserId);
        await syncPullAccount(currentUserId);
      }
      return true;
    }
  }
  return false;
}

async function syncPullAccount(uid) {
  if (!serverSyncAvailable || !uid) return false;
  let found = false;
  try {
    const r1 = await fetch(`${API_BASE}/api/account/${uid}`, { cache: "no-store" });
    if (r1.ok) {
      const d = await r1.json();
      if (d && d.exists && d.data) {
        localStorage.setItem(LS_ACC_PREFIX + uid, JSON.stringify(d.data));
        found = true;
      }
    }
    const r2 = await fetch(`${API_BASE}/api/settings/${uid}`, { cache: "no-store" });
    if (r2.ok) {
      const s = await r2.json();
      if (s && s.exists && s.data) {
        localStorage.setItem(LS_SET_PREFIX + uid, JSON.stringify(s.data));
      }
    }
    if (found) {
      updateBestScores();
      loadUserSettings(uid);
    }
  } catch (_) {}
  return found;
}

function loadProgress(uid) {
  if (!uid) return null;
  try {
    const raw = localStorage.getItem(LS_ACC_PREFIX + uid);
    return raw ? JSON.parse(raw) : null;
  } catch (_) { return null; }
}

function saveProgress(uid, data) {
  if (!uid) return;
  try { localStorage.setItem(LS_ACC_PREFIX + uid, JSON.stringify(data)); } catch (_) {}
  if (serverSyncAvailable) {
    fetch(`${API_BASE}/api/account/${uid}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).catch(() => {});
  }
}

function loadUserSettings(uid) {
  SETTINGS = { ...DEFAULT_SETTINGS };
  if (!uid) return;
  try {
    const raw = localStorage.getItem(LS_SET_PREFIX + uid);
    if (raw) {
      const data = JSON.parse(raw);
      for (const k of Object.keys(DEFAULT_SETTINGS)) {
        if (k in data) SETTINGS[k] = data[k];
      }
    }
  } catch (_) {}
}

function saveUserSettings(uid) {
  if (!uid) return;
  const data = {};
  for (const k of Object.keys(DEFAULT_SETTINGS)) data[k] = SETTINGS[k];
  try { localStorage.setItem(LS_SET_PREFIX + uid, JSON.stringify(data)); } catch (_) {}
  if (serverSyncAvailable) {
    fetch(`${API_BASE}/api/settings/${uid}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).catch(() => {});
  }
}

function saveCurrentAccount(uid) {
  try { localStorage.setItem(LS_CURR_KEY, uid || ""); } catch (_) {}
  if (serverSyncAvailable) {
    fetch(`${API_BASE}/api/current_account`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid: uid || "" }),
    }).catch(() => {});
  }
}

function updateBestScores() {
  unlockedPlants = ["sunflower", "peashooter", "wallnut"];
  unlockedZombies = ["zombie"];
  bestWave = 0;
  bestKills = 0;
  if (!currentUserId) return;
  const data = loadProgress(currentUserId);
  if (!data) return;
  bestWave = data.best_wave || 0;
  bestKills = data.best_kills || 0;
  unlockedPlants = data.unlocked_plants || ["sunflower", "peashooter", "wallnut"];
  unlockedZombies = data.unlocked_zombies || ["zombie"];
}

function initAccountFromStorage() {
  if (consumeSyncUrlParam()) return;
  const saved = (localStorage.getItem(LS_CURR_KEY) || "").trim();
  if (saved && loadProgress(saved)) {
    currentUserId = saved;
    updateBestScores();
    loadUserSettings(currentUserId);
  }
}

// Sprite Loader with clean green/black background removal matching pvz.py
const SPRITE_SPECS = {
  sunflower: ["sunflower.png", 60, 60, "none"],
  peashooter: ["peashooter.png", 65, 65, "none"],
  wallnut: ["wallnut.png", 85, 75, "green"],
  wallnut_broken: ["wallnut_broken.png", 85, 75, "green"],
  snow_pea: ["snow_pea.png", 95, 80, "flood"],
  chomper: ["chomper.png", 120, 120, "none"],
  chomper_eating: ["chomper_eating.png", 120, 120, "none"],
  potato_mine: ["potato_mine.png", 60, 60, "flood"],
  potato_mine_armed: ["potato_mine_armed.png", 300, 300, "none"],
  zombie: ["zombie.png", 60, 100, "none"],
  zombie_cone: ["zombie_cone.png", 60, 100, "none"],
  zombie_bucket: ["zombie_bucket.png", 60, 100, "none"],
  zombie_gargantuar: ["zombie_gargantuar.png", 160, 240, "none"],
  zombie_newspaper: ["zombie_newspaper.png", 60, 100, "flood"],
  zombie_newspaper_angry: ["zombie_newspaper_angry.png", 60, 100, "none"],
  zombie_door: ["zombie_door.png", 110, 100, "none"],
  sun: ["sun.png", 50, 50, "none"],
  shovel: ["shovel.png", 40, 40, "green"],
  lawnmower: ["lawnmower.png", 60, 60, "none"],
  background: ["background.png", SCREEN_W, SCREEN_H, "none"],
  menu_bg: ["menu.png", SCREEN_W, SCREEN_H, "none"],
  loading: ["loading.png", SCREEN_W, SCREEN_H, "none"],
};

const RAW_SPRITES = {};
const CLEAN_ICONS = {};

function cleanSpriteCanvas(img, mode) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);
  if (mode === "none") return c;

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  if (mode === "green") {
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (g > 100 && g > r * 1.2 && g > b * 1.2) d[i + 3] = 0;
    }
  } else if (mode === "flood") {
    const cornerAlphas = [
      d[3],
      d[((w - 1) * 4) + 3],
      d[((h - 1) * w * 4) + 3],
      d[(((h - 1) * w + (w - 1)) * 4) + 3],
    ];
    if (cornerAlphas.every(a => a === 0)) return c;
    const vis = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let head = 0, tail = 0;
    const push = (x, y) => {
      const idx = y * w + x;
      if (!vis[idx]) { vis[idx] = 1; q[tail++] = idx; }
    };
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    while (head < tail) {
      const idx = q[head++];
      const p = idx * 4;
      const r = d[p], g = d[p + 1], b = d[p + 2];
      const isBlack = r < 35 && g < 35 && b < 35;
      const isGreen = Math.abs(r - 80) < 35 && Math.abs(g - 180) < 35 && Math.abs(b - 80) < 35;
      if (isBlack || isGreen) {
        d[p + 3] = 0;
        const x = idx % w, y = (idx / w) | 0;
        if (x + 1 < w) push(x + 1, y);
        if (x - 1 >= 0) push(x - 1, y);
        if (y + 1 < h) push(x, y + 1);
        if (y - 1 >= 0) push(x, y - 1);
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return c;
}

function cropOpaqueBounds(canvas) {
  const w = canvas.width, h = canvas.height;
  const d = canvas.getContext("2d").getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (d[(y * w + x) * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return canvas;
  const pad = 2;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const cw = maxX - minX + 1, ch = maxY - minY + 1;
  if (cw >= w - 4 && ch >= h - 4) return canvas;
  const out = document.createElement("canvas");
  out.width = cw; out.height = ch;
  out.getContext("2d").drawImage(canvas, minX, minY, cw, ch, 0, 0, cw, ch);
  return out;
}

function preloadAssets() {
  const entries = Object.entries(SPRITE_SPECS);
  const promises = entries.map(([key, [file, w, h, mode]]) => new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        const cleaned = cleanSpriteCanvas(img, mode);
        if (key === "background" || key === "menu_bg" || key === "loading") {
          const scaled = document.createElement("canvas");
          scaled.width = w; scaled.height = h;
          scaled.getContext("2d").drawImage(cleaned, 0, 0, w, h);
          RAW_SPRITES[key] = scaled;
        } else {
          RAW_SPRITES[key] = cleaned;
          CLEAN_ICONS[key] = cropOpaqueBounds(cleaned);
        }
      } catch (_) {}
      resolve();
    };
    img.onerror = () => resolve();
    img.src = "images/" + file;
  }));
  return Promise.all(promises);
}

// Audio Player
const MUSIC_TRACKS = ["Dark Ages Ultimate Battle.mp3", "Grasswalk.mp3", "Ultimate Battle.mp3"];
const audioEl = new Audio();
audioEl.loop = true;
let currentTrack = null;
let musicPaused = false;

function playTrack(name) {
  if (!name) return;
  if (currentTrack === name && musicPaused) {
    musicPaused = false;
    audioEl.volume = SETTINGS.music_volume / 100;
    audioEl.play().catch(() => {});
    return;
  }
  currentTrack = name;
  musicPaused = false;
  audioEl.src = "sounds/" + encodeURIComponent(name);
  audioEl.volume = SETTINGS.music_volume / 100;
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
}

function toggleMusicPause() {
  if (!currentTrack) {
    if (MUSIC_TRACKS.length) playTrack(MUSIC_TRACKS[1] || MUSIC_TRACKS[0]);
    return;
  }
  if (musicPaused) {
    musicPaused = false;
    audioEl.volume = SETTINGS.music_volume / 100;
    audioEl.play().catch(() => {});
  } else {
    musicPaused = true;
    audioEl.pause();
  }
}

function stopMusic() {
  audioEl.pause();
  audioEl.currentTime = 0;
  currentTrack = null;
  musicPaused = false;
}
