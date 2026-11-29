/* =========================================================
 * FocusLab · 专注训练小工具
 * 渲染进程主逻辑:窗口控制 + 标签切换 + 7 个训练模块
 * ========================================================= */

/* ---------- 工具函数 ---------- */
const $ = (id) => document.getElementById(id);
const RING_LEN = 2 * Math.PI * 100; // 628.3

// 本地存储封装(带日期重置的「今日」计数)
const Store = {
  get(key, def) {
    try { const v = localStorage.getItem('fl_' + key); return v === null ? def : JSON.parse(v); }
    catch (e) { return def; }
  },
  set(key, val) { try { localStorage.setItem('fl_' + key, JSON.stringify(val)); } catch (e) {} }
};

// 跨天重置今日专注次数
function ensureToday() {
  const today = new Date().toDateString();
  if (Store.get('lastDate', '') !== today) {
    Store.set('lastDate', today);
    Store.set('todayFocus', 0);
  }
}
ensureToday();

function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2200);
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function refreshStats() {
  $('todayFocus').textContent = Store.get('todayFocus', 0);
  $('totalMinutes').textContent = Store.get('totalMinutes', 0);
}

/* ---------- 窗口控制 ---------- */
function bindWindow() {
  $('winMin').addEventListener('click', () => {
    if (window.focusLab && window.focusLab.minimize) window.focusLab.minimize();
    else toast('已最小化');
  });
  $('winClose').addEventListener('click', () => {
    if (window.focusLab && window.focusLab.quit) window.focusLab.quit();
  });
}

/* ---------- 标签切换 ---------- */
function bindTabs() {
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.module').forEach(m => m.classList.remove('active'));
      $('m-' + tab.dataset.module).classList.add('active');
      Info.setModule(tab.dataset.module);
    });
  });
}

/* =========================================================
 * 练习说明:每个模块的方法与原理
 * ========================================================= */
const Info = {
  current: 'pomodoro',
  DATA: {
    pomodoro: {
      title: '番茄专注 · 方法与原理',
      how: '先写下当前要做的一件具体事情,点「开始专注」进入 25 分钟,期间只做这一件事;铃响后休息 5 分钟,再进入下一轮。每完成一个专注段计一次。',
      why: '番茄工作法把大任务切成可承受的时间块,降低启动阻力、对抗拖延;固定的「专注—休息」节律配合明确的截止时间,减少中途分心;每次完成带来的即时正反馈,会强化持续投入的习惯。'
    },
    breath: {
      title: '呼吸放松 · 方法与原理',
      how: '采用 4-7-8 呼吸法:用 4 秒吸气 → 屏息 7 秒 → 用 8 秒缓慢呼气,跟随圆环的缩放节奏,重复 4 轮。全程用鼻子吸气、口鼻呼气,肩颈放松。',
      why: '延长呼气会激活副交感神经(迷走神经),降低心率与压力激素水平,让身体从「战斗—逃跑」转向「休息—消化」;同时,把注意力锚定在呼吸计数上,能占据工作记忆、挤掉杂念,帮助在专注前先平静下来。'
    },
    schulte: {
      title: '舒尔特方格 · 方法与原理',
      how: '数字随机铺在格中,按顺序依次尽快点击(5×5 为 1 → 25,6×6 为 1 → 36)。目光尽量停留在方格中央,用余光搜索目标,减少眼球大幅移动。四种版式:一色(经典)、多色(数字随机着色,颜色为干扰项)、三角(三角格拼成一个大三角形,边缘是直线)、回形(外圈加中心形状的「回」字)。每种「规格 × 版式」的最佳成绩与近 10 局「均值」分开记录。',
      why: '它训练视觉搜索的广度与注意的分配、转移速度。中央注视配合周边搜索能扩大有效视野;计时和逐格反应时间提供即时反馈;6×6 因搜索范围更大、目标更密而更难;多色、三角、回形通过增加干扰刺激、打破规则网格,进一步提升选择性注意的抗干扰能力。'
    },
    sequence: {
      title: '序列记忆 · 方法与原理',
      how: '位置序列:记住格子闪烁的先后顺序,再按同样顺序点出;图片序列:记住图片出现的先后顺序,再从打乱的图片中按序点出;数字串:数字逐个闪现,再用下方数字键盘按顺序复述(例如 73915826,可把数字分成 739-158-26 这样的组块来记)。每过一关长度 +1,点错即结束。',
      why: '它训练工作记忆(通常一次只能保持约 4 个组块)。记住序列需要「编码—保持—复述」,再按序复现则考验保持与提取。数字串尤其能体现「分组打包」的作用:把一串数字拆成几个小段,每个小段视为一个组块,记忆容量就能显著提高,这也是记电话号码的常用策略。'
    },
    inhibit: {
      title: '前额叶抑制 · 方法与原理',
      how: '四种范式,每次 30 秒,按顶部切换:①色词——出现彩色字(如红色的「绿」),忽略字义,选文字的颜色;②反向——规则反过来,忽略颜色、选文字的含义;③Go/No-Go——绿色圆点要尽快点击,红色圆点要忍住不点;④侧抑制——只看中间箭头的方向,忽略两侧干扰箭头。',
      why: '它们共同测查执行功能中的抑制控制。认字、追颜色、跟随两侧箭头都属于自动化加工,而任务要求相反的受控反应,此时前额叶必须抑制自动冲动。色词/反向制造「字义—颜色」冲突;Go/No-Go 制造「看到就点」的运动冲动,考验反应抑制;侧抑制制造周边干扰。坚持练习可提升冲突监控与抑制效率。'
    },
    track: {
      title: '视觉追踪 · 方法与原理',
      how: '开局会有一个圆点闪烁标记,记住它;随后所有外观相同的圆点一起移动,用目光(而非手指)持续跟随目标;移动停止后,点出你追踪的那个圆点即过关。两种运动方式:穿透——球之间互不干扰、可相互穿过;碰撞——球之间会像台球一样弹性碰撞反弹,目标可能被撞离原路线,更考验持续追踪。关卡越高,圆点越多、速度越快、追踪时间越长。全程头保持不动,只靠眼睛追。每局跟丢时记录本局通过的关数,「均值」为近 10 局的平均。',
      why: '这一范式称为「多目标追踪」(MOT),考察动态场景下注意的分配与保持:目标与干扰物外观完全相同,只能靠持续的空间注意把它们区分开,依赖顶叶注意网络与眼动系统(平滑追踪眼动)的协同。碰撞模式额外加入不可预测的方向突变,逼迫注意系统不断更新目标的位置预测,更接近真实场景(如球场上人群与球的交错)。阅读时的逐行扫视、驾驶与球类运动中对多个移动目标的监控,都依赖这套能力。'
    },
    split: {
      title: '拆字配对 · 方法与原理',
      how: '屏幕一次只出现一对部件,以「辶」旁常见字为主,如「辶 寸」;先在心里把它们合成整字:想出来了点「辨认出」,直接进入下一对;没想出来点「没想象出」,揭示合成字,看清后自动进入下一对。一局 10 对,记录辨认数与平均反应,「均值」为近 10 局的平均辨认数。',
      why: '汉字识别依赖「部件水平加工」:熟练读者会把整字拆解为偏旁部件再组合,而非逐笔识别。快速完成「辶 寸 → 过」的拼合,需要视觉分析、部件—整字映射与词汇通达协同工作,对应大脑左侧梭状回「视觉词形区」的正字法加工。先在心里完成合成、再自评是否辨认出,把「提取尝试」放在揭示之前,能强化部件到整字的映射,常练有助于加深字感。'
    }
  },

  init() {
    $('infoBtn').addEventListener('click', () => Info.toggle());
    $('infoClose').addEventListener('click', () => Info.hide());
  },

  setModule(m) {
    Info.current = m;
    Info.hide();
  },

  toggle() {
    const panel = $('infoPanel');
    if (panel.classList.contains('show')) Info.hide();
    else Info.show();
  },

  show() {
    const d = Info.DATA[Info.current];
    $('infoTitle').textContent = d.title;
    $('infoHow').textContent = d.how;
    $('infoWhy').textContent = d.why;
    $('infoPanel').classList.add('show');
    $('infoBtn').classList.add('on');
  },

  hide() {
    $('infoPanel').classList.remove('show');
    $('infoBtn').classList.remove('on');
  }
};

