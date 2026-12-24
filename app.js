const state = {
  manifest: [],
  pack: null,
  items: [],
  index: 0,
  category: 'marketing',
  level: 'beginner',
  type: 'all',
  domain: 'all',
  mode: 'sequence',
};

const $ = (id) => document.getElementById(id);
const els = {
  card: $('card'),
  packTitle: $('packTitle'),
  packDesc: $('packDesc'),
  packCount: $('packCount'),
  frontBadge: $('frontBadge'),
  backBadge: $('backBadge'),
  frontIndex: $('frontIndex'),
  frontText: $('frontText'),
  frontHint: $('frontHint'),
  backTitle: $('backTitle'),
  backSubtitle: $('backSubtitle'),
  backDesc: $('backDesc'),
  exampleLabel: $('exampleLabel'),
  example: $('example'),
  domainSelect: $('domainSelect'),
};

const levelName = { beginner: '初级', intermediate: '中级', advanced: '高级' };
const categoryName = { marketing: '营销', business: '商贸增长', it: 'IT' };

function packMeta() {
  return state.manifest.find((pack) => pack.category === state.category && pack.level === state.level);
}

function normalizeItems(pack) {
  const terms = (pack.cards || []).map((card) => ({ ...card, kind: 'term' }));
  const questions = (pack.questions || []).map((item) => ({ ...item, kind: 'question' }));
  return [...terms, ...questions];
}

function filteredItems() {
  if (!state.pack) return [];
  const all = normalizeItems(state.pack);
  return all.filter((item) => {
    if (state.type !== 'all' && item.kind !== state.type) return false;
    if (state.domain !== 'all' && item.domain !== state.domain) return false;
    return true;
  });
}

