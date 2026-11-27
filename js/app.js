const { createApp, reactive } = Vue;

/* ---------- 共用工具 ---------- */
const toast = reactive({ msg: '', t: 0 });
const notify = m => { toast.msg = m; clearTimeout(toast.t); toast.t = setTimeout(() => toast.msg = '', 1500); };
const copy = async text => {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const a = document.createElement('textarea'); a.value = text; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
};

/* ---------- 首頁資料 ---------- */
const PROFILE = [['綽號', '小翔、翔翔、阿翔'], ['生日', '2000.12.24'], ['星座', '魔羯'], ['疾病', '脊髓肌肉萎縮症 (SMA)'], ['稱號', '醫護局戰神、萬年醫護'], ['RP 初衷', '在現實中許多事情無法體驗，透過 RP 來體驗人生！']];
const PC = [['處理器', 'Intel Core i9-12900'], ['主機板', '華碩 Z690P-D4'], ['記憶體', '金士頓 32GB / DDR4-3200'], ['顯示卡', 'ASUS RTX3080-O10G'], ['水冷', 'ASUS LC240'], ['電供', 'ASUS 750W / 80+ 銅牌'], ['機殼', 'TUF Gaming GT301'], ['滑鼠', 'Logitech G502 X'], ['鍵盤', 'Logitech G915 X'], ['主螢幕', 'MSI Optix G27C4 27"'], ['副螢幕', 'MSI MP161 E2'], ['麥克風', 'HyperX SoloCast']];
// [伺服器, 角色, 最終職位, 狀態, 色調, 已殺青]
const RECORDS = [
  ['桃源奇境3.0', '黃曉翔', '行政指揮官', '值勤中', 'ok', 0], ['魔法學院Magic Academy', '凱文．諾瓦克', '毒蛇魔法師', '與鵝嵋珊回家鄉', 'info', 1],
  ['AlphaG 3.0', '凱文．諾瓦克', '副院長', '去北極旅遊後回家鄉', 'info', 1], ['SpotLight', '黃曉翔', '專科醫生', '末日生存中', 'dead', 1],
  ['神秘小鎮', '黃曉翔', '友善人', '反省中', 'warn', 1], ['DUMP', '蘇承翔', '代理院長', '與姐姐回老家', 'info', 1],
  ['Exogen', '黃曉翔', '代理副院長', '死亡', 'dead', 1], ['這不是我熟悉的RP', '黃曉翔', '醫護 - 主任', '與咪嚕苦回老家養病', 'info', 1],
  ['桃源奇境2.0', '黃曉翔', '正式醫生', '穩定上班中', '', 1], ['ZAC', '歐曉翔', '餘燼醫生', '死亡', 'dead', 1],
  ['微光小鎮 3.0', '黃曉翔', '救護科導師', '死亡', 'dead', 1], ['殭屍跟我有個約會（佰安續章）', '黃曉翔', 'X-wing 指揮官', '與阿鳥前往莊園', 'info', 1],
  ['佰安市', '黃曉翔', '醫護 - 副院長', '跟院長回韓國', '', 1], ['AlphaG 2.0', '歐曉翔', '醫護 - 醫護局指揮官', '出國治療腦瘤', '', 1],
  ['Ark 方舟計畫', '黃曉翔', '醫護 - 副院長', '甜蜜生活中', 'info', 1], ['Knick', '凱文．諾瓦克', '醫護 - 實習', '返回家鄉', '', 1],
  ['逆行 Wuming', '黃志翔', '醫護 - 主治醫師', '出國進修', '', 1], ['紐約 NewYork', '黃曉翔', '醫護 - 主任', '死亡', 'dead', 1]
];
const TOOLS = [
  ['sop', 'fa-truck-medical', '大眾傷勢 SOP', '/me・/do 指令一鍵複製', 'var(--red)'],
  ['med', 'fa-pills', '臨床藥物查詢', '藥名、用途、劑量、途徑', 'var(--amber)'],
  ['case', 'fa-file-medical', '病例小助手', '依傷勢產生 SOAP 報告', 'var(--blue)'],
  ['wiki', 'fa-book-medical', '醫療術語百科', '縮寫與名詞速查', 'var(--teal)']
];
const VITALS = [['心跳 (HR)', '60 - 100 bpm'], ['呼吸 (RR)', '12 - 20 次/分鐘'], ['血壓 (BP)', '收縮壓 90-120 / 舒張壓 60-80 mmHg'], ['體溫', '36.5 ~ 37.5 °C'], ['血氧 (SpO₂)', '95% ~ 100%'], ['血糖 (空腹)', '70 - 100 mg/dL'], ['尿量', '≥ 0.5 mL/kg/hr'], ['意識 (GCS)', '正常 15 分'], ['膚色', '粉紅、乾燥（無發紺 / 濕冷）'], ['瞳孔', '約 2 - 4 mm，對光反應靈敏']];