/* =========================================================
 * 模块 1:番茄钟(25 分钟专注 / 5 分钟休息)
 * ========================================================= */
const Pomo = {
  FOCUS: 25 * 60,
  BREAK: 5 * 60,
  mode: 'focus',     // 'focus' | 'break'
  remaining: 25 * 60,
  running: false,
  round: 1,
  timer: null,
  endAt: 0,          // 运行中:结束的绝对时间戳(ms)

  init() {
    $('pomoStart').addEventListener('click', () => Pomo.toggle());
    $('pomoReset').addEventListener('click', () => Pomo.reset());
    $('pomoSkip').addEventListener('click', () => Pomo.skip());
    // 后台标签页的定时器会被浏览器降频,切回前台时立即按真实时间校正
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && Pomo.running) Pomo.tick();
    });
    Pomo.render();
  },

  toggle() {
    if (Pomo.running) {
      Pomo.pause();
    } else {
      Pomo.start();
    }
  },

  start() {
    Pomo.running = true;
    Pomo.endAt = Date.now() + Pomo.remaining * 1000;
    $('pomoStart').textContent = '暂停';
    clearInterval(Pomo.timer);
    Pomo.timer = setInterval(Pomo.tick, 500);
    Pomo.tick();
  },

  // 剩余时间由绝对时间算出:切标签页、锁屏、电脑休眠后回来依然准确
  tick() {
    Pomo.remaining = Math.max(0, Math.ceil((Pomo.endAt - Date.now()) / 1000));
    if (Pomo.remaining <= 0) Pomo.complete();
    else Pomo.render();
  },

  pause() {
    if (Pomo.running) Pomo.remaining = Math.max(0, Math.ceil((Pomo.endAt - Date.now()) / 1000));
    Pomo.running = false;
    Pomo.endAt = 0;
    clearInterval(Pomo.timer);
    $('pomoStart').textContent = '继续';
    Pomo.render();
  },

  reset() {
    Pomo.pause();
    Pomo.remaining = Pomo.mode === 'focus' ? Pomo.FOCUS : Pomo.BREAK;
    $('pomoStart').textContent = Pomo.mode === 'focus' ? '开始专注' : '开始休息';
    Pomo.render();
  },

  skip() {
    Pomo.complete(true);
  },

  complete(skipped) {
    clearInterval(Pomo.timer);
    Pomo.running = false;
    Pomo.endAt = 0;
    if (Pomo.mode === 'focus') {
      if (skipped) {
        toast('已跳过本次专注');   // 跳过不计数
      } else {
        Store.set('todayFocus', Store.get('todayFocus', 0) + 1);
        Store.set('totalMinutes', Store.get('totalMinutes', 0) + 25);
        refreshStats();
        toast('专注完成!休息一下 ☕');
      }
      Pomo.mode = 'break';
      Pomo.remaining = Pomo.BREAK;
    } else {
      if (!skipped) toast('休息结束,进入第 ' + (Pomo.round + 1) + ' 轮');
      Pomo.mode = 'focus';
      Pomo.remaining = Pomo.FOCUS;
      Pomo.round++;
    }
    $('pomoStart').textContent = Pomo.mode === 'focus' ? '开始专注' : '开始休息';
    Pomo.render();
  },

  render() {
    $('pomoTime').textContent = fmtTime(Pomo.remaining);
    $('pomoMode').textContent = Pomo.mode === 'focus' ? '专注' : '休息';
    $('pomoCycle').textContent = `第 ${Pomo.round} 轮 · 已 ${Store.get('todayFocus', 0)} 次`;
    const total = Pomo.mode === 'focus' ? Pomo.FOCUS : Pomo.BREAK;
    const progress = 1 - Pomo.remaining / total;
    const ring = $('pomoRing');
    ring.style.strokeDashoffset = RING_LEN * (1 - progress);
    ring.style.stroke = Pomo.mode === 'focus' ? 'var(--accent)' : 'var(--accent-2)';
    // 标签栏同步显示倒计时,切去别的页面也能看见
    document.title = Pomo.running
      ? `${fmtTime(Pomo.remaining)} · ${Pomo.mode === 'focus' ? '专注' : '休息'} · FocusLab`
      : 'FocusLab · 专注训练';
  }
};

/* =========================================================
 * 模块 2:呼吸放松(4-7-8 引导)
 * ========================================================= */
const Breath = {
  phases: [
    { name: '吸气', dur: 4, scale: 1.5 },
    { name: '屏息', dur: 7, scale: 1.5 },
    { name: '呼气', dur: 8, scale: 1.0 }
  ],
  running: false,
  done: 0,
  timer: null,

  init() {
    $('breathStart').addEventListener('click', () => Breath.start());
    $('breathStop').addEventListener('click', () => Breath.stop());
  },

  start() {
    if (Breath.running) return;
    Breath.running = true;
    $('breathStart').disabled = true;
    Breath.runPhase(0, 0);
  },

  stop() {
    Breath.running = false;
    clearInterval(Breath.timer);
    $('breathStart').disabled = false;
    $('breathLabel').textContent = '准备就绪';
    $('breathCount').textContent = '';
    $('breathCore').style.transform = 'scale(1)';
  },

  runPhase(idx, sec) {
    if (!Breath.running) return;
    const phase = Breath.phases[idx];
    if (sec === 0) {
      $('breathLabel').textContent = phase.name;
      $('breathCore').style.transition = `transform ${phase.dur}s ease-in-out`;
      $('breathCore').style.transform = `scale(${phase.scale})`;
    }
    $('breathCount').textContent = phase.dur - sec;
    if (sec >= phase.dur) {
      // 进入下一阶段
      const next = (idx + 1) % Breath.phases.length;
      if (next === 0) {
        // 完成一整轮
        Breath.done++;
        $('breathDone').textContent = Breath.done;
      }
      Breath.runPhase(next, 0);
    } else {
      Breath.timer = setTimeout(() => Breath.runPhase(idx, sec + 1), 1000);
    }
  }
};

/* =========================================================
 * 模块 3:舒尔特方格(5×5 按序点击)
 * 三种难度:一色(经典)/ 多色(抗颜色干扰)/ 三角、回形(整板不规则布局)
 * 手动控制:先「生成方格」准备,再点「开始计时」才开始计时
 * 记录每次正确点击的反应时间与平均反应时间
 * ========================================================= */
