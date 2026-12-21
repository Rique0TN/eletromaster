// v57: ícones próprios do EletroMaster (traço, 24x24) no lugar dos emojis
(function () {
  const P = {
    raio: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor" stroke="none"/>',
    tomada: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M9 9v3M15 9v3M9.5 16h5"/>',
    prancheta: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4M9 10h6M9 14h6M9 18h3"/>',
    livro: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H20"/><path d="M9 8h7"/>',
    circuito: '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 6h4l4 6h2M7 18h4l4-6"/>',
    olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    duvida: '<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.3a2.8 2.8 0 1 1 4 2.6c-.8.4-1.3 1-1.3 1.8v.6M12 17.2h.01"/>',
    calc: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6h8v3H8zM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/>',
    lapis: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
    elo: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    capelo: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v5"/>',
    estrela: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z" fill="currentColor"/>',
    check: '<circle cx="12" cy="12" r="9.5"/><path d="M7.5 12.5l3 3 6-6.5"/>',
    nota: '<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 12h8M8 16h5"/>',
    grafico: '<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7"/><rect x="11" y="6" width="3" height="12"/><rect x="16" y="13" width="3" height="5"/>',
    recibo: '<path d="M6 2.5h12v19l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    dinheiro: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
    pdf: '<path d="M6 2.5h8l5 5v14H6z"/><path d="M14 2.5v5h5M9 13h6M9 17h6"/>',
    rua: '<path d="M8 3 4 21M16 3l4 18M12 4v3M12 10v3M12 16v3"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    porta: '<path d="M5 21V3h11v18M3 21h16"/><path d="M13 12h.01"/>',
    regua: '<rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>',
    lampada: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.4.4.5.9.5 1.5V16h6v-.6c0-.6.2-1.1.6-1.5A6 6 0 0 0 12 3z"/>',
    repetir: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
    dedo: '<path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10m0-1a1.5 1.5 0 0 1 3 0v2m0-1a1.5 1.5 0 0 1 3 0v4a7 7 0 0 1-7 7h-.5a6 6 0 0 1-4.6-2.2L4 15.5a1.6 1.6 0 0 1 2.4-2L9 15"/>',
    lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
    cadeadoAberto: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.7-1.5"/>',
    cadeado: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    impressora: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    brilho: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2 2.2.8-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    caneta: '<path d="M3 21c3-1 5-3 6-5l9-9-3-3-9 9c-2 1-4 3-3 8z"/><path d="M14 5l3 3"/>',
    pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',
    baixar: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    subir: '<path d="M12 15V3M7 8l5-5 5 5M4 20h16"/>',
    sync: '<path d="M20 12a8 8 0 0 1-14.3 5M4 12a8 8 0 0 1 14.3-5"/><path d="M19 3v4h-4M5 21v-4h4"/>',
    etiqueta: '<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
    janela: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18M4 12h16"/>',
    tijolo: '<rect x="3" y="5" width="18" height="14"/><path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19"/>',
    camera: '<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="3.5"/>',
    alvo: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/>',
    ferramenta: '<path d="M14.5 6a4 4 0 0 0 5 5L12 18.5a2.1 2.1 0 0 1-3-3z"/><path d="M15 9l-6-6-2 2 6 6"/>',
    palmas: '<path d="M7 11l4-4a1.4 1.4 0 0 1 2 2l-1 1 3-3a1.4 1.4 0 0 1 2 2l-3 3 2-2a1.4 1.4 0 0 1 2 2l-5 5a6 6 0 0 1-8.5-8.5L7 7.5a1.4 1.4 0 0 1 2 2z"/>',
    xis: '<circle cx="12" cy="12" r="9.5"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/>',
    pasta: '<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11H3z"/>',
    nuvem: '<path d="M7 19a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 19z"/>',
    ver: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  const MAP = { '🔌': 'tomada', '📋': 'prancheta', '⚡': 'raio', '📘': 'livro', '🔀': 'circuito', '👁': 'olho', '⚠️': 'alerta', '⚠': 'alerta', '❓': 'duvida', '🧮': 'calc', '✏️': 'lapis', '✏': 'lapis', '🔗': 'elo', '🎓': 'capelo', '⭐': 'estrela', '✅': 'check', '📝': 'nota', '📊': 'grafico', '🧾': 'recibo', '💰': 'dinheiro', '📄': 'pdf', '🛣️': 'rua', '🛣': 'rua', '☰': 'menu', '🚪': 'porta', '📏': 'regua', '💡': 'lampada', '🔁': 'repetir', '☝': 'dedo', '👆': 'dedo', '🗑️': 'lixo', '🗑': 'lixo', '🔓': 'cadeadoAberto', '🔒': 'cadeado', '🔐': 'cadeado', '🖨️': 'impressora', '🖨': 'impressora', '✨': 'brilho', '✍️': 'caneta', '✍': 'caneta', '👥': 'pessoas', '📥': 'baixar', '📤': 'subir', '🔄': 'sync', '🏷️': 'etiqueta', '🏷': 'etiqueta', '🪟': 'janela', '🧱': 'tijolo', '📷': 'camera', '🎯': 'alvo', '🛠️': 'ferramenta', '🛠': 'ferramenta', '👏': 'palmas', '❌': 'xis', '📁': 'pasta', '☁️': 'nuvem', '☁': 'nuvem' };
  const chaves = Object.keys(MAP).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RE = new RegExp('(' + chaves.join('|') + ')\uFE0F?', 'g');
  const svg = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
  const PULA = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, TITLE: 1 };
  function trocar(raiz) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: t => { const p = t.parentNode; if (!p || PULA[p.nodeName] || (p.closest && p.closest('svg'))) return NodeFilter.FILTER_REJECT; RE.lastIndex = 0; return RE.test(t.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    const nos = []; while (w.nextNode()) nos.push(w.currentNode);
    nos.forEach(t => {
      const f = document.createElement('span'); f.className = 'ico-t';
      f.innerHTML = t.nodeValue.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(RE, (m, k) => svg(MAP[k]));
      const frag = document.createDocumentFragment(); while (f.firstChild) frag.appendChild(f.firstChild); t.parentNode.replaceChild(frag, t);
    });
  }
  window.EMIcones = { trocar, svg: n => svg(n) };
  let pend = false;
  const obs = new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; obs.disconnect(); trocar(document.body); ligar(); }); });
  const ligar = () => obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  const ini = () => { trocar(document.body); ligar(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ini); else ini();
})();