async function loadPack() {
  const meta = packMeta();
  els.card.classList.remove('flipped');
  els.frontText.textContent = '…';
  if (!meta) {
    state.pack = null;
    state.items = [];
    render();
    return;
  }
  const response = await fetch(`./${meta.file}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  state.pack = await response.json();
  populateDomains();
  state.items = filteredItems();
  state.index = 0;
  if (state.mode === 'random') pickRandom(false);
  render();
}

function populateDomains() {
  const all = normalizeItems(state.pack);
  const domains = state.pack.domains || [];
  const previous = state.domain;
  els.domainSelect.innerHTML = '';
  const allOption = document.createElement('option');
  allOption.value = 'all';
  allOption.textContent = `全部领域（${all.length}）`;
  els.domainSelect.appendChild(allOption);
  domains.forEach((domain) => {
    const count = all.filter((item) => item.domain === domain.id).length;
    const option = document.createElement('option');
    option.value = domain.id;
    option.textContent = `${domain.name}（${count}）`;
    els.domainSelect.appendChild(option);
  });
  state.domain = [...els.domainSelect.options].some((option) => option.value === previous)
    ? previous
    : 'all';
  els.domainSelect.value = state.domain;
}

function current() {
  return state.items[state.index];
}

function badgeText(item) {
  const base = `${categoryName[state.category]} · ${levelName[state.level]}`;
  return item ? `${base} · ${item.domainName || ''} · ${item.kind === 'question' ? '问答' : '词卡'}` : base;
}

function fitFrontTerm() {
  const el = els.frontText;
  if (el.classList.contains('question-text') || el.classList.contains('segmented')) {
    el.style.fontSize = '';
    return;
  }

  // Size by length first, so a single word fits even before measurement.
  // Frequency (9 chars) at 18vw overflowed a phone card and split in two.
  const len = el.textContent.trim().length;
  const vw = len <= 4 ? 18 : len <= 6 ? 15 : len <= 9 ? 11.5 : len <= 12 ? 9.5 : len <= 16 ? 8 : len <= 22 ? 6.5 : 5.5;
  el.style.fontSize = `clamp(26px, ${vw}vw, 124px)`;

  const parentStyle = getComputedStyle(el.parentElement);
  const maxWidth = el.parentElement.clientWidth
    - parseFloat(parentStyle.paddingLeft)
    - parseFloat(parentStyle.paddingRight);
  if (!maxWidth) return;

  if (el.textContent.includes(' / ') && el.scrollWidth > maxWidth) {
    const escapeHtml = (text) => text
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
    el.classList.add('segmented');
    el.innerHTML = el.textContent
      .split(' / ')
      .map((part) => escapeHtml(part))
      .join('<br />/ ');
    return;
  }

  let size = parseFloat(getComputedStyle(el).fontSize);
  const minSize = 18;
  while (el.scrollWidth > maxWidth && size > minSize) {
    size = Math.max(minSize, size - 2);
    el.style.fontSize = `${size}px`;
  }
}

function render() {
  const meta = packMeta();
  const item = current();
  els.card.classList.remove('flipped');
  els.packTitle.textContent = meta ? meta.title : '未找到词包';
  els.packDesc.textContent = meta ? meta.description : '';
  els.packCount.textContent = meta
    ? `${meta.cardCount} 词卡 · ${meta.questionCount} 问答`
    : '';

  if (!item) {
    els.frontBadge.textContent = badgeText(null);
    els.backBadge.textContent = badgeText(null);
    els.frontBadge.className = `pill ${state.category === 'it' ? 'it' : ''}`;
    els.backBadge.className = els.frontBadge.className;
    els.frontIndex.textContent = '待补充';
    els.frontText.textContent = '待补充';
    els.frontText.className = 'term question-text';
    els.frontHint.innerHTML = '这个等级先留位置<br />后面往对应词包里填内容';
    els.backTitle.textContent = '词包位置已预留';
    els.backSubtitle.textContent = meta ? meta.file : '';
    els.backDesc.textContent = '以后新增词卡或问答时，只需要更新这个 JSON 文件，再提交到 GitHub。';
    els.exampleLabel.textContent = '补充方式';
    els.example.textContent = '把 status 改成 ready，并往 cards / questions 数组里添加内容。';
    requestAnimationFrame(fitFrontTerm);
    return;
  }

  els.frontBadge.textContent = badgeText(item);
  els.backBadge.textContent = badgeText(item);
  const badgeClass = `pill ${state.category === 'it' ? 'it' : ''} ${item.kind === 'question' ? 'question' : ''}`;
  els.frontBadge.className = badgeClass;
  els.backBadge.className = badgeClass;
  els.frontIndex.textContent = `${state.index + 1} / ${state.items.length}`;

  if (item.kind === 'question') {
    els.frontText.textContent = item.question;
    els.frontText.className = 'term question-text';
    els.frontHint.innerHTML = '先自己回答<br />点击卡片看短答案';
    els.backTitle.textContent = '短答案';
    els.backSubtitle.textContent = item.answer;
    els.backDesc.textContent = item.detail || '';
    els.exampleLabel.textContent = '记住一句';
    els.example.textContent = item.detail || item.answer;
  } else {
    els.frontText.textContent = item.term;
    els.frontText.className = 'term';
    els.frontHint.innerHTML = '先想一想它是什么意思<br />点击卡片翻面';
    els.backTitle.textContent = item.full;
    els.backSubtitle.textContent = item.zh;
    els.backDesc.textContent = item.desc;
    els.exampleLabel.textContent = '例子 / 公式';
    els.example.textContent = item.example || '—';
  }

  requestAnimationFrame(fitFrontTerm);
}

function pickRandom(renderAfter = true) {
  if (state.items.length <= 1) {
    state.index = 0;
  } else {
    let next = state.index;
    while (next === state.index) {
      next = Math.floor(Math.random() * state.items.length);
    }
    state.index = next;
  }
  if (renderAfter) render();
}

function move(step) {
  if (!state.items.length) return;
  if (state.mode === 'random' && step > 0) {
    pickRandom();
    return;
  }
  state.index = (state.index + step + state.items.length) % state.items.length;
  render();
}

function bindTabs(selector, key, afterChange) {
  document.querySelectorAll(selector).forEach((tab) => {
    tab.addEventListener('click', async () => {
      state[key] = tab.dataset[key];
      document.querySelectorAll(selector).forEach((item) =>
        item.classList.toggle('active', item === tab));
      await afterChange();
    });
  });
}

els.card.addEventListener('click', () => els.card.classList.toggle('flipped'));
els.card.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    els.card.classList.toggle('flipped');
  }
  if (event.key === 'ArrowRight') move(1);
  if (event.key === 'ArrowLeft') move(-1);
});
$('prevBtn').addEventListener('click', () => move(-1));
$('nextBtn').addEventListener('click', () => move(1));
$('flipBtn').addEventListener('click', () => els.card.classList.toggle('flipped'));
$('randomBtn').addEventListener('click', () => pickRandom());
window.addEventListener('resize', fitFrontTerm);

bindTabs('[data-category]', 'category', loadPack);
bindTabs('[data-level]', 'level', loadPack);
bindTabs('[data-type]', 'type', async () => {
  state.items = filteredItems();
  state.index = 0;
  if (state.mode === 'random') pickRandom(false);
  render();
});
els.domainSelect.addEventListener('change', () => {
  state.domain = els.domainSelect.value;
  state.items = filteredItems();
  state.index = 0;
  if (state.mode === 'random') pickRandom(false);
  render();
});
bindTabs('[data-mode]', 'mode', async () => {
  if (state.mode === 'random') pickRandom(false);
  render();
});

fetch('./data/packs.json')
  .then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })
  .then(async (manifest) => {
    state.manifest = manifest;
    await loadPack();
  })
  .catch(() => {
    els.packTitle.textContent = '词包加载失败';
    els.packDesc.textContent = '请刷新页面，或检查 data/packs.json 是否存在。';
    els.frontText.textContent = '加载失败';
    els.frontText.className = 'term question-text';
  });