const Schulte = {
  size: 5,
  mode: 'mono',        // 'mono' | 'multi' | 'tri' | 'hollow'
  phase: 'idle',       // 'idle' 未生成 | 'ready' 已生成待开始 | 'running' 计时中
  cells: [],           // 一色/多色:[{ num, hex }];三角:[{ num, x, y, odd }];回形:[{ num, row, col }]
  tri: null,           // 三角布局的尺寸参数 { w, h, s, hh }
  hollowCols: 7,       // 回形布局的网格列数
  targets: [],         // 目标序列
  targetIdx: 0,
  startTs: 0,
  lastTs: 0,
  rtList: [],          // 每次正确点击的反应时间(ms)
  skipRt: false,       // 点击即开局时,启动那一击不计反应时间
  errors: 0,
  timer: null,
  running: false,

  COLORS: [
    { name: '红', hex: '#ef4444' },
    { name: '黄', hex: '#eab308' },
    { name: '蓝', hex: '#3b82f6' },
    { name: '绿', hex: '#22c55e' }
  ],
  MONO_HEX: '#e6e9f2',

  init() {
    $('schulteStart').addEventListener('click', () => Schulte.prepare());
    $('schulteGo').addEventListener('click', () => Schulte.go());
    document.querySelectorAll('#schulteMode .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => Schulte.setMode(btn.dataset.mode));
    });
    document.querySelectorAll('#schulteSize .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => Schulte.setSize(btn.dataset.size));
    });
    Schulte.renderBest(); Schulte.renderAvg();
  },

  setMode(mode) {
    if (Schulte.mode === mode) return;
    Schulte.mode = mode;
    document.querySelectorAll('#schulteMode .seg-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.mode === mode));
    Schulte.reset();
    Schulte.renderBest(); Schulte.renderAvg();
  },

  // 切换规格:5×5(25 格)或 6×6(36 格)
  setSize(s) {
    s = +s;
    if (Schulte.size === s) return;
    Schulte.size = s;
    document.querySelectorAll('#schulteSize .seg-btn').forEach(b =>
      b.classList.toggle('active', +b.dataset.size === s));
    Schulte.reset();
    Schulte.renderBest(); Schulte.renderAvg();
  },

  // 复位到「待生成」状态
  reset() {
    Schulte.stop();
    Schulte.cells = [];
    Schulte.targets = [];
    Schulte.targetIdx = 0;
    Schulte.rtList = [];
    Schulte.errors = 0;
    $('schulteBoard').innerHTML = '';
    $('schulteBoard').className = 'schulte-board' + (Schulte.size === 6 ? ' s6' : '');
    $('schulteBoard').removeAttribute('style');
    $('schulteNext').textContent = '--';
    $('schulteNext').style.color = '';
    $('schulteTime').textContent = '--';
    $('schulteErr').textContent = '0';
    $('schulteRt').textContent = '--';
    $('schulteRtAvg').textContent = '--';
    Schulte.setPhase('idle');
  },

  // 同步阶段、按钮与提示文案
  setPhase(p) {
    Schulte.phase = p;
    const go = $('schulteGo');
    const start = $('schulteStart');
    if (p === 'idle') {
      start.textContent = '生成方格';
      go.disabled = true;
      $('schulteHint').textContent = '点「生成方格」准备,点击数字 1 直接开始。';
    } else if (p === 'ready') {
      start.textContent = '重新生成';
      go.disabled = false;
      $('schulteHint').textContent = '已就绪:点击数字 1 即开始计时。';
    } else {
      start.textContent = '重新生成';
      go.disabled = true;
      $('schulteHint').textContent = `计时中,尽快按 1 → ${Schulte.size * Schulte.size} 依次点击。`;
    }
  },

  // 成绩按「规格 × 版式」分开记录(25 格与 36 格不可比)
  bestKey() { return 'schulteBest_' + Schulte.size + '_' + Schulte.mode; },
  // 近 10 局完成时间(用于求「平均用时」)
  recKey() { return 'schulteRec_' + Schulte.size + '_' + Schulte.mode; },
  renderAvg() {
    const rec = Store.get(Schulte.recKey(), []);
    $('schulteAvg').textContent = rec.length
      ? (rec.reduce((a, b) => a + b, 0) / rec.length).toFixed(1) + 's'
      : '--';
  },
  fmtBest(v) { return v === null || v === undefined ? '--' : v.toFixed(1) + 's'; },
  renderBest() { $('schulteBest').textContent = Schulte.fmtBest(Store.get(Schulte.bestKey(), null)); },

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  stop() { Schulte.running = false; clearInterval(Schulte.timer); },

  // 生成格子与目标序列(不开始计时);5×5 → 25 格,6×6 → 36 格
  build() {
    const n = Schulte.size * Schulte.size;
    const nums = Schulte.shuffle(Array.from({ length: n }, (_, i) => i + 1));
    // 目标顺序恒为 1 → n(与数字落在哪个位置无关)
    Schulte.targets = Array.from({ length: n }, (_, i) => ({ num: i + 1 }));
    Schulte.cells = [];

    if (Schulte.mode === 'tri') {
      // 整板呈大三角形:第 r 行放 2r+1 个三角格(5×5 共 1+3+5+7+9=25,6×6 共 +11=36)
      // 相邻格横向错开半个格、正倒交替 → 斜边与底边都是直线,无缝拼接
      const s = Schulte.size === 6 ? 42 : 50;
      const h = Math.round(s * 0.86);
      const W = Schulte.size * s;
      Schulte.tri = { w: W, h: Schulte.size * h, s, hh: h };
      let k = 0;
      for (let r = 0; r < Schulte.size; r++) {
        const cnt = 2 * r + 1;
        const off = (W - (r + 1) * s) / 2;   // 该行居中偏移(行宽随 r 递增)
        for (let c = 0; c < cnt; c++) {
          Schulte.cells.push({
            num: nums[k++],
            x: off + c * (s / 2),
            y: r * h,
            odd: c % 2 === 1
          });
        }
      }
      return;
    }

    if (Schulte.mode === 'hollow') {
      // 整板呈回形,两种规格都上下左右对称:
      //   5×5 → 7×7 外圈(24)+ 正中(1)= 25 格
      //   6×6 → 9×9 外圈(32)+ 中心菱形(4)= 36 格
      let MASK;
      if (Schulte.size === 6) {
        const DIA = [[3, 4], [4, 3], [4, 5], [5, 4]];
        MASK = Array.from({ length: 9 }, (_, r) =>
          Array.from({ length: 9 }, (_, c) =>
            (r === 0 || r === 8 || c === 0 || c === 8 ||
              DIA.some(([a, b]) => a === r && b === c)) ? 1 : 0));
      } else {
        MASK = [
          [1, 1, 1, 1, 1, 1, 1],
          [1, 0, 0, 0, 0, 0, 1],
          [1, 0, 0, 0, 0, 0, 1],
          [1, 0, 0, 1, 0, 0, 1],
          [1, 0, 0, 0, 0, 0, 1],
          [1, 0, 0, 0, 0, 0, 1],
          [1, 1, 1, 1, 1, 1, 1]
        ];
      }
      Schulte.hollowCols = MASK.length;
      let k = 0;
      MASK.forEach((row, r) => row.forEach((v, c) => {
        if (v) Schulte.cells.push({ num: nums[k++], row: r, col: c });
      }));
      return;
    }

    // 一色:数字同色;多色:每个数字随机一种颜色
    Schulte.cells = nums.map(n => ({
      num: n,
      hex: Schulte.mode === 'multi'
        ? Schulte.COLORS[Math.floor(Math.random() * Schulte.COLORS.length)].hex
        : Schulte.MONO_HEX
    }));
  },

  // 第一步:生成方格,等待手动开始
  prepare() {
    Schulte.stop();
    Schulte.build();
    Schulte.targetIdx = 0;
    Schulte.errors = 0;
    Schulte.rtList = [];
    $('schulteErr').textContent = '0';
    $('schulteTime').textContent = '0.0s';
    $('schulteRt').textContent = '--';
    $('schulteRtAvg').textContent = '--';
    Schulte.render();
    Schulte.updateNext();
    Schulte.setPhase('ready');
  },

  // 第二步:手动开始计时
  go() {
    if (Schulte.phase !== 'ready') return;
    Schulte.startTs = Date.now();
    Schulte.lastTs = Schulte.startTs;
    Schulte.running = true;
    Schulte.setPhase('running');
    Schulte.tick();
  },

  tick() {
    clearInterval(Schulte.timer);
    Schulte.timer = setInterval(() => {
      if (!Schulte.running) return;
      const t = (Date.now() - Schulte.startTs) / 1000;
      $('schulteTime').textContent = t.toFixed(1) + 's';
    }, 100);
  },

  render() {
    const board = $('schulteBoard');
    board.innerHTML = '';
    board.className = 'schulte-board'
      + (Schulte.size === 6 ? ' s6' : '')
      + (Schulte.mode === 'tri' ? ' tri' : Schulte.mode === 'hollow' ? ' hollow' : '');
    // 清掉上一种布局留下的内联尺寸/网格设置
    board.style.width = '';
    board.style.height = '';
    board.style.gridTemplateColumns = '';
    board.style.gridTemplateRows = '';

    if (Schulte.mode === 'tri') {
      // 按绝对坐标摆放三角格(错开半格拼接),棋盘尺寸随格子一起算好
      const g = Schulte.tri;
      board.style.width = g.w + 'px';
      board.style.height = g.h + 'px';
      Schulte.cells.forEach((cd, i) => {
        const cell = Schulte.makeCell(cd, i, cd.odd ? 'tri-down' : 'tri-up');
        cell.style.left = cd.x + 'px';
        cell.style.top = cd.y + 'px';
        cell.style.width = g.s + 'px';
        cell.style.height = g.hh + 'px';
        board.appendChild(cell);
      });
      return;
    }

    if (Schulte.mode === 'hollow') {
      // 9×9(或 7×7)网格里只填外圈与中心形状,空网格自然形成「回」字空洞
      // 224~228px:配合紧凑布局不超 540px 窗高(参见 styles.css)
      const px = Schulte.size === 6 ? 228 : 224;
      board.style.width = px + 'px';
      board.style.height = px + 'px';
      board.style.gridTemplateColumns = `repeat(${Schulte.hollowCols}, 1fr)`;
      board.style.gridTemplateRows = `repeat(${Schulte.hollowCols}, 1fr)`;
      Schulte.cells.forEach((cd, i) => {
        const cell = Schulte.makeCell(cd, i, 'hollow');
        cell.style.gridRow = cd.row + 1;
        cell.style.gridColumn = cd.col + 1;
        board.appendChild(cell);
      });
      return;
    }

    // 一色/多色:常规方格,列数随规格
    board.style.gridTemplateColumns = `repeat(${Schulte.size}, 1fr)`;
    Schulte.cells.forEach((cd, i) => {
      const cell = Schulte.makeCell(cd, i, '');
      cell.style.color = cd.hex;
      board.appendChild(cell);
    });
  },

  makeCell(cd, i, cls) {
    const cell = document.createElement('div');
    cell.className = 'schulte-cell' + (cls ? ' ' + cls : '');
    cell.textContent = cd.num;
    cell.addEventListener('click', () => Schulte.click(i, cell));
    return cell;
  },

  updateNext() {
    const el = $('schulteNext');
    const t = Schulte.targets[Schulte.targetIdx];
    if (!t) { el.textContent = '完成'; el.style.color = ''; return; }
    el.textContent = t.num;
    el.style.color = '';
  },

  click(i, cell) {
    // 生成后(ready)直接点格子即开局:第一击启动计时,免去先点「开始计时」
    if (Schulte.phase === 'ready') { Schulte.go(); Schulte.skipRt = true; }
    if (!Schulte.running) return;
    const cd = Schulte.cells[i];
    const t = Schulte.targets[Schulte.targetIdx];
    if (cd.num === t.num) {
      // 反应时间 = 距上次正确点击(或开局)的间隔
      const now = Date.now();
      const rt = now - Schulte.lastTs;
      Schulte.lastTs = now;
      if (Schulte.skipRt) {
        // 启动那一击本身是「开始」动作,不计入反应时间
        $('schulteRt').textContent = '--';
      } else {
        Schulte.rtList.push(rt);
        $('schulteRt').textContent = (rt / 1000).toFixed(2) + 's';
      }
      Schulte.skipRt = false;
      if (Schulte.rtList.length) {
        const avg = Schulte.rtList.reduce((a, b) => a + b, 0) / Schulte.rtList.length;
        $('schulteRtAvg').textContent = (avg / 1000).toFixed(2) + 's';
      }

      cell.classList.add('ok');
      cell.style.pointerEvents = 'none';
      Schulte.targetIdx++;
      Schulte.updateNext();
      if (Schulte.targetIdx >= Schulte.targets.length) Schulte.finish();
    } else {
      Schulte.skipRt = false;
      cell.classList.add('err');
      Schulte.errors++;
      $('schulteErr').textContent = Schulte.errors;
      setTimeout(() => cell.classList.remove('err'), 350);
    }
  },

  finish() {
    Schulte.running = false;
    clearInterval(Schulte.timer);
    const t = (Date.now() - Schulte.startTs) / 1000;
    $('schulteTime').textContent = t.toFixed(1) + 's';
    const avg = Schulte.rtList.length
      ? Schulte.rtList.reduce((a, b) => a + b, 0) / Schulte.rtList.length / 1000
      : 0;
    // 记录近 10 局完成时间,并刷新「平均用时」
    const rec = Store.get(Schulte.recKey(), []);
    rec.push(t);
    if (rec.length > 10) rec.shift();
    Store.set(Schulte.recKey(), rec);
    Schulte.renderAvg();
    Schulte.setPhase('idle');   // 结束后必须重新生成,避免直接重玩已点满的棋盘
    $('schulteHint').textContent = `本局 ${t.toFixed(1)} 秒 · 平均反应 ${avg.toFixed(2)} 秒 · 错 ${Schulte.errors} 次`;
    const key = Schulte.bestKey();
    const best = Store.get(key, null);
    if (best === null || t < best) {
      Store.set(key, t);
      $('schulteBest').textContent = t.toFixed(1) + 's';
      toast(`新纪录!${t.toFixed(1)} 秒 · 平均反应 ${avg.toFixed(2)} 秒 🎉`);
    } else {
      toast(`完成!${t.toFixed(1)} 秒 · 平均反应 ${avg.toFixed(2)} 秒 · 错 ${Schulte.errors} 次`);
    }
  }
};