/* ---------- 彈窗外框 ---------- */
const Modal = {
  props: ['title', 'dark'], emits: ['close'],
  template: `<div class="overlay" @click.self="$emit('close')"><section class="sheet" :class="{console: dark}" role="dialog" aria-modal="true">
    <header><h2>{{ title }}</h2><button class="x" @click="$emit('close')" aria-label="關閉"><i class="fas fa-xmark"></i></button></header>
    <div class="sheet-body"><slot /></div></section></div>`
};

/* ---------- 大眾傷勢 SOP ---------- */
const Sop = {
  components: { Modal }, emits: ['close'],
  data: () => ({ ver: null, type: '', line: 0, lines: [], vs: false, labels: SOP_LABELS, vitals: VITALS }),
  computed: { html() { return this.ver && this.type ? SOP_DATA[this.ver][this.type] : ''; } },
  watch: { html() { this.$nextTick(this.scan); } },
  methods: {
    scan() {
      this.lines = []; const root = this.$refs.body; if (!root) return;
      root.querySelectorAll('li,p').forEach(el => { if (/^\/(me|do|ame)/.test(el.textContent.trim())) { el.classList.add('cmd'); this.lines.push(el); } });
      this.line = 0; this.mark();
    },
    mark() {
      this.lines.forEach((el, i) => el.classList.toggle('on', i === this.line));
      const el = this.lines[this.line]; if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    async copyLine() { const el = this.lines[this.line]; if (el) { await copy(el.textContent.trim()); notify('已複製指令'); } },
    step(d) { const n = this.lines.length; this.line = (this.line + d + n) % n; this.mark(); },
    onClick(e) { const i = this.lines.indexOf(e.target.closest('.cmd')); if (i >= 0) { this.line = i; this.mark(); this.copyLine(); } },
    onKey(e) {
      if (!this.lines.length || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      const k = e.key;
      if (k === 'Enter') { e.preventDefault(); this.copyLine(); this.step(1); }
      else if (k === 'ArrowDown') { e.preventDefault(); this.step(1); }
      else if (k === 'ArrowUp') { e.preventDefault(); this.step(-1); }
      else if (k === ' ') { e.preventDefault(); this.copyLine(); }
      else if (k === 'Escape') { this.line = 0; this.mark(); }
    }
  },
  mounted() { document.addEventListener('keydown', this.onKey); },
  unmounted() { document.removeEventListener('keydown', this.onKey); },
  template: `<Modal title="大眾傷勢 SOP" dark @close="$emit('close')">
    <div v-if="!ver" class="pick">
      <button @click="ver='me'"><b>角色動作版</b><small>詳盡行為描述（/me）</small></button>
      <button @click="ver='do'"><b>系統狀態版</b><small>自動化邏輯指令（/do）</small></button>
    </div>
    <template v-else>
      <div class="bar">
        <select v-model="type" @change="$event.target.blur()"><option value="">請選擇傷勢項目</option><option v-for="(l, k) in labels" :key="k" :value="k">{{ l }}</option></select>
        <button class="btn ghost" @click="ver=null; type=''">切換版本（{{ ver==='me' ? '/me' : '/do' }}）</button>
      </div>
      <div v-if="!type" class="hint">
        <p><b>快速複製</b>：點任一行指令即可複製並標示為目前行。</p>
        <p><kbd>Enter</kbd> 複製並跳下一行　<kbd>Space</kbd> 只複製　<kbd>↑</kbd><kbd>↓</kbd> 換行　<kbd>Esc</kbd> 回第一行</p>
      </div>
      <div v-else ref="body" class="sop-body" v-html="html" @click="onClick"></div>
      <p class="note">本處置流程僅供 Roleplay (RP) 情境模擬使用，不代表現實專業醫療建議。現實中遇到緊急情況，請立即就醫。</p>
      <button class="btn ghost" style="margin-top:14px" @click="vs=!vs">{{ vs ? '隱藏' : '顯示' }}生理素質範圍</button>
      <ul v-if="vs" class="vs"><li v-for="v in vitals" :key="v[0]"><b>{{ v[0] }}：</b>{{ v[1] }}</li></ul>
    </template></Modal>`
};

/* ---------- 藥物查詢 ---------- */
const Meds = {
  components: { Modal }, emits: ['close'],
  data: () => ({ q: '', cat: 'all', cats: [['all', '全部'], ['ana', '麻醉'], ['painless', '止痛'], ['pressor', '升壓'], ['resp', '呼吸'], ['allergy', '過敏'], ['gi', '止血/消化'], ['psych', '精神/解毒']] }),
  computed: {
    rows() {
      const d = MEDICAL_DATA.drugs, q = this.q.trim().toLowerCase();
      if (!q) return this.cat === 'all' ? Object.values(d).flat() : d[this.cat];
      return Object.values(d).flat().filter(x => [x.enName, x.cnName, x.use, x.sideEffect].some(s => s && s.toLowerCase().includes(q)));
    }
  },
  methods: { route: t => t.replace('tag-', '').toUpperCase(), pick(c) { this.cat = c; this.q = ''; } },
  template: `<Modal title="臨床藥物查詢" @close="$emit('close')">
    <input type="text" v-model="q" placeholder="輸入藥名、用途或副作用搜尋…" style="width:100%">
    <div class="chips"><button v-for="c in cats" :key="c[0]" :class="{on: !q && cat===c[0]}" @click="pick(c[0])">{{ c[1] }}</button></div>
    <div class="scroll"><table v-if="rows.length" class="med"><thead><tr><th>藥名</th><th>用途</th><th>劑量</th><th>途徑</th><th>副作用 / 禁忌</th></tr></thead><tbody>
      <tr v-for="d in rows" :key="d.enName"><td data-l="藥名"><b>{{ d.enName }}</b><small>{{ d.cnName }}</small></td><td data-l="用途">{{ d.use }}</td>
        <td data-l="劑量"><span class="dose">{{ d.dose }}</span></td><td data-l="途徑"><span class="route" :class="route(d.type).toLowerCase()">{{ route(d.type) }}</span></td>
        <td data-l="注意"><small>副作用：{{ d.sideEffect }}</small><small>禁忌：{{ d.contra }}</small></td></tr></tbody></table>
      <p v-else class="muted">找不到與「{{ q }}」相關的藥物。試試英文名、中文名或用途。</p></div></Modal>`
};

/* ---------- SOAP 病例小助手 ---------- */
const PARTS = ['全身', '頭部', '頸部', '胸部', '腹部', '背部', '左手臂', '右手臂', '左腿部', '右腿部'];
const REASONS = [['外傷類', ['跌倒/擦撞', '拳頭/鈍器毆打', '刀械/銳器割傷', '槍擊']], ['事故類', ['車輛爆炸', '車內碰撞', '車禍']], ['其他', ['低血糖', '扭傷', '嗆水', '動物咬傷', '輕微觸電']]];
const SIGNS = { '擦挫傷': '{p}表皮紅腫滲血', '骨折': '{p}明顯畸形且活動受限', '骨裂': '{p}觸壓痛劇烈且腫脹', '低血糖': '意識模糊、冒冷汗且手腳發抖', '扭傷': '{p}關節腫脹、活動時劇痛且皮下瘀血', '嗆水': '劇烈咳嗽、呼吸急促且肺部有囉音', '銳器劃傷': '{p}傷口邊緣整齊並持續滲血', '撕裂傷': '{p}傷口不規則裂開且有深層組織外露', '皮下瘀青': '{p}呈現圓形大面積瘀血，觸診局部壓痛明顯', '輕微觸電': '{p}可見一至二度類灼傷紅斑，局部伴隨麻木與刺痛感' };
const CaseAsst = {
  components: { Modal }, emits: ['close'],
  data: () => ({ s: '', reason: '', sel: {}, extra: [], out: '', parts: PARTS, reasons: REASONS, types: Object.keys(MEDICAL_DATA.pLibrary) }),
  methods: {
    reset() { this.s = ''; this.reason = ''; this.sel = {}; this.extra = []; this.out = ''; },
    gen() {
      const inj = PARTS.filter(p => this.sel[p]).map(p => [p, this.sel[p]]);
      if (!inj.length) return notify('請至少選一個受傷部位');
      const g = {}; inj.forEach(([p, t]) => (g[t] = g[t] || []).push(p));
      const D = MEDICAL_DATA, a = [], o = [], steps = new Set(), edu = new Set();
      for (const t in g) {
        const ps = g[t].join('、'); a.push(ps + t); o.push((SIGNS[t] || '{p}呈現' + t + '徵象').replace('{p}', ps));
        (D.pLibrary[t] || []).forEach(x => steps.add(x)); if (D.eLibrary[t]) edu.add(`【${ps}${t}】${D.eLibrary[t]}`);
      }
      this.extra.forEach(x => steps.add(x)); if (this.extra.length) edu.add('請留意疫苗接種處有無紅腫熱痛，如有過敏反應請立即回診。');
      this.out = `S：主訴${this.s || '患處疼痛'}\nO：檢查發現${o.join('；')}\nA：${a.join(' 合併 ')}${this.reason ? ` (原因：${this.reason})` : ''}\nP：${[...steps].join(' → ')}\n(衛教：${edu.size ? [...edu].join('；') : '請遵照醫囑休息，如有不適隨時回診。'})`;
    },
    async cp() { await copy(this.out); notify('病例已複製'); }
  },
  template: `<Modal title="SOAP 病例小助手" dark @close="$emit('close')">
    <div class="form"><div class="col">
      <div><label>S　傷患主訴</label><input type="text" v-model="s" placeholder="例如：胸口中彈、意識不清"></div>
      <div><label>受傷原因 / 環境</label><select v-model="reason"><option value="">— 請選擇 —</option><optgroup v-for="g in reasons" :key="g[0]" :label="g[0]"><option v-for="r in g[1]" :key="r">{{ r }}</option></optgroup></select></div>
      <div><label>額外處置 / 疫苗</label><div class="checks"><label><input type="checkbox" v-model="extra" value="施打破傷風疫苗 (Tetanus)"> 破傷風</label><label><input type="checkbox" v-model="extra" value="施打狂犬病疫苗 (Rabies)"> 狂犬病</label></div></div>
    </div><div><label style="font-weight:700">A　傷勢細節（依部位選擇）</label><div class="parts">
      <div v-for="p in parts" :key="p"><span>{{ p }}</span><select v-model="sel[p]"><option value="">無</option><option v-for="t in types" :key="t">{{ t }}</option></select></div></div></div></div>
    <div class="acts"><button class="btn" @click="gen"><i class="fas fa-wand-magic-sparkles"></i> 產生報告</button><button class="btn ghost" @click="reset">重設</button></div>
    <div v-if="out" class="report"><header>診斷完成<button class="btn" @click="cp"><i class="fas fa-copy"></i> 複製報告</button></header><pre>{{ out }}</pre>
      <p class="note" style="margin:0">此報告僅供 Roleplay 醫療用途使用</p></div></Modal>`
};

/* ---------- 術語百科 ---------- */
const CAT_COLOR = { '檢查': '#17a2b8', '急救': '#dc3545', '臨床': '#6c757d', '病理': '#fd7e14', '監測': '#6610f2', '手術': '#28a745', '心理': '#d99a1e' };
const Wiki = {
  components: { Modal }, emits: ['close'],
  data: () => ({ q: '', cat: 'all', cats: [...new Set(Object.values(MEDICAL_DATA.wiki).map(i => i.cat))], colors: CAT_COLOR }),
  computed: {
    items() {
      const q = this.q.trim().toUpperCase();
      return Object.entries(MEDICAL_DATA.wiki).filter(([k, v]) => (this.cat === 'all' || v.cat === this.cat) && (!q || k.toUpperCase().includes(q) || v.desc.toUpperCase().includes(q)));
    }
  },
  template: `<Modal title="醫療術語百科" @close="$emit('close')"><div class="wiki">
    <nav><button :class="{on: cat==='all'}" @click="cat='all'">全部術語</button><button v-for="c in cats" :key="c" :class="{on: cat===c}" @click="cat=c">{{ c }}</button></nav>
    <div><input type="text" v-model="q" placeholder="搜尋術語名稱或關鍵字…" style="width:100%;margin-bottom:14px">
      <div class="scroll"><div v-for="[k, v] in items" :key="k" class="term" :style="{'--c': colors[v.cat] || '#888'}"><header><b>{{ k }}</b><span class="chip">{{ v.cat }}</span></header><p>{{ v.desc }}</p></div>
      <p v-if="!items.length" class="muted">查無相關術語，換個關鍵字試試。</p></div></div></div></Modal>`
};

/* ---------- 主程式 ---------- */
createApp({
  components: { Sop, Meds, CaseAsst, Wiki },
  data() {
    const ids = SERVERS.map(s => s.id), h = location.hash.slice(1);
    let saved = null; try { saved = localStorage.getItem('theme'); } catch (e) { }
    return {
      servers: SERVERS, view: ids.includes(h) ? h : 'home', tool: null, end: false, lb: null, toast, profile: PROFILE, pc: PC, records: RECORDS, tools: TOOLS,
      dark: true
    };
  },
  computed: { cur() { return this.servers.find(s => s.id === this.view); } },
  watch: { dark: { immediate: true, handler(v) { document.documentElement.dataset.theme = v ? 'dark' : 'light'; try { localStorage.setItem('theme', v ? 'dark' : 'light'); } catch (e) { } } } },
  methods: {
    go(id) { this.view = id; this.end = false; history.replaceState(null, '', '#' + id); window.scrollTo({ top: 0 }); },
    open(list, i) { this.lb = { list, i }; },
    nav(d) { const n = this.lb.list.length; this.lb.i = (this.lb.i + d + n) % n; },
    onKey(e) { if (!this.lb) return; if (e.key === 'Escape') this.lb = null; else if (e.key === 'ArrowRight') this.nav(1); else if (e.key === 'ArrowLeft') this.nav(-1); }
  },
  mounted() { document.addEventListener('keydown', this.onKey); },
  template: `<div>
  <header class="top"><div><h1>暈船仔丨小翔丨</h1><p>GTA-RP 角色資料夾・醫護局戰神</p></div>
    <svg class="ecg" viewBox="0 0 600 44" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1000" d="M0 24 H40 L48 8 L58 40 L66 14 L74 24 H150 L158 8 L168 40 L176 14 L184 24 H260 L268 8 L278 40 L286 14 L294 24 H370 L378 8 L388 40 L396 14 L404 24 H480 L488 8 L498 40 L506 14 L514 24 H600"/></svg></header>
  <div class="layout">
    <nav class="idx" aria-label="伺服器目錄"><button :class="{on: view==='home'}" @click="go('home')">扮演者本人</button>
      <button v-for="s in servers" :key="s.id" :class="{on: view===s.id}" @click="go(s.id)">{{ s.name }}</button></nav>
    <main>
      <section v-if="view==='home'">
        <div class="lead"><img class="avatar" src="./img/logo1.png" alt="小翔大頭貼"><div>
          <h2>關於我</h2><dl style="margin-top:10px"><template v-for="r in profile" :key="r[0]"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></template></dl></div></div>
        <div class="links"><a class="btn" href="https://www.twitch.tv/capricornxiang" target="_blank" rel="noopener"><i class="fab fa-twitch"></i> Twitch 直播</a>
          <a class="btn ghost" href="https://discord.gg/KweeuFJPyn" target="_blank" rel="noopener"><i class="fab fa-discord"></i> Discord 頻道</a></div>
        <h3>輔助扮演工具</h3>
        <div class="tools"><button v-for="t in tools" :key="t[0]" class="tool" :style="{'--c': t[4]}" @click="tool=t[0]"><i class="fas" :class="t[1]"></i><span><b>{{ t[2] }}</b><small>{{ t[3] }}</small></span></button></div>
        <h3>目前活躍伺服器</h3><p>桃源奇境3.0 <span class="chip ok" style="--c:var(--teal)">主要</span></p>
        <h3>RP 經歷紀錄</h3>
        <ol class="tl"><li v-for="r in records" :key="r[0]" :class="r[4]"><b>{{ r[0] }}</b><small>{{ r[1] }}・{{ r[2] }}</small>
          <span><span class="chip" :class="r[4]" :style="r[4] ? {'--c': 'var(--c)'} : ''">{{ r[3] }}</span><span v-if="r[5]" class="chip end">殺青</span></span></li></ol>
        <h3>電腦設備</h3><div class="pc"><div v-for="p in pc" :key="p[0]"><span>{{ p[0] }}</span><b>{{ p[1] }}</b></div></div>
      </section>
      <article v-else-if="cur" :key="cur.id">
        <div class="file-head"><button v-if="cur.cover" class="cover" @click="open([cur.cover], 0)"><img :src="cur.cover" :alt="cur.name"></button>
          <div><h2>{{ cur.name }}</h2><p class="role">{{ cur.role }}</p><div class="story" tabindex="0" v-html="cur.bodyHtml"></div>
            <div class="links"><a v-if="cur.link" class="btn" :href="cur.link" target="_blank" rel="noopener">查看角色完整故事</a>
              <button v-if="cur.ending" class="btn ghost" @click="end=!end">{{ end ? '收合結局' : '查看結局' }}</button></div>
            <div v-if="end" class="story ending"><p v-for="(l, i) in cur.ending" :key="i">{{ l }}</p></div></div></div>
        <h3>RP 回憶 <small class="muted">{{ cur.gallery.length }} 張</small></h3>
        <div v-if="cur.gallery.length" class="grid"><button v-for="(g, i) in cur.gallery" :key="g.src" @click="open(cur.gallery.map(x => x.src), i)"><img loading="lazy" :src="g.src" :alt="g.alt"></button></div>
        <p v-else class="muted">這個伺服器還沒有放回憶截圖。</p>
      </article>
    </main>
  </div>
  <div v-if="lb" class="lb" @click.self="lb=null"><button class="p" @click="nav(-1)" aria-label="上一張"><i class="fas fa-chevron-left"></i></button>
    <img :src="lb.list[lb.i]" alt=""><button class="n" @click="nav(1)" aria-label="下一張"><i class="fas fa-chevron-right"></i></button>
    <button class="c" @click="lb=null" aria-label="關閉"><i class="fas fa-xmark"></i></button><span>{{ lb.i + 1 }} / {{ lb.list.length }}</span></div>
  <Sop v-if="tool==='sop'" @close="tool=null" /><Meds v-if="tool==='med'" @close="tool=null" />
  <CaseAsst v-if="tool==='case'" @close="tool=null" /><Wiki v-if="tool==='wiki'" @close="tool=null" />
  <div v-if="toast.msg" class="toast" role="status">{{ toast.msg }}</div></div>`
}).mount('#app');