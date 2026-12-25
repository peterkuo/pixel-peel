'use strict';

// 5 curated packs x 25 items each in BOTH zh-TW (125) and en (125) = 250 total clues.
const WORD_PACKS = [
  {
    id: 'songs',
    icon: 'music',
    title: { 'zh-TW': '華語經典歌名', en: 'Classic Songs' },
    items: {
      'zh-TW': [
        { word: '青花瓷', hint: '周杰倫' },
        { word: '稻香', hint: '周杰倫' },
        { word: '月亮代表我的心', hint: '鄧麗君' },
        { word: '十年', hint: '陳奕迅' },
        { word: '紅豆', hint: '王菲' },
        { word: '晴天', hint: '周杰倫' },
        { word: '七里香', hint: '周杰倫' },
        { word: '告白氣球', hint: '周杰倫' },
        { word: '海闊天空', hint: 'Beyond' },
        { word: '追夢人', hint: '鳳飛飛' },
        { word: '愛你', hint: '王心凌' },
        { word: '倔強', hint: '五月天' },
        { word: '突然好想你', hint: '五月天' },
        { word: '小幸運', hint: '田馥甄' },
        { word: '隱形的翅膀', hint: '張韶涵' },
        { word: '後來', hint: '劉若英' },
        { word: '體面', hint: '于文文' },
        { word: '演員', hint: '薛之謙' },
        { word: '童話', hint: '光良' },
        { word: '那些年', hint: '胡夏' },
        { word: '烏梅子醬', hint: '李榮浩' },
        { word: '光年之外', hint: '鄧紫棋' },
        { word: '孤勇者', hint: '陳奕迅' },
        { word: '浪子回頭', hint: '茄子蛋' },
        { word: '想見你想見你', hint: '八三夭' }
      ],
      en: [
        { word: 'Bohemian Rhapsody', hint: 'Queen' },
        { word: 'Hotel California', hint: 'Eagles' },
        { word: 'Billie Jean', hint: 'Michael Jackson' },
        { word: 'Imagine', hint: 'John Lennon' },
        { word: 'Smells Like Teen Spirit', hint: 'Nirvana' },
        { word: 'Sweet Child O Mine', hint: 'Guns N Roses' },
        { word: 'Yesterday', hint: 'The Beatles' },
        { word: 'Hey Jude', hint: 'The Beatles' },
        { word: 'Purple Rain', hint: 'Prince' },
        { word: 'Rolling in the Deep', hint: 'Adele' },
        { word: 'Shape of You', hint: 'Ed Sheeran' },
        { word: 'Take On Me', hint: 'a-ha' },
        { word: 'Africa', hint: 'Toto' },
        { word: 'Wonderwall', hint: 'Oasis' },
        { word: 'Mr. Brightside', hint: 'The Killers' },
        { word: 'Dancing Queen', hint: 'ABBA' },
        { word: 'Stairway to Heaven', hint: 'Led Zeppelin' },
        { word: 'Shake It Off', hint: 'Taylor Swift' },
        { word: 'Blinding Lights', hint: 'The Weeknd' },
        { word: 'Bad Guy', hint: 'Billie Eilish' },
        { word: 'Uptown Funk', hint: 'Mark Ronson' },
        { word: 'Fix You', hint: 'Coldplay' },
        { word: 'Hallelujah', hint: 'Leonard Cohen' },
        { word: 'Shallow', hint: 'Lady Gaga' },
        { word: 'Fly Me to the Moon', hint: 'Frank Sinatra' }
      ]
    }
  },
  {
    id: 'nightmarket',
    icon: 'utensils',
    title: { 'zh-TW': '台灣夜市美食', en: 'Street Food & Eats' },
    items: {
      'zh-TW': [
        { word: '大腸包小腸', hint: '米腸夾香腸' },
        { word: '臭豆腐', hint: '泡菜必配' },
        { word: '蚵仔煎', hint: '太白粉勾芡' },
        { word: '鹽酥雞', hint: '九層塔靈魂' },
        { word: '珍珠奶茶', hint: '國民手搖' },
        { word: '滷肉飯', hint: '肥瘦黃金比例' },
        { word: '芒果冰', hint: '夏日消暑' },
        { word: '胡椒餅', hint: '炭烤窯貼' },
        { word: '藥燉排骨', hint: '冬天暖胃' },
        { word: '鼎邊趖', hint: '基隆名物' },
        { word: '地瓜球', hint: '現壓澎澎' },
        { word: '潤餅捲', hint: '花生粉加滿' },
        { word: '木瓜牛奶', hint: '現打濃醇' },
        { word: '鐵板麵', hint: '加蛋淋黑胡椒' },
        { word: '愛玉冰', hint: '檸檬酸甜' },
        { word: '炭烤玉米', hint: '沙茶醬刷三層' },
        { word: '炸蛋蔥油餅', hint: '爆漿半熟蛋' },
        { word: '章魚燒', hint: '柴魚片會跳舞' },
        { word: '大餅包小餅', hint: '士林經典' },
        { word: '鴨血麻辣燙', hint: '豆腐吸滿湯' },
        { word: '豬血糕', hint: '香菜花生粉' },
        { word: '生煎包', hint: '底部金黃脆' },
        { word: '四神湯', hint: '薏仁蓮子' },
        { word: '青蛙下蛋', hint: '粉圓黑糖水' },
        { word: '刈包', hint: '台灣漢堡' }
      ],
      en: [
        { word: 'Bubble Tea', hint: 'Chewy tapioca' },
        { word: 'Pepper Bun', hint: 'Clay-oven pork' },
        { word: 'Stinky Tofu', hint: 'Pickled cabbage' },
        { word: 'Oyster Omelette', hint: 'Sweet chili sauce' },
        { word: 'Fish and Chips', hint: 'Malt vinegar' },
        { word: 'Takoyaki', hint: 'Octopus balls' },
        { word: 'Corn Dog', hint: 'Stick & mustard' },
        { word: 'Churros', hint: 'Cinnamon sugar' },
        { word: 'Pad Thai', hint: 'Crushed peanuts' },
        { word: 'Banh Mi', hint: 'Crispy baguette' },
        { word: 'Pretzel', hint: 'Coarse salt' },
        { word: 'Taco al Pastor', hint: 'Pineapple spit' },
        { word: 'Funnel Cake', hint: 'Powdered sugar' },
        { word: 'Creme Brulee', hint: 'Torched crust' },
        { word: 'Ramen', hint: 'Soft-boiled egg' },
        { word: 'Dim Sum', hint: 'Bamboo steamer' },
        { word: 'Gyoza', hint: 'Crispy skirt' },
        { word: 'Falafel Pita', hint: 'Tahini drizzle' },
        { word: 'Gelato', hint: 'Italian scoop' },
        { word: 'Waffle Fries', hint: 'Crisscross cut' },
        { word: 'Grilled Corn', hint: 'Butter & chili' },
        { word: 'Mango Shaved Ice', hint: 'Condensed milk' },
        { word: 'Pulled Pork Bao', hint: 'Steamed bun' },
        { word: 'Samosas', hint: 'Crisp triangle' },
        { word: 'Clam Chowder', hint: 'Bread bowl' }
      ]
    }
  },
  {
    id: 'movies',
    icon: 'film',
    title: { 'zh-TW': '電影名片', en: 'Iconic Movies' },
    items: {
      'zh-TW': [
        { word: '海角七號', hint: '國境之南' },
        { word: '霸王別姬', hint: '京劇經典' },
        { word: '臥虎藏龍', hint: '竹林輕功' },
        { word: '無間道', hint: '天台對峙' },
        { word: '賽德克巴萊', hint: '彩虹彼端' },
        { word: '不能說的秘密', hint: '四手聯彈' },
        { word: '讓子彈飛', hint: '鵝城縣長' },
        { word: '功夫', hint: '包租婆' },
        { word: '少林足球', hint: '黃金右腳' },
        { word: '食神', hint: '黯然銷魂飯' },
        { word: '神隱少女', hint: '油屋澡堂' },
        { word: '龍貓', hint: '公車站撐傘' },
        { word: '全面啟動', hint: '陀螺轉不停' },
        { word: '星際效應', hint: '書櫃摩斯密碼' },
        { word: '鐵達尼號', hint: '船頭張開手' },
        { word: '阿凡達', hint: '潘朵拉星球' },
        { word: '駭客任務', hint: '紅藥丸藍藥丸' },
        { word: '刺激一九九五', hint: '海報後挖隧道' },
        { word: '侏羅紀公園', hint: '水杯漣漪' },
        { word: '黑暗騎士', hint: '高譚市' },
        { word: '楚門的世界', hint: '攝影棚天空' },
        { word: '教父', hint: '無法拒絕的條件' },
        { word: '重慶森林', hint: '過期鳳梨罐頭' },
        { word: '陽光普照', hint: '把握時間掌握方向' },
        { word: '當男人戀愛時', hint: '台式浪漫' }
      ],
      en: [
        { word: 'Inception', hint: 'Spinning top' },
        { word: 'Interstellar', hint: 'Bookshelf cipher' },
        { word: 'The Matrix', hint: 'Red or blue pill' },
        { word: 'Jurassic Park', hint: 'Rippling water cup' },
        { word: 'Titanic', hint: 'Bow of the ship' },
        { word: 'The Godfather', hint: 'Unrefusable offer' },
        { word: 'The Dark Knight', hint: 'Gotham City' },
        { word: 'Pulp Fiction', hint: 'Glowing briefcase' },
        { word: 'Forrest Gump', hint: 'Box of chocolates' },
        { word: 'The Truman Show', hint: 'Painted sky dome' },
        { word: 'Spirited Away', hint: 'Bathhouse spirits' },
        { word: 'My Neighbor Totoro', hint: 'Rainy bus stop' },
        { word: 'Blade Runner', hint: 'Neon rain' },
        { word: 'Back to the Future', hint: '88 mph DeLorean' },
        { word: 'Toy Story', hint: 'Infinity and beyond' },
        { word: 'Finding Nemo', hint: 'P. Sherman 42' },
        { word: 'The Lion King', hint: 'Pride Rock' },
        { word: 'Shawshank Redemption', hint: 'Poster tunnel' },
        { word: 'Good Will Hunting', hint: 'MIT chalkboard' },
        { word: 'Gladiator', hint: 'Colosseum sand' },
        { word: 'Parasite', hint: 'Basement stairs' },
        { word: 'Whiplash', hint: 'Not my tempo' },
        { word: 'La La Land', hint: 'Observatory dance' },
        { word: 'Avatar', hint: 'Pandora moons' },
        { word: 'Star Wars', hint: 'Binary sunset' }
      ]
    }
  },
  {
    id: 'idioms',
    icon: 'book',
    title: { 'zh-TW': '成語俗諺', en: 'Idioms & Proverbs' },
    items: {
      'zh-TW': [
        { word: '畫龍點睛', hint: '關鍵一筆' },
        { word: '井底之蛙', hint: '見識狹隘' },
        { word: '一舉兩得', hint: '雙重收穫' },
        { word: '對牛彈琴', hint: '講了白講' },
        { word: '盲人摸象', hint: '以偏概全' },
        { word: '塞翁失馬', hint: '焉知非福' },
        { word: '破釜沉舟', hint: '不留退路' },
        { word: '胸有成竹', hint: '早有把握' },
        { word: '守株待兔', hint: '坐等機會' },
        { word: '掩耳盜鈴', hint: '自欺欺人' },
        { word: '刻舟求劍', hint: '不知變通' },
        { word: '望梅止渴', hint: '空想安慰' },
        { word: '朝三暮四', hint: '反覆無常' },
        { word: '畫蛇添足', hint: '多此一舉' },
        { word: '狐假虎威', hint: '借勢嚇人' },
        { word: '鶴立雞群', hint: '特別出眾' },
        { word: '水落石出', hint: '真相大白' },
        { word: '錦上添花', hint: '好上加好' },
        { word: '雪中送炭', hint: '及時相助' },
        { word: '半途而廢', hint: '中途放棄' },
        { word: '門庭若市', hint: '訪客絡繹' },
        { word: '一箭雙雕', hint: '同時命中' },
        { word: '虎頭蛇尾', hint: '有始無終' },
        { word: '班門弄斧', hint: '關公面前' },
        { word: '異想天開', hint: '腦洞超大' }
      ],
      en: [
        { word: 'Break a Leg', hint: 'Good luck' },
        { word: 'Piece of Cake', hint: 'Super easy' },
        { word: 'Bite the Bullet', hint: 'Face it bravely' },
        { word: 'Spill the Beans', hint: 'Tell the secret' },
        { word: 'Under the Weather', hint: 'Feeling sick' },
        { word: 'Once in a Blue Moon', hint: 'Very rarely' },
        { word: 'Cut Corners', hint: 'Take shortcuts' },
        { word: 'Hit the Sack', hint: 'Go to sleep' },
        { word: 'Cost an Arm and a Leg', hint: 'Very expensive' },
        { word: 'Let the Cat Out', hint: 'Leak the truth' },
        { word: 'Barking Up Wrong Tree', hint: 'Blaming wrongly' },
        { word: 'Beat Around the Bush', hint: 'Avoid the point' },
        { word: 'Burn Midnight Oil', hint: 'Work late' },
        { word: 'Devil in the Details', hint: 'Small traps' },
        { word: 'Elephant in the Room', hint: 'Obvious taboo' },
        { word: 'Fish Out of Water', hint: 'Uncomfortable' },
        { word: 'Hold Your Horses', hint: 'Slow down' },
        { word: 'Kill Two Birds', hint: 'One stone' },
        { word: 'No Pain No Gain', hint: 'Hard work' },
        { word: 'On Cloud Nine', hint: 'Pure joy' },
        { word: 'Silver Lining', hint: 'Bright side' },
        { word: 'Speak of the Devil', hint: 'They appear' },
        { word: 'Tip of the Iceberg', hint: 'Small part' },
        { word: 'Weather the Storm', hint: 'Survive trouble' },
        { word: 'Jump on Bandwagon', hint: 'Follow the trend' }
      ]
    }
  },
  {
    id: 'workplace',
    icon: 'briefcase',
    title: { 'zh-TW': '職場流行語', en: 'Workplace Buzz' },
    items: {
      'zh-TW': [
        { word: '滾動式修正', hint: '邊做邊改' },
        { word: '先求有再求好', hint: '上線優先' },
        { word: '跨部門溝通', hint: '開會馬拉松' },
        { word: '這個我確認一下', hint: '拖延金句' },
        { word: '下週一之前給你', hint: '週日晚加班' },
        { word: '共創雙贏', hint: '合作願景' },
        { word: '落地執行', hint: '別只畫大餅' },
        { word: '痛點與解方', hint: '簡報必備' },
        { word: '敏捷開發', hint: '每天站會' },
        { word: '無痛接軌', hint: '其實很痛' },
        { word: '全面賦能', hint: '工具升級' },
        { word: '資源盤點', hint: '人力不夠' },
        { word: '拉齊認知', hint: '先對齊' },
        { word: '垂直整合', hint: '一條龍' },
        { word: '生態系閉環', hint: '簡報結尾' },
        { word: '年底前搞定', hint: '時程壓力' },
        { word: '這不在我們範圍', hint: '完美閃球' },
        { word: '主管說再想想', hint: '重做第三版' },
        { word: '會議記錄晚點補', hint: '永遠沒補' },
        { word: '辛苦了先休息', hint: '下班前訊息' },
        { word: '我們再討論看看', hint: '暫時擱置' },
        { word: '下班前給我看', hint: '五點五十分' },
        { word: '這週比較忙', hint: '已讀不回' },
        { word: '幫我微調一下', hint: '大改八成' },
        { word: '保持彈性', hint: '隨時插單' }
      ],
      en: [
        { word: 'Circle Back', hint: 'Later meeting' },
        { word: 'Low Hanging Fruit', hint: 'Quick win' },
        { word: 'Think Outside Box', hint: 'Be creative' },
        { word: 'Move the Needle', hint: 'Real impact' },
        { word: 'Deep Dive', hint: 'Detailed look' },
        { word: 'Touch Base', hint: 'Quick check-in' },
        { word: 'Per My Last Email', hint: 'Polite anger' },
        { word: 'Bandwidth', hint: 'Free time' },
        { word: 'Synergy', hint: 'Team buzz' },
        { word: 'Ping Me Later', hint: 'Chat message' },
        { word: 'Table That Idea', hint: 'Park for now' },
        { word: 'Win Win Scenario', hint: 'Mutual gain' },
        { word: 'Quick Sync', hint: '30 min call' },
        { word: 'Paradigm Shift', hint: 'Big change' },
        { word: 'Boil the Ocean', hint: 'Too ambitious' },
        { word: 'Action Item', hint: 'Next step' },
        { word: 'On My Radar', hint: 'Aware of it' },
        { word: 'Hard Stop at Four', hint: 'Leave prompt' },
        { word: 'Game Changer', hint: 'Big launch' },
        { word: 'Take It Offline', hint: 'Talk privately' },
        { word: 'Double Click That', hint: 'Zoom in' },
        { word: 'North Star Metric', hint: 'Main KPI' },
        { word: 'Scope Creep', hint: 'Growing tasks' },
        { word: 'End of Day', hint: 'Deadline push' },
        { word: 'Loop Everyone In', hint: 'Reply all' }
      ]
    }
  }
];