/* =========================================================
 * 模块 4:序列记忆
 * 类型一「位置序列」:3×3 格子依次闪烁,按位置顺序复现
 * 类型二「图片序列」:逐张展示图片,再按出现的先后顺序点击对应图片
 * 类型三「数字串」:逐个闪现数字,再按顺序用键盘复述(数字广度)
 * ========================================================= */
const Seq = {
  IMGS: ['🍎', '🚗', '🐱', '⭐', '🌵', '🎈', '🐟', '🍄', '⚽'],
  DIGIT_MAX: 15,      // 数字串长度上限
  size: 9,
  type: 'position',   // 'position' | 'image' | 'digit'
  level: 1,
  sequence: [],
  inputIdx: 0,
  typed: '',
  showing: false,
  running: false,

  init() {
    $('seqStart').addEventListener('click', () => Seq.start());
    document.querySelectorAll('#seqType .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => Seq.setType(btn.dataset.type));
    });
    document.querySelectorAll('#seqKeypad .seq-key').forEach(k => {
      k.addEventListener('click', () => Seq.keyPress(k.dataset.key));
    });
    $('seqBest').textContent = Store.get('seqBest_' + Seq.type, 0);
    Seq.renderBoard();
    Seq.applyType();
  },

  setType(type) {
    if (Seq.type === type) return;
    Seq.type = type;
    document.querySelectorAll('#seqType .seg-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.type === type));
    Seq.running = false;
    Seq.showing = false;
    Seq.level = 1;
    Seq.typed = '';
    $('seqLevel').textContent = '1';
    $('seqBest').textContent = Store.get('seqBest_' + type, 0);
    $('seqStatus').textContent = Seq.tipText();
    Seq.applyType();
  },

  tipText() {
    if (Seq.type === 'digit') return '点击「开始」逐个闪现数字';
    return '点击「开始」展示序列';
  },

  // 按类型切换显示区域
  applyType() {
    const t = Seq.type;
    $('seqBoard').classList.toggle('hidden', t !== 'position');
    $('seqImgStage').classList.toggle('show', t === 'image' || t === 'digit');
    $('seqImgOptions').classList.toggle('show', t === 'image');
    $('seqKeypad').classList.remove('show');
    Seq.typed = '';
    const card = $('seqImgCard');
    card.style.fontSize = '';
    card.textContent = '?';
    if (t === 'image') $('seqImgOptions').innerHTML = '';
  },

  renderBoard() {
    const board = $('seqBoard');
    board.innerHTML = '';
    for (let i = 0; i < Seq.size; i++) {
      const cell = document.createElement('div');
      cell.className = 'seq-cell';
      cell.dataset.idx = i;
      cell.addEventListener('click', () => Seq.click(i, cell));
      board.appendChild(cell);
    }
  },

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  start() {
    Seq.level = 1;
    $('seqLevel').textContent = '1';
    if (Seq.type === 'image') $('seqImgOptions').innerHTML = '';
    Seq.newRound();
  },

  newRound() {
    Seq.inputIdx = 0;
    Seq.typed = '';
    Seq.running = true;
    Seq.showing = false;
    $('seqKeypad').classList.remove('show');
    $('seqLevel').textContent = Seq.level;
    $('seqStatus').textContent = Seq.type === 'digit' ? '记住数字...' : '记住顺序...';

    if (Seq.type === 'image') {
      // 图片已全部通关(最多 9 张不重复)
      if (Seq.level > Seq.IMGS.length) {
        Seq.running = false;
        $('seqStatus').textContent = '全部通关!图片序列已到上限 🎉';
        toast('图片序列全部通关!');
        return;
      }
      // 取 level 张互不相同的图片,顺序即题目
      Seq.sequence = Seq.shuffle(Seq.IMGS.slice()).slice(0, Seq.level);
      $('seqImgOptions').innerHTML = '';
      Seq.showImage(0);
    } else if (Seq.type === 'digit') {
      // 数字广度:长度从 4 起步,每关 +1
      const len = 3 + Seq.level;
      if (len > Seq.DIGIT_MAX) {
        Seq.running = false;
        $('seqStatus').textContent = '全部通关!数字串已到上限 🎉';
        toast('数字串全部通关!');
        return;
      }
      Seq.sequence = Array.from({ length: len }, () => Math.floor(Math.random() * 10));
      Seq.showDigit(0);
    } else {
      Seq.sequence = Array.from({ length: Seq.level }, () => Math.floor(Math.random() * Seq.size));
      Seq.show(0);
    }
  },

  /* ---- 位置序列 ---- */
  show(i) {
    Seq.showing = true;
    if (i >= Seq.sequence.length) {
      Seq.showing = false;
      $('seqStatus').textContent = '按顺序点击';
      return;
    }
    const cell = document.querySelector(`.seq-cell[data-idx="${Seq.sequence[i]}"]`);
    cell.classList.add('flash');
    setTimeout(() => {
      cell.classList.remove('flash');
      setTimeout(() => Seq.show(i + 1), 200);
    }, 500);
  },

  click(i, cell) {
    if (Seq.showing || !Seq.running || Seq.type !== 'position') return;
    const expect = Seq.sequence[Seq.inputIdx];
    if (i === expect) {
      cell.classList.add('user');
      setTimeout(() => cell.classList.remove('user'), 300);
      Seq.inputIdx++;
      if (Seq.inputIdx >= Seq.sequence.length) Seq.pass();
    } else {
      cell.classList.add('wrong');
      setTimeout(() => cell.classList.remove('wrong'), 400);
      Seq.fail();
    }
  },

  /* ---- 图片序列 ---- */
  showImage(i) {
    Seq.showing = true;
    const card = $('seqImgCard');
    if (i >= Seq.sequence.length) {
      Seq.showing = false;
      card.textContent = '?';
      Seq.renderImageOptions();
      $('seqStatus').textContent = '按先后顺序点击图片';
      return;
    }
    card.textContent = Seq.sequence[i];
    card.classList.remove('flash');
    void card.offsetWidth; // 重启动画
    card.classList.add('flash');
    setTimeout(() => Seq.showImage(i + 1), 800);
  },

  renderImageOptions() {
    const wrap = $('seqImgOptions');
    wrap.innerHTML = '';
    Seq.shuffle(Seq.IMGS.slice()).forEach(img => {
      const el = document.createElement('div');
      el.className = 'seq-img-opt';
      el.textContent = img;
      el.addEventListener('click', () => Seq.clickImage(img, el));
      wrap.appendChild(el);
    });
  },

  clickImage(img, el) {
    if (Seq.showing || !Seq.running || Seq.type !== 'image') return;
    if (img === Seq.sequence[Seq.inputIdx]) {
      el.classList.add('user', 'done');
      Seq.inputIdx++;
      if (Seq.inputIdx >= Seq.sequence.length) Seq.pass();
    } else {
      el.classList.add('wrong');
      setTimeout(() => el.classList.remove('wrong'), 400);
      Seq.fail();
    }
  },

  /* ---- 数字串 ---- */
  showDigit(i) {
    Seq.showing = true;
    const card = $('seqImgCard');
    card.style.fontSize = '';
    if (i >= Seq.sequence.length) {
      Seq.showing = false;
      Seq.openKeypad();
      return;
    }
    card.textContent = Seq.sequence[i];
    card.classList.remove('flash');
    void card.offsetWidth; // 重启动画
    card.classList.add('flash');
    setTimeout(() => Seq.showDigit(i + 1), 620);
  },

  openKeypad() {
    Seq.typed = '';
    $('seqKeypad').classList.add('show');
    Seq.renderTyped();
    $('seqStatus').textContent = '按顺序输入记住的数字';
  },

  // 按串长自适应字号,避免长串溢出卡片
  cardFont(len) {
    return Math.max(13, Math.min(34, Math.floor(178 / (len * 0.62)))) + 'px';
  },

  // 展示已输入的数字,未输入的用 · 占位
  renderTyped() {
    const card = $('seqImgCard');
    const len = Seq.sequence.length;
    card.style.fontSize = Seq.cardFont(len);
    card.textContent = Seq.typed + '·'.repeat(Math.max(0, len - Seq.typed.length));
  },

  keyPress(k) {
    if (!Seq.running || Seq.showing || Seq.type !== 'digit') return;
    if (!$('seqKeypad').classList.contains('show')) return;
    if (k === 'del') Seq.typed = Seq.typed.slice(0, -1);
    else if (k === 'clr') Seq.typed = '';
    else if (Seq.typed.length < Seq.sequence.length) Seq.typed += k;
    Seq.renderTyped();
    if (Seq.typed.length === Seq.sequence.length) {
      setTimeout(() => Seq.submitDigits(), 180);
    }
  },

  submitDigits() {
    if (!Seq.running) return;
    if (Seq.typed === Seq.sequence.join('')) Seq.pass();
    else Seq.fail();
  },

  /* ---- 过关 / 失败 ---- */
  pass() {
    const key = 'seqBest_' + Seq.type;
    const best = Store.get(key, 0);
    if (Seq.level > best) {
      Store.set(key, Seq.level);
      $('seqBest').textContent = Seq.level;
    }
    Seq.level++;
    $('seqStatus').textContent = `第 ${Seq.level} 关,长度 ${Seq.level}`;
    toast(`过关!进入第 ${Seq.level} 关`);
    setTimeout(() => Seq.newRound(), 900);
  },

  fail() {
    Seq.running = false;
    Seq.showing = false;
    $('seqKeypad').classList.remove('show');
    if (Seq.type === 'digit') {
      // 失败时展示正确答案,便于对照
      const card = $('seqImgCard');
      card.style.fontSize = Seq.cardFont(Seq.sequence.length);
      card.textContent = Seq.sequence.join('');
    }
    $('seqStatus').textContent = `失败,最高到第 ${Seq.level} 关`;
    toast(`挑战结束 · 最佳 ${Store.get('seqBest_' + Seq.type, 0)} 关`);
  }
};

