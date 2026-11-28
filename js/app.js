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
  props: ['title', 'dark', 'cls'], emits: ['close'],
  template: `<div class="overlay" @click.self="$emit('close')"><section class="sheet" :class="[{console: dark}, cls]" role="dialog" aria-modal="true">
    <header><h2>{{ title }}</h2><button class="x" @click="$emit('close')" aria-label="關閉"><i class="fas fa-xmark"></i></button></header>
    <div class="sheet-body"><slot /></div></section></div>`
};

/* ---------- 大眾傷勢 SOP ---------- */
// 傷勢分類：[群組名稱, 圖示, [SOP key...]]；沒列到的項目會自動歸入「其他」
const SOP_GROUPS = [
  ['外傷・傷口', 'fa-bandage', ['bleeding', 'laceration', 'foreign', 'stab_wound', 'animal_bite']],
  ['槍傷', 'fa-crosshairs', ['gsw_graze', 'bullet', 'gsw_surgery']],
  ['骨骼・關節', 'fa-bone', ['sprain', 'dislocation', 'fracture']],
  ['燒燙傷・理化', 'fa-fire', ['burn1', 'burn2', 'burn3', 'chemical_exposure', 'electric_shock_minimal']],
  ['胸腹・顱腦手術', 'fa-heart-pulse', ['pneumothorax', 'thoracotomyexploration', 'tamponade_plus', 'laparotomy', 'craniotomy']],
  ['急症・中毒', 'fa-kit-medical', ['cardiac_arrest', 'anaphylaxis', 'overdose', 'lavage', 'hypoglycemia', 'seizure', 'drowning']]
];
const Sop = {
  components: { Modal }, emits: ['close'],
  data: () => ({ ver: null, type: '', q: '', picking: false, line: 0, lines: [], vs: false, labels: SOP_LABELS, vitals: VITALS }),
  computed: {
    html() { return this.ver && this.type ? SOP_DATA[this.ver][this.type] : ''; },
    showPick() { return !this.type || this.picking; },
    groups() {
      const q = this.q.trim().toLowerCase(), L = this.labels, used = new Set(), out = [];
      const ok = k => !q || L[k].toLowerCase().includes(q) || k.toLowerCase().includes(q);
      SOP_GROUPS.forEach(([name, icon, keys]) => {
        const ks = keys.filter(k => k in L); ks.forEach(k => used.add(k));
        const f = ks.filter(ok); if (f.length) out.push({ name, icon, items: f.map(k => [k, L[k]]) });
      });
      const rest = Object.keys(L).filter(k => !used.has(k) && ok(k));
      if (rest.length) out.push({ name: '其他', icon: 'fa-notes-medical', items: rest.map(k => [k, L[k]]) });
      return out;
    },
    curIcon() { const g = SOP_GROUPS.find(g => g[2].includes(this.type)); return g ? g[1] : 'fa-notes-medical'; },
    pct() { return this.lines.length ? ((this.line + 1) / this.lines.length) * 100 : 0; }
  },
  watch: {
    html() { this.$nextTick(this.scan); },
    showPick(v) { if (v) this.lines = []; else this.$nextTick(this.scan); }
  },
  methods: {
    choose(k) { this.type = k; this.picking = false; this.q = ''; if (document.activeElement) document.activeElement.blur(); },
    reset() { this.ver = null; this.type = ''; this.q = ''; this.picking = false; this.lines = []; },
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
    step(d) { const n = this.lines.length; if (!n) return; this.line = (this.line + d + n) % n; this.mark(); },
    onClick(e) { const i = this.lines.indexOf(e.target.closest('.cmd')); if (i >= 0) { this.line = i; this.mark(); this.copyLine(); } },
    onKey(e) {
      if (!this.lines.length || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if (document.activeElement.closest && document.activeElement.closest('.cmdbar')) return;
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
  template: `<Modal title="大眾傷勢 SOP" dark cls="sop" @close="$emit('close')">
    <div v-if="!ver" class="pick">
      <button @click="ver='me'"><i class="fas fa-user-nurse ico"></i><span class="tag">/me</span><b>角色動作版</b><small>詳盡行為描述，適合在對話欄逐行表演</small><span class="go">選擇此版本 <i class="fas fa-arrow-right"></i></span></button>
      <button @click="ver='do'"><i class="fas fa-microchip ico"></i><span class="tag">/do</span><b>系統狀態版</b><small>自動化邏輯指令，描述狀態與處置結果</small><span class="go">選擇此版本 <i class="fas fa-arrow-right"></i></span></button>
    </div>
    <template v-else>
      <div class="sop-top">
        <button class="vbadge" @click="reset" title="切換版本"><span>{{ ver==='me' ? '/me' : '/do' }}</span><small>切換版本</small><i class="fas fa-arrows-rotate"></i></button>
        <label v-if="showPick" class="sbox"><i class="fas fa-magnifying-glass"></i><input type="text" v-model="q" placeholder="搜尋傷勢項目，例如：骨折、槍傷、燒燙傷"></label>
        <div v-else class="cur-inj"><i class="fas" :class="curIcon"></i><b>{{ labels[type] }}</b><button class="btn ghost" @click="picking=true">更換傷勢</button></div>
      </div>
      <div v-if="showPick" class="inj-groups">
        <div v-for="g in groups" :key="g.name" class="inj-group">
          <h4><i class="fas" :class="g.icon"></i>{{ g.name }}<small>{{ g.items.length }}</small></h4>
          <div class="inj-grid"><button v-for="it in g.items" :key="it[0]" class="inj" :class="{on: it[0]===type}" @click="choose(it[0])">{{ it[1] }}</button></div>
        </div>
        <p v-if="!groups.length" class="muted">找不到與「{{ q }}」相關的傷勢項目。</p>
        <div class="keys"><b>快速複製</b><span>點任一行指令即可複製並標示為目前行</span>
          <span><kbd>Enter</kbd> 複製並跳下一行</span><span><kbd>Space</kbd> 只複製</span><span><kbd>↑</kbd><kbd>↓</kbd> 換行</span><span><kbd>Esc</kbd> 回第一行</span></div>
      </div>
      <template v-else>
        <div v-if="lines.length" class="cmdbar">
          <span class="cnt">第 <b>{{ line + 1 }}</b> / {{ lines.length }} 行</span>
          <div class="prog"><i :style="{width: pct + '%'}"></i></div>
          <button @mousedown.prevent @click="step(-1)" aria-label="上一行"><i class="fas fa-chevron-up"></i></button>
          <button @mousedown.prevent @click="step(1)" aria-label="下一行"><i class="fas fa-chevron-down"></i></button>
          <button class="copy" @mousedown.prevent @click="copyLine"><i class="fas fa-copy"></i> 複製此行</button>
        </div>
        <div ref="body" class="sop-body" v-html="html" @click="onClick"></div>
      </template>
      <p class="note">本處置流程僅供 Roleplay (RP) 情境模擬使用，不代表現實專業醫療建議。現實中遇到緊急情況，請立即就醫。</p>
      <button class="btn ghost vs-btn" @click="vs=!vs"><i class="fas fa-heart-pulse"></i> {{ vs ? '隱藏' : '顯示' }}生理素質範圍</button>
      <ul v-if="vs" class="vs"><li v-for="v in vitals" :key="v[0]"><b>{{ v[0] }}</b>{{ v[1] }}</li></ul>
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
  data: () => ({ s: '', reason: '', sel: Object.fromEntries(PARTS.map(p => [p, ''])), extra: [], out: '', rep: null, parts: PARTS, reasons: REASONS, types: Object.keys(MEDICAL_DATA.pLibrary) }),
  computed: { n() { return PARTS.filter(p => this.sel[p]).length; } },
  methods: {
    reset() { this.s = ''; this.reason = ''; this.sel = Object.fromEntries(PARTS.map(p => [p, ''])); this.extra = []; this.out = ''; this.rep = null; },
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
      this.rep = { s: '主訴' + (this.s || '患處疼痛'), o: '檢查發現' + o.join('；'), a: a.join(' 合併 ') + (this.reason ? ` (原因：${this.reason})` : ''), p: [...steps], e: edu.size ? [...edu] : ['請遵照醫囑休息，如有不適隨時回診。'] };
      this.$nextTick(() => { const el = this.$refs.rep; if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
    },
    async cp() { await copy(this.out); notify('病例已複製'); }
  },
  template: `<Modal title="SOAP 病例小助手" cls="soap" @close="$emit('close')">
    <div class="soap-grid">
      <div class="soap-col">
        <section class="card"><h4><span class="sl">S</span>傷患主訴</h4><input type="text" v-model="s" placeholder="例如：胸口中彈、意識不清"></section>
        <section class="card"><h4><span class="ic"><i class="fas fa-location-crosshairs"></i></span>受傷原因 / 環境<small v-if="reason" class="cnt">{{ reason }}</small></h4>
          <div v-for="g in reasons" :key="g[0]" class="rgroup"><small>{{ g[0] }}</small>
            <div class="opts"><button v-for="r in g[1]" :key="r" type="button" class="opt" :class="{on: reason===r}" @click="reason = reason===r ? '' : r">{{ r }}</button></div></div></section>
        <section class="card"><h4><span class="ic"><i class="fas fa-syringe"></i></span>額外處置 / 疫苗</h4>
          <div class="checks"><label class="chk"><input type="checkbox" v-model="extra" value="施打破傷風疫苗 (Tetanus)"> 破傷風</label><label class="chk"><input type="checkbox" v-model="extra" value="施打狂犬病疫苗 (Rabies)"> 狂犬病</label></div></section>
      </div>
      <section class="card a-card"><h4><span class="sl">A</span>傷勢細節<small class="cnt">已選 {{ n }} / {{ parts.length }} 處</small></h4>
        <p class="sub">依部位選擇傷勢類型，相同類型會自動合併成同一筆診斷。</p>
        <div class="parts"><div v-for="p in parts" :key="p" class="part" :class="{on: sel[p]}"><span>{{ p }}</span>
          <select v-model="sel[p]"><option value="">無</option><option v-for="t in types" :key="t">{{ t }}</option></select></div></div></section>
    </div>
    <div class="soap-acts"><button class="btn ghost" @click="reset"><i class="fas fa-rotate-left"></i> 重設</button><button class="btn" @click="gen"><i class="fas fa-wand-magic-sparkles"></i> 產生報告</button></div>
    <div v-if="rep" ref="rep" class="report">
      <header><span><i class="fas fa-circle-check"></i> 診斷完成</span><button class="btn" @click="cp"><i class="fas fa-copy"></i> 複製報告</button></header>
      <dl class="rep">
        <div class="rep-row"><dt>S</dt><dd><small>主訴</small>{{ rep.s.replace(/^主訴/, '') }}</dd></div>
        <div class="rep-row"><dt>O</dt><dd><small>檢查發現</small>{{ rep.o.replace(/^檢查發現/, '') }}</dd></div>
        <div class="rep-row"><dt>A</dt><dd><small>診斷</small>{{ rep.a }}</dd></div>
        <div class="rep-row"><dt>P</dt><dd><small>處置流程</small><ol v-if="rep.p.length" class="steps"><li v-for="(x, i) in rep.p" :key="i"><span>{{ x }}</span></li></ol><span v-else class="muted">（此傷勢尚無對應處置流程）</span></dd></div>
        <div class="rep-row edu"><dt><i class="fas fa-book-medical"></i></dt><dd><small>衛教</small><ul><li v-for="(x, i) in rep.e" :key="i">{{ x }}</li></ul></dd></div>
      </dl>
      <details class="raw"><summary>純文字內容（複製的版本）</summary><pre>{{ out }}</pre></details>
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