function scoreTierForProgress(percent) {
  const p = Number.isFinite(percent) ? Math.max(0, Math.min(100, percent)) : 100;
  if (p <= 25) return { points: 5, key: 'tierLegend' };
  if (p <= 50) return { points: 3, key: 'tierSharp' };
  if (p <= 75) return { points: 2, key: 'tierSolid' };
  return { points: 1, key: 'tierClutch' };
}

// Mulberry32 deterministic PRNG so resize/replay keeps exact peel choreography.
function createRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

// Interleaves ink-bearing cells and background cells proportionally so every
// second of peeling unveils meaningful letter strokes instead of blank corners.
function buildPeelOrder(totalCells, inkIndices, seed) {
  const rng = createRng(seed);
  const inkSet = new Set(inkIndices);
  const ink = [];
  const bg = [];
  for (let i = 0; i < totalCells; i++) {
    if (inkSet.has(i)) ink.push(i);
    else bg.push(i);
  }
  shuffleInPlace(ink, rng);
  shuffleInPlace(bg, rng);

  const order = new Array(totalCells);
  const inkTotal = ink.length;
  const bgTotal = bg.length;
  let ii = 0;
  let bi = 0;
  for (let step = 0; step < totalCells; step++) {
    if (ii >= inkTotal) { order[step] = bg[bi++]; continue; }
    if (bi >= bgTotal) { order[step] = ink[ii++]; continue; }
    // Slightly prioritize revealing ink evenly across the timeline using ratio accumulator.
    const wantInk = ((step + 1) / totalCells) * inkTotal;
    if (ii < wantInk) order[step] = ink[ii++];
    else order[step] = bg[bi++];
  }
  return order;
}

function parseCustomDeck(rawText) {
  if (typeof rawText !== 'string') return [];
  const lines = rawText.split(/\r?\n/);
  const items = [];
  const seen = new Set();
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split('|');
    const word = (parts[0] || '').trim().slice(0, 40);
    const hint = (parts.slice(1).join('|') || '').trim().slice(0, 32);
    if (!word) continue;
    const dedupeKey = word.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    items.push({ word, hint });
  }
  return items;
}

if (typeof module !== 'undefined') {
  module.exports = { WORD_PACKS, scoreTierForProgress, buildPeelOrder, parseCustomDeck, createRng, shuffleInPlace };
}