/* =========================================================
 * 模块 5:前额叶抑制(4 种范式,限时 30 秒计分)
 *   色词:忽略字义,选文字颜色        (经典 Stroop)
 *   反向:忽略颜色,选文字含义        (反向 Stroop,切换成本更高)
 *   Go/No-Go:绿色圆点要点击,红色要忍住(反应抑制)
 *   侧抑制:只看中间箭头方向,忽略两侧干扰(Flanker)
 * ========================================================= */
const Inhibit = {
  colors: [
    { name: '红', hex: '#ef4444' },
    { name: '绿', hex: '#22c55e' },
    { name: '蓝', hex: '#3b82f6' },
    { name: '黄', hex: '#eab308' },
    { name: '紫', hex: '#a855f7' }
  ],
  duration: 30,
  type: 'stroop',   // 'stroop' | 'reverse' | 'gonogo' | 'flanker'
  remaining: 30,
  correct: 0,
  total: 0,
  running: false,
  locked: false,    // 单题是否已作答,防止连点重复计分
  timer: null,
  trialTimer: null, // Go/No-Go 的单题判定窗口
  current: null,

  RULES: {
    stroop: '忽略字义,选出文字显示的颜色',
    reverse: '忽略颜色,选出文字本身的含义',
    gonogo: '出现绿色圆点就点它,红色圆点要忍住不点',
    flanker: '只看中间箭头的方向,忽略两侧干扰箭头'
  },

  init() {
    $('inhStart').addEventListener('click', () => Inhibit.start());
    document.querySelectorAll('#inhType .seg-btn').forEach(b =>
      b.addEventListener('click', () => Inhibit.setType(b.dataset.type)));
    Inhibit.renderRule();
    Inhibit.renderBest();
  },

  pick(a) { return a[Math.floor(Math.random() * a.length)]; },
  shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  setType(t) {
    Inhibit.type = t;
    document.querySelectorAll('#inhType .seg-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.type === t));
    Inhibit.stop();
    Inhibit.resetView();
    Inhibit.renderRule();
    Inhibit.renderBest();
    $('inhStart').textContent = '开始';
    $('inhStart').disabled = false;
  },

  renderRule() { $('inhRule').textContent = Inhibit.RULES[Inhibit.type]; },
  bestKey() { return 'inhibitBest_' + Inhibit.type; },
  renderBest() { $('inhBest').textContent = Store.get(Inhibit.bestKey(), 0); },

  resetView() {
    const stage = $('inhStage');
    stage.className = 'inh-stage';
    stage.style.color = '';
    stage.textContent = '点「开始」';
    const opts = $('inhOptions');
    opts.innerHTML = '';
    opts.classList.add('hidden');
  },

  stop() {
    Inhibit.running = false;
    Inhibit.locked = false;
    clearInterval(Inhibit.timer);
    clearTimeout(Inhibit.trialTimer);
  },

  start() {
    Inhibit.stop();
    Inhibit.correct = 0;
    Inhibit.total = 0;
    Inhibit.remaining = Inhibit.duration;
    Inhibit.running = true;
    $('inhCorrect').textContent = '0';
    $('inhAcc').textContent = '--';
    $('inhTime').textContent = Inhibit.remaining;
    $('inhStart').textContent = '进行中...';
    $('inhStart').disabled = true;
    Inhibit.next();
    Inhibit.timer = setInterval(() => {
      Inhibit.remaining--;
      $('inhTime').textContent = Math.max(0, Inhibit.remaining);
      if (Inhibit.remaining <= 0) Inhibit.finish();
    }, 1000);
  },

  next() {
    if (!Inhibit.running) return;
    Inhibit.locked = false;
    clearTimeout(Inhibit.trialTimer);
    if (Inhibit.type === 'gonogo') Inhibit.nextGoNoGo();
    else if (Inhibit.type === 'flanker') Inhibit.nextFlanker();
    else Inhibit.nextColorWord(Inhibit.type === 'reverse');
  },

  // 色词 / 反向:一个彩色字 + 4 个颜色选项
  nextColorWord(reverse) {
    const word = Inhibit.pick(Inhibit.colors);
    let color;
    do { color = Inhibit.pick(Inhibit.colors); }
    while (color.name === word.name && Math.random() < 0.7);
    Inhibit.current = { word, color };

    const stage = $('inhStage');
    stage.className = 'inh-stage';
    stage.textContent = word.name;
    stage.style.color = color.hex;

    // 色词→答案是显示色;反向→答案是字义
    const answer = reverse ? word : color;
    const opts = [answer];
    const pool = Inhibit.colors.filter(c => c.name !== answer.name);
    while (opts.length < 4) opts.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    Inhibit.shuffle(opts);
    Inhibit.renderOptions(
      opts.map(o => ({ label: o.name, color: o.hex, value: o.name })),
      answer.name
    );
  },

  // 侧抑制:中间箭头 + 两侧干扰箭头,选方向
  nextFlanker() {
    const dir = Math.random() < 0.5 ? 'left' : 'right';
    const fl = Math.random() < 0.5 ? 'left' : 'right';
    const arrow = { left: '←', right: '→' };
    const stage = $('inhStage');
    stage.className = 'inh-stage arrow';
    stage.style.color = '';
    stage.innerHTML =
      `<span class="flank">${arrow[fl]}${arrow[fl]}</span>` +
      `<span class="mid">${arrow[dir]}</span>` +
      `<span class="flank">${arrow[fl]}${arrow[fl]}</span>`;
    Inhibit.current = { answer: dir };
    Inhibit.renderOptions([
      { label: '← 向左', value: 'left' },
      { label: '向右 →', value: 'right' }
    ], dir);
  },

  // Go / No-Go:绿色点它,红色忍住
  nextGoNoGo() {
    const isGo = Math.random() < 0.7;   // Go 试次更多,抑制难度更高
    const stage = $('inhStage');
    stage.className = 'inh-stage';
    stage.style.color = '';
    stage.innerHTML = '';
    const dot = document.createElement('div');
    dot.className = 'go-shape';
    dot.style.background = isGo ? '#22c55e' : '#ef4444';
    dot.style.boxShadow = isGo
      ? '0 0 18px rgba(34, 197, 94, 0.6)'
      : '0 0 18px rgba(239, 68, 68, 0.6)';
    dot.addEventListener('click', () => Inhibit.judgeGo(isGo, true));
    stage.appendChild(dot);
    Inhibit.current = { isGo };
    const opts = $('inhOptions');
    opts.innerHTML = '';
    opts.classList.add('hidden');
    // 单题窗口:到时间未反应即判定
    Inhibit.trialTimer = setTimeout(() => Inhibit.judgeGo(isGo, false), isGo ? 850 : 750);
  },

  judgeGo(isGo, responded) {
    if (!Inhibit.running || Inhibit.locked) return;
    Inhibit.locked = true;
    clearTimeout(Inhibit.trialTimer);
    const ok = isGo ? responded : !responded;   // Go 需点击;No-Go 需忍住
    Inhibit.total++;
    if (ok) Inhibit.correct++;
    // 反馈走「圆点缩小 + ✓/✗ 符号」通道,不再整屏闪绿/红
    // ——绿色/红色块会和下一题圆点的颜色混淆,难以分辨点击是否生效
    const stage = $('inhStage');
    const dot = stage.querySelector('.go-shape');
    if (dot) dot.classList.add('pop');
    const mark = document.createElement('div');
    mark.className = 'go-mark ' + (ok ? 'ok' : 'err');
    mark.textContent = ok ? '✓' : '✗';
    stage.appendChild(mark);
    Inhibit.updateScore();
    setTimeout(() => { mark.remove(); Inhibit.next(); }, ok ? 240 : 420);
  },

  renderOptions(list, answerValue) {
    const wrap = $('inhOptions');
    wrap.innerHTML = '';
    wrap.classList.remove('hidden');
    list.forEach(o => {
      const btn = document.createElement('button');
      btn.className = 'inh-opt';
      btn.textContent = o.label;
      if (o.color) btn.style.color = o.color;
      btn.addEventListener('click', () => Inhibit.answer(o, btn, answerValue));
      wrap.appendChild(btn);
    });
  },

  answer(o, btn, answerValue) {
    if (!Inhibit.running || Inhibit.locked) return;
    Inhibit.locked = true;
    Inhibit.total++;
    const ok = o.value === answerValue;
    if (ok) Inhibit.correct++;
    btn.style.background = ok ? 'rgba(110, 231, 183, 0.3)' : 'rgba(252, 165, 165, 0.3)';
    Inhibit.updateScore();
    setTimeout(() => Inhibit.next(), 150);
  },

  updateScore() {
    $('inhCorrect').textContent = Inhibit.correct;
    $('inhAcc').textContent = Inhibit.total
      ? Math.round(Inhibit.correct / Inhibit.total * 100) + '%'
      : '--';
  },

  finish() {
    Inhibit.running = false;
    clearInterval(Inhibit.timer);
    clearTimeout(Inhibit.trialTimer);
    $('inhStart').textContent = '再来一次';
    $('inhStart').disabled = false;
    const stage = $('inhStage');
    stage.className = 'inh-stage';
    stage.style.color = '';
    stage.textContent = '结束';
    const acc = Inhibit.total ? Math.round(Inhibit.correct / Inhibit.total * 100) : 0;
    const best = Store.get(Inhibit.bestKey(), 0);
    if (Inhibit.correct > best) {
      Store.set(Inhibit.bestKey(), Inhibit.correct);
      $('inhBest').textContent = Inhibit.correct;
      toast(`新纪录!正确 ${Inhibit.correct} 题 · 准确率 ${acc}% 🎉`);
    } else {
      toast(`完成!正确 ${Inhibit.correct} 题 · 准确率 ${acc}%`);
    }
  }
};

/* =========================================================
 * 模块 6:视觉追踪(多目标追踪 MOT)
 * 记住闪烁标记的目标圆点 → 所有点一起移动 → 停止后点出目标
 * 答对升关(干扰更多、更快、更久),答错归 1 重来
 * ========================================================= */
const Track = {
  R: 9,               // 圆点半径(px)
  level: 1,
  mode: 'through',    // 'through' 球之间穿透 | 'bounce' 球之间会碰撞
  phase: 'idle',      // 'idle' | 'mark' | 'track' | 'answer'
  target: -1,
  dots: [],           // { el, x, y, vx, vy }
  raf: 0,
  lastTs: 0,
  remain: 0,
  fw: 300, fh: 250,   // 场地尺寸缓存(防模块隐藏时量到 0)
  timers: [],

  // 关卡参数:干扰数 / 速度(px/s)/ 追踪时长(s)
  distract(L) { return Math.min(5 + Math.floor((L - 1) / 2), 9); },
  speed(L) { return Math.min(120 + (L - 1) * 16, 260); },
  dur(L) { return Math.min(4 + L, 10); },

  init() {
    $('trackStart').addEventListener('click', () => Track.start());
    $('trackStop').addEventListener('click', () => Track.reset());
    document.querySelectorAll('#trackMode .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => Track.setMode(btn.dataset.mode));
    });
    Track.renderBest();
    Track.renderAvg();
    Track.renderBar();
  },

  // 切换「穿透 / 碰撞」模式:回初始状态,重新从第 1 关开始
  setMode(mode) {
    if (Track.mode === mode) return;
    Track.mode = mode;
    document.querySelectorAll('#trackMode .seg-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.mode === mode));
    Track.reset();
    Track.renderBest();
    Track.renderAvg();
    $('trackHint').textContent = mode === 'bounce'
      ? '球会碰撞反弹。记住闪烁的圆点,眼光持续跟随,停止后点出它。'
      : '球可相互穿透。记住闪烁的圆点,眼光持续跟随,停止后点出它。';
  },

  // 两种模式的成绩分开记录(碰撞模式更难,混在一起会失真)
  key(k) { return Track.mode === 'bounce' ? k + 'Bounce' : k; },

  renderBest() { $('trackBest').textContent = Store.get(Track.key('trackBest'), 0); },
  // 近 10 局通过关数的均值
  renderAvg() {
    const rec = Store.get(Track.key('trackRec'), []);
    $('trackAvg').textContent = rec.length
      ? (rec.reduce((a, b) => a + b, 0) / rec.length).toFixed(1) + ' 关'
      : '--';
  },
  renderBar() {
    $('trackLevel').textContent = Track.level;
    $('trackDistract').textContent = Track.distract(Track.level);
    $('trackSpeed').textContent = Track.speed(Track.level);
    $('trackDur').textContent = Track.dur(Track.level);
  },

  msg(t) {
    const m = $('trackMsg');
    m.textContent = t;
    m.classList.toggle('hidden', !t);
  },

  clearTimers() { Track.timers.forEach(clearTimeout); Track.timers = []; },
  clearDots() {
    Track.dots.forEach(d => d.el.remove());
    Track.dots = [];
  },

  // 停止并回到初始状态(点错或点「停止」)
  reset() {
    Track.clearTimers();
    cancelAnimationFrame(Track.raf);
    Track.phase = 'idle';
    Track.clearDots();
    Track.level = 1;
    $('trackField').classList.remove('answer');
    $('trackStart').disabled = false;
    $('trackStop').disabled = true;
    Track.msg('点「开始」');
    Track.renderBar();
  },

  // 开一局(或答对后自动进入下一关)
  start() {
    Track.clearTimers();
    cancelAnimationFrame(Track.raf);
    Track.clearDots();
    Track.phase = 'mark';
    $('trackStart').disabled = true;
    $('trackStop').disabled = false;
    Track.renderBar();

    // 量场地;模块被切走时保持上次尺寸
    const f = $('trackField');
    if (f.offsetWidth > 50) { Track.fw = f.offsetWidth; Track.fh = f.offsetHeight; }

    const n = 1 + Track.distract(Track.level);
    const sp = Track.speed(Track.level);

    // 布点:随机、互不重叠、不贴墙
    const pts = [];
    for (let i = 0; i < n; i++) {
      let p, tries = 0;
      do {
        p = {
          x: 24 + Math.random() * (Track.fw - 48),
          y: 24 + Math.random() * (Track.fh - 48)
        };
        tries++;
      } while (tries < 200 && pts.some(q => (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < 42 * 42));
      pts.push(p);
    }

    Track.target = Math.floor(Math.random() * n);
    pts.forEach((p, i) => {
      const el = document.createElement('div');
      el.className = 'track-dot';
      if (i === Track.target) el.classList.add('mark');
      el.addEventListener('click', () => Track.pick(i));
      f.appendChild(el);
      const ang = Math.random() * Math.PI * 2;
      Track.dots.push({ el, x: p.x, y: p.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp });
    });
    Track.draw();
    Track.msg(`记住闪烁标记的圆点(共 ${n} 个,盯紧它)`);
    Track.timers.push(setTimeout(() => Track.run(), 1600));
  },

  draw() {
    Track.dots.forEach(d => {
      d.el.style.transform = `translate(${d.x - Track.R}px, ${d.y - Track.R}px)`;
    });
  },

  // 移动阶段:requestAnimationFrame 驱动,到时停下等待作答
  run() {
    Track.phase = 'track';
    Track.dots.forEach(d => d.el.classList.remove('mark'));
    Track.remain = Track.dur(Track.level);
    Track.lastTs = 0;
    const step = (ts) => {
      if (Track.phase !== 'track') return;
      if (!Track.lastTs) Track.lastTs = ts;
      const dt = Math.min((ts - Track.lastTs) / 1000, 0.05);
      Track.lastTs = ts;
      Track.remain -= dt;
      Track.msg(`目光跟随目标 · ${Math.max(0, Track.remain).toFixed(1)}s`);
      Track.dots.forEach(d => {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.x < Track.R) { d.x = Track.R; d.vx = Math.abs(d.vx); }
        if (d.x > Track.fw - Track.R) { d.x = Track.fw - Track.R; d.vx = -Math.abs(d.vx); }
        if (d.y < Track.R) { d.y = Track.R; d.vy = Math.abs(d.vy); }
        if (d.y > Track.fh - Track.R) { d.y = Track.fh - Track.R; d.vy = -Math.abs(d.vy); }
      });
      if (Track.mode === 'bounce') Track.collide();
      Track.draw();
      if (Track.remain <= 0) { Track.answer(); return; }
      Track.raf = requestAnimationFrame(step);
    };
    Track.raf = requestAnimationFrame(step);
  },

  // 球与球的碰撞:等质量弹性碰撞(交换法向速度分量),并分离重叠
  collide() {
    const R = Track.R;
    const dmin = R * 2;
    const dots = Track.dots;
    // 两轮:先分离重叠,再交换法向速度;多轮可化解三球以上的挤堆
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const a = dots[i], b = dots[j];
          let dx = b.x - a.x, dy = b.y - a.y;
          let dist = Math.hypot(dx, dy);
          if (dist >= dmin) continue;
          if (dist === 0) { dx = 1; dy = 0; dist = 1; } // 完全重合:给一个确定方向
          const nx = dx / dist, ny = dy / dist;
          const va = a.vx * nx + a.vy * ny;
          const vb = b.vx * nx + b.vy * ny;
          // 推开重叠部分
          const push = (dmin - dist) / 2;
          a.x -= nx * push; a.y -= ny * push;
          b.x += nx * push; b.y += ny * push;
          // 只有相互接近时才交换法向速度,避免接触后反复抖动
          if (va - vb > 0) {
            const dv = va - vb;
            a.vx -= dv * nx; a.vy -= dv * ny;
            b.vx += dv * nx; b.vy += dv * ny;
          }
          // 推挤后可能出界,立即夹回场地内
          a.x = Math.min(Math.max(a.x, R), Track.fw - R);
          a.y = Math.min(Math.max(a.y, R), Track.fh - R);
          b.x = Math.min(Math.max(b.x, R), Track.fw - R);
          b.y = Math.min(Math.max(b.y, R), Track.fh - R);
        }
      }
    }
    // 碰撞只改变方向,不改变快慢:把每球速率统一回本关速度
    const sp = Track.speed(Track.level);
    dots.forEach(d => {
      const s = Math.hypot(d.vx, d.vy);
      if (s < 1e-6) {
        const ang = Math.random() * Math.PI * 2;
        d.vx = Math.cos(ang) * sp; d.vy = Math.sin(ang) * sp;
      } else {
        d.vx = d.vx / s * sp; d.vy = d.vy / s * sp;
      }
    });
  },

  answer() {
    Track.phase = 'answer';
    $('trackField').classList.add('answer');
    Track.msg('停止!点出你追踪的那个圆点');
  },

  pick(i) {
    if (Track.phase !== 'answer') return;
    Track.phase = 'idle';
    const hit = i === Track.target;
    Track.dots[i].el.classList.add(hit ? 'hit' : 'miss');
    if (!hit) Track.dots[Track.target].el.classList.add('hit');
    $('trackField').classList.remove('answer');

    if (hit) {
      const passed = Track.level;
      if (passed > Store.get(Track.key('trackBest'), 0)) {
        Store.set(Track.key('trackBest'), passed);
        Track.renderBest();
        toast(`追踪新纪录:通过第 ${passed} 关 🎉`);
      }
      Track.msg('正确!进入下一关');
      Track.level++;
      Track.timers.push(setTimeout(() => { Track.renderBar(); Track.start(); }, 1100));
    } else {
      // 记录本局通过的关数(近 10 局求均值)后回到第 1 关
      const rec = Store.get(Track.key('trackRec'), []);
      rec.push(Track.level - 1);
      if (rec.length > 10) rec.shift();
      Store.set(Track.key('trackRec'), rec);
      Track.renderAvg();
      Track.msg('跟丢了,点「开始」重来');
      Track.level = 1;
      $('trackStart').disabled = false;
      $('trackStop').disabled = true;
      Track.renderBar();
    }
  }
};

/* =========================================================
 * 拆字配对:把一个字拆成两半(以辶旁常见字为主),选出拼合结果
 * ========================================================= */

// [整字, 右部件]——「辶」旁常见字
const SPLIT_POOL = [
  ['过', '寸'], ['边', '力'], ['达', '大'], ['这', '文'], ['远', '元'],
  ['运', '云'], ['还', '不'], ['进', '井'], ['近', '斤'], ['返', '反'],
  ['迟', '尺'], ['迫', '白'], ['述', '术'], ['迷', '米'], ['造', '告'],
  ['速', '束'], ['逗', '豆'], ['途', '余'], ['递', '弟'], ['逃', '兆'],
  ['道', '首'], ['选', '先'], ['送', '关'], ['适', '舌'], ['连', '车'],
  ['迹', '亦'], ['迁', '千'], ['逝', '折'], ['逊', '孙']
].map(([w, r]) => ({ w, r, l: '辶' }));

const Split = {
  round: [], idx: 0, ok: 0, rtSum: 0, t0: 0,
  playing: false, timers: [],

  shuffle(a) {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  init() {
    $('splitStart').addEventListener('click', () => Split.start());
    $('splitYes').addEventListener('click', () => Split.judge(true));
    $('splitNo').addEventListener('click', () => Split.judge(false));
    Split.renderAvg();
  },

  renderAvg() {
    const rec = Store.get('splitRec', []);
    $('splitAvg').textContent = rec.length
      ? (rec.reduce((a, b) => a + b, 0) / rec.length).toFixed(1) + '/10'
      : '--';
  },

  start() {
    Split.timers.forEach(clearTimeout);
    Split.timers = [];
    Split.round = Split.shuffle(SPLIT_POOL).slice(0, 10);
    Split.idx = 0;
    Split.ok = 0;
    Split.rtSum = 0;
    $('splitOk').textContent = '0';
    $('splitRt').textContent = '--';
    $('splitStart').disabled = true;
    $('splitYes').disabled = false;
    $('splitNo').disabled = false;
    $('splitHint').textContent = '心里合成整字,再自评:想出来点「辨认出」,想不出点「没想象出」。';
    Split.next();
  },

  next() {
    const it = Split.round[Split.idx];
    if (!it) { Split.end(); return; }
    $('splitIdx').textContent = (Split.idx + 1) + '/10';
    $('splitL').textContent = it.l;
    $('splitR').textContent = it.r;
    // 只隐藏上一对的合成字,此时不换文本——否则淡出的 0.3s 里会提前闪现下一对的字
    $('splitWord').classList.remove('show');
    $('splitStage').classList.remove('revealed');
    Split.t0 = performance.now();
    Split.playing = true;
  },

  // 自评:辨认出直接下一对;没想象出先揭示合成字
  judge(yes) {
    if (!Split.playing) return;
    const it = Split.round[Split.idx];
    Split.rtSum += (performance.now() - Split.t0) / 1000;
    Split.playing = false;
    if (yes) {
      Split.ok++;
      $('splitOk').textContent = Split.ok;
      Split.timers.push(setTimeout(() => { Split.idx++; Split.next(); }, 250));
    } else {
      // 揭示时才写入本对合成字(见 next 里的注释)
      $('splitWord').textContent = it.w;
      $('splitWord').classList.add('show');
      $('splitStage').classList.add('revealed');
      Split.timers.push(setTimeout(() => { Split.idx++; Split.next(); }, 1600));
    }
    $('splitRt').textContent = (Split.rtSum / (Split.idx + 1)).toFixed(2) + 's';
  },

  end() {
    const rt = Split.rtSum / Split.round.length;
    $('splitIdx').textContent = '10/10';
    // 复位展示区,避免最后一对的揭示状态留在屏幕上
    $('splitWord').classList.remove('show');
    $('splitStage').classList.remove('revealed');
    $('splitR').textContent = '?';
    $('splitHint').textContent = `本局辨认 ${Split.ok}/10 · 平均反应 ${rt.toFixed(2)} 秒`;
    const rec = Store.get('splitRec', []);
    rec.push(Split.ok);
    if (rec.length > 10) rec.shift();
    Store.set('splitRec', rec);
    Split.renderAvg();
    if (Split.ok === 10) toast(`拆字全辨认!平均反应 ${rt.toFixed(2)} 秒 🎉`);
    else toast(`拆字完成:辨认 ${Split.ok}/10 · 平均反应 ${rt.toFixed(2)} 秒`);
    $('splitStart').disabled = false;
    $('splitYes').disabled = true;
    $('splitNo').disabled = true;
  }
};

/* ---------- 启动 ---------- */
document.addEventListener('DOMContentLoaded', () => {
  // 移除 JS 自检提示层(若它还在,说明此前 JS 未执行)
  const fb = document.getElementById('jsFallback');
  if (fb) fb.remove();
  // 浏览器环境(非 Electron):加 web-mode 类,让小窗在页面上居中展示
  if (!window.focusLab) {
    document.documentElement.classList.add('web-mode');
    document.body.classList.add('web-mode');
  }
  bindWindow();
  bindTabs();
  Info.init();
  Pomo.init();
  Breath.init();
  Schulte.init();
  Seq.init();
  Inhibit.init();
  Track.init();
  Split.init();
  refreshStats();

  // PWA:仅当页面带有 manifest(多文件版)且通过 http(s) 访问时注册
  // 单文件版(file://)没有 sw.js,这里会自动跳过
  if (document.querySelector('link[rel="manifest"]') &&
      'serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});
