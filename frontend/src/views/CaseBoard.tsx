'use client';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from '../lib/router';
import {
  ArrowLeft, AudioLines, Camera, Check, ChevronRight, CircleHelp, Clock3,
  FileImage, FileText, Film, Fingerprint, Focus, Image as ImageIcon,
  Link2, LockKeyhole, MapPinned, Maximize2, Minus, MousePointer2, Move,
  Music2, Paperclip, Plus, RotateCcw, Save, Search, Trash2, Unlink2,
  Upload, Volume2, X, ZoomIn, ZoomOut
} from 'lucide-react';
import type { Article, EvidenceItem, User } from '../types';
import { getPublicArticleBySlug, saveArticleBoard } from '../lib/api/articles';
import { uploadFile } from '../lib/api/files';
import { backendToUiArticle } from '../lib/mapping';
import { examineEvidence } from '../lib/api/investigation';
import { mediaUrl } from '../lib/api/media';
import './case-board.css';

const WIDTH = 1440;
const HEIGHT = 900;
const MAX_ITEMS = 35;
const TYPES = [
  { value: 'imagem', name: 'Fotografia' },
  { value: 'video', name: 'Vídeo' },
  { value: 'audio', name: 'Áudio' },
  { value: 'arquivo', name: 'Documento' },
  { value: 'nota', name: 'Anotação' },
  { value: 'local', name: 'Localização' },
];
const STYLES = [
  { value: 'foto', name: 'Fotografia / polaroid' },
  { value: 'documento', name: 'Documento oficial' },
  { value: 'postit', name: 'Nota adesiva' },
  { value: 'recorte', name: 'Recorte de jornal' },
  { value: 'mapa', name: 'Mapa / planta' },
];
type BoardPoint = EvidenceItem & { id: string; x: number; y: number };
type BoardLink = { from: string; to: string; x1: number; y1: number; x2: number; y2: number; anchor?: boolean };
type PointerDrag = { id: string; x: number; y: number; startX: number; startY: number; moved: boolean };

function stablePoint(item: EvidenceItem, index: number, count: number): BoardPoint {
  const angle = (index / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2;
  const radiusX = count > 8 ? 39 : 34;
  const radiusY = count > 8 ? 39 : 34;
  // Compatibilidade com itens históricos cadastrados antes do editor visual.
  const originalType = item.type || 'imagem';
  const type = ['imagem', 'video', 'audio', 'arquivo', 'nota', 'local'].includes(originalType)
    ? originalType : /foto|image|photo/i.test(originalType) ? 'imagem' : 'arquivo';
  return {
    ...item, type, id: item.id || `legacy-${index}`,
    x: item.x ?? 50 + radiusX * Math.cos(angle),
    y: item.y ?? 50 + radiusY * Math.sin(angle),
    linkedEvidenceIds: item.linkedEvidenceIds || [],
  };
}
function resolveMedia(url?: string) {
  return mediaUrl(url);
}
function youtubeId(raw: string) {
  try {
    const url = new URL(raw);
    if (url.hostname === 'youtu.be') return /^[\w-]{11}$/.test(url.pathname.slice(1)) ? url.pathname.slice(1) : '';
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
      const id = url.searchParams.get('v') || url.pathname.split('/embed/')[1]?.split('/')[0] || url.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      return /^[\w-]{11}$/.test(id) ? id : '';
    }
  } catch { /* URLs inválidas não viram embeds. */ }
  return '';
}
function kindOf(item: EvidenceItem) {
  if (item.paperStyle && STYLES.some(s => s.value === item.paperStyle)) return item.paperStyle;
  if (item.type === 'nota') return 'postit';
  if (item.type === 'local') return 'mapa';
  if (item.type === 'arquivo') return 'documento';
  if (item.type === 'audio') return 'documento';
  return 'foto';
}
function evidenceIcon(type?: string) {
  if (type === 'audio') return <AudioLines size={16} />;
  if (type === 'video') return <Film size={16} />;
  if (type === 'imagem') return <Camera size={16} />;
  if (type === 'local') return <MapPinned size={16} />;
  if (type === 'nota') return <Paperclip size={16} />;
  return <FileText size={16} />;
}
const FIELD = 'case-editor-field';

export const CaseBoard = ({ user }: { user: User | null }) => {
  const { slug } = useParams();
  // Quadro somente leitura no site público (a publicação é feita pelo theroadsofar-admin)
  const isAdmin = false;
  const [article, setArticle] = useState<Article | null>(null);
  const [points, setPoints] = useState<BoardPoint[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('todos');
  const [linkSource, setLinkSource] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [fitScale, setFitScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const nodeDrag = useRef<PointerDrag | null>(null);
  const panDrag = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const loadedRef = useRef(0);

  useEffect(() => {
    if (!slug) return;
    const request = ++loadedRef.current;
    setLoading(true); setMessage(''); setSelectedId(null); setLinkSource(null);
    getPublicArticleBySlug(slug).then(data => {
      if (request !== loadedRef.current) return;
      const found = backendToUiArticle(data);
      setArticle(found);
      setPoints((found.evidences || []).map((item, i, all) => stablePoint(item, i, all.length)));
      setDirty(false); setPan({ x: 0, y: 0 }); setZoom(1);
    }).catch(() => { if (request === loadedRef.current) { setArticle(null); setMessage('Dossiê indisponível ou não encontrado.'); } })
      .finally(() => { if (request === loadedRef.current) setLoading(false); });
    return () => { loadedRef.current++; };
  }, [slug]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || loading) return;
    const resize = () => setFitScale(Math.min(1.03, (el.clientWidth - 24) / WIDTH, (el.clientHeight - 24) / HEIGHT));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading, article?.id, fullscreen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setSelectedId(null); setEditing(false); setLinkSource(null); setPlacing(false); }
      if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === '+' || e.key === '=') setZoom(v => Math.min(2.5, +(v + .15).toFixed(2)));
      if (e.key === '-') setZoom(v => Math.max(.7, +(v - .15).toFixed(2)));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // React 18 não tem a prop onFullscreenChange: escuta o evento no documento
  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const confirmLeave = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', confirmLeave);
    return () => window.removeEventListener('beforeunload', confirmLeave);
  }, [dirty]);

  const selected = points.find(p => p.id === selectedId) || null;
  const selectedIndex = selected ? points.findIndex(p => p.id === selected.id) : -1;
  const scale = fitScale * zoom;
  const visibleIds = useMemo(() => new Set(points.filter(p =>
    (category === 'todos' || p.type === category) &&
    (`${p.label} ${p.description}`.toLowerCase().includes(query.trim().toLowerCase()))
  ).map(p => p.id)), [points, category, query]);
  const links = useMemo(() => {
    const rows: BoardLink[] = [];
    const seen = new Set<string>();
    for (const point of points) {
      const realTargets = (point.linkedEvidenceIds || []).filter(id => id !== point.id && points.some(p => p.id === id));
      if (realTargets.length === 0) rows.push({ from: point.id, to: '__case', x1: point.x * WIDTH / 100, y1: point.y * HEIGHT / 100, x2: WIDTH / 2, y2: HEIGHT / 2, anchor: true });
      for (const id of realTargets) {
        const pair = [point.id, id].sort().join('|');
        if (seen.has(pair)) continue;
        seen.add(pair);
        const other = points.find(p => p.id === id)!;
        rows.push({ from: point.id, to: id, x1: point.x * WIDTH / 100, y1: point.y * HEIGHT / 100, x2: other.x * WIDTH / 100, y2: other.y * HEIGHT / 100 });
      }
    }
    return rows;
  }, [points]);
  const patch = useCallback((id: string, changes: Partial<BoardPoint>) => {
    setPoints(prev => prev.map(p => p.id === id ? { ...p, ...changes } : p));
    setDirty(true);
  }, []);
  const add = (x?: number, y?: number, type = 'imagem') => {
    if (!isAdmin || points.length >= MAX_ITEMS) { if (isAdmin) setMessage(`Limite de ${MAX_ITEMS} evidências por caso.`); return null; }
    const id = crypto.randomUUID();
    const point: BoardPoint = { id, x: x ?? 18 + ((points.length * 19) % 62), y: y ?? 22 + ((points.length * 23) % 56),
      label: 'Nova evidência', description: '', type,
      paperStyle: type === 'nota' ? 'postit' : type === 'arquivo' ? 'documento' : 'foto', linkedEvidenceIds: [] };
    setPoints(prev => [...prev, point]); setDirty(true);
    setSelectedId(id); setEditing(true); setPlacing(false);
    return point;
  };
  const save = async () => {
    if (!article || !isAdmin || busy) return;
    setBusy(true); setMessage('Salvando as evidências e conexões...');
    try {
      const result = backendToUiArticle(await saveArticleBoard(article.id, points));
      setArticle(result);
      setPoints(result.evidences.map((p, i, all) => stablePoint(p, i, all.length)));
      setDirty(false); setMessage('Mural atualizado. Alterações disponíveis aos investigadores.');
    } catch (error: any) { setMessage(error?.response?.data?.message || 'Falha ao salvar o mural. As alterações continuam nesta página.'); }
    finally { setBusy(false); }
  };
  const uploadTo = async (id: string, file?: File) => {
    if (!isAdmin || !file) return;
    setBusy(true); setMessage(`Enviando ${file.name}...`);
    try {
      const result = await uploadFile(file);
      const kind = file.type === 'application/pdf' ? 'arquivo' : file.type.startsWith('video/') ? 'video' : file.type.startsWith('audio/') ? 'audio' : 'imagem';
      patch(id, {
        type: kind, sourceUrl: result.url, imageUrl: kind === 'imagem' ? result.url : undefined,
        audioUrl: kind === 'audio' ? result.url : undefined, videoUrl: kind === 'video' ? result.url : undefined,
        youtubeUrl: undefined,
      });
      setMessage('Arquivo anexado ao cartão. Salve o mapa para publicar a alteração.');
    } catch (error: any) { setMessage(error?.response?.data?.message || 'Upload falhou. Verifique o tipo e tamanho do arquivo.'); }
    finally { setBusy(false); }
  };
  const remove = (id: string) => {
    if (!isAdmin) return;
    setPoints(prev => prev.filter(p => p.id !== id).map(p => ({ ...p, linkedEvidenceIds: (p.linkedEvidenceIds || []).filter(v => v !== id) })));
    setSelectedId(null); setEditing(false); setLinkSource(source => source === id ? null : source); setDirty(true);
  };
  const connect = (sourceId: string, targetId: string) => {
    if (!isAdmin || sourceId === targetId) return;
    setPoints(prev => prev.map(p => p.id === sourceId ? { ...p, linkedEvidenceIds: Array.from(new Set([...(p.linkedEvidenceIds || []), targetId])) } : p));
    setDirty(true); setLinkSource(null);
    setMessage('Fio vermelho conectado. Salve o mapa para persistir.');
  };
  const disconnect = (sourceId: string, targetId: string) => {
    if (!isAdmin) return;
    setPoints(prev => prev.map(p => ({ ...p, linkedEvidenceIds: (p.linkedEvidenceIds || []).filter(id => !((p.id === sourceId && id === targetId) || (p.id === targetId && id === sourceId))) })));
    setDirty(true);
  };
  const openEvidence = (id: string) => {
    if (Date.now() < suppressClickUntil.current) return;
    if (linkSource) { connect(linkSource, id); return; }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setSelectedId(id); setEditing(false); setAudioPlaying(false);
    const index = points.findIndex(p => p.id === id);
    if (article && user && index >= 0) examineEvidence(article.id, index).catch(() => {});
  };
  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };
  const onViewportDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Durante inserção, não capturar o ponteiro: o click precisa chegar à cortiça.
    if (placing) return;
    if (e.button !== 0 || (e.target as Element).closest('button, input, textarea, select, .case-evidence')) return;
    panDrag.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onViewportMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panDrag.current) return;
    setPan({ x: panDrag.current.panX + e.clientX - panDrag.current.x, y: panDrag.current.panY + e.clientY - panDrag.current.y });
  };
  const onViewportUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (panDrag.current && (Math.abs(e.clientX - panDrag.current.x) > 6 || Math.abs(e.clientY - panDrag.current.y) > 6)) suppressClickUntil.current = Date.now() + 150;
    panDrag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const onPointDown = (e: React.PointerEvent<HTMLButtonElement>, point: BoardPoint) => {
    e.stopPropagation();
    if (!isAdmin || linkSource || editing || e.button !== 0) return;
    nodeDrag.current = { id: point.id, x: point.x, y: point.y, startX: e.clientX, startY: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = nodeDrag.current;
    if (!drag || !(e.buttons & 1)) return;
    const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
    if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
    if (!drag.moved) return;
    patch(drag.id, {
      x: Math.max(8, Math.min(92, drag.x + dx / (WIDTH * scale) * 100)),
      y: Math.max(10, Math.min(90, drag.y + dy / (HEIGHT * scale) * 100)),
    });
  };
  const onPointUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (nodeDrag.current?.moved) suppressClickUntil.current = Date.now() + 300;
    nodeDrag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const media = selected && {
    image: resolveMedia(selected.imageUrl || (selected.type === 'imagem' ? selected.sourceUrl : undefined)),
    audio: resolveMedia(selected.audioUrl || (selected.type === 'audio' ? selected.sourceUrl : undefined)),
    video: resolveMedia(selected.videoUrl || (selected.type === 'video' ? selected.sourceUrl : undefined)),
    youtube: youtubeId(selected.youtubeUrl || ''),
    pdf: selected.type === 'arquivo' && (selected.sourceUrl || '').split('?')[0].toLowerCase().endsWith('.pdf') ? resolveMedia(selected.sourceUrl) : '',
  };
  const linkedToSelected = selected ? points.filter(p => p.id !== selected.id && ((selected.linkedEvidenceIds || []).includes(p.id) || (p.linkedEvidenceIds || []).includes(selected.id))) : [];
  if (loading) return <div className="case-loading">Abrindo o arquivo de investigação...</div>;
  if (!article) return <div className="case-loading"><p>{message || 'Caso indisponível.'}</p><Link to="/mapa">Retornar ao arquivo</Link></div>;

  return <div className="case-page">
    <header className="case-topbar">
      <div className="case-heading">
        <Link className="case-back" to="/mapa"><ArrowLeft size={15}/> ARQUIVO DE CASOS</Link>
        <div className="case-kicker"><Fingerprint size={16}/> DEPARTAMENTO DE INVESTIGAÇÃO PARANORMAL <span className="case-led" /></div>
        <h1>{article.title}</h1>
        <p><LockKeyhole size={13}/> DOSSIÊ #{String(article.id).padStart(5, '0')} <span>•</span> {article.locationName || 'LOCAL NÃO IDENTIFICADO'} <span>•</span> {points.length} PISTAS</p>
      </div>
      <div className="case-actions">
        {isAdmin && <>
          <button onClick={() => setPlacing(v => !v)} className={`case-action case-action-add ${placing ? 'is-active' : ''}`} disabled={busy || points.length >= MAX_ITEMS}><Plus size={16}/>{placing ? 'CLIQUE NO QUADRO' : 'NOVA PISTA'}</button>
          <button onClick={() => uploadInputRef.current?.click()} className="case-action" disabled={busy || points.length >= MAX_ITEMS}><Upload size={15}/> ANEXAR ARQUIVO</button>
          <input ref={uploadInputRef} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/gif,audio/*,video/mp4,video/webm,application/pdf" onChange={async e => {
            const file = e.target.files?.[0]; e.currentTarget.value = '';
            if (!file) return;
            const p = add(undefined, undefined, file.type.startsWith('audio/') ? 'audio' : file.type.startsWith('video/') ? 'video' : file.type === 'application/pdf' ? 'arquivo' : 'imagem');
            if (p) await uploadTo(p.id, file);
          }}/>
          <button onClick={save} className={`case-action case-save ${dirty ? 'needs-save' : ''}`} disabled={!dirty || busy}><Save size={15}/>{busy ? 'PROCESSANDO...' : dirty ? 'SALVAR ALTERAÇÕES' : 'SALVO'}</button>
        </>}
        <button onClick={() => { const el = viewportRef.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen?.(); }} className="case-action case-icon-button" title="Tela cheia" aria-label="Tela cheia"><Maximize2 size={17}/></button>
      </div>
    </header>
    {message && <div role="status" className="case-status"><CircleHelp size={14}/>{message}<button onClick={() => setMessage('')} aria-label="Dispensar aviso"><X size={14}/></button></div>}
    <div className="case-workspace">
      <aside className="case-sidepanel">
        <div className="case-panel-header"><div><span className="case-eyebrow">OPERAÇÃO / {String(article.id).padStart(4, '0')}</span><h2>Índice de evidências</h2></div><Fingerprint size={28}/></div>
        <label className="case-search"><Search size={17}/><input aria-label="Pesquisar pistas" placeholder="Buscar pista, nome, local..." value={query} onChange={e => setQuery(e.target.value)}/></label>
        <div className="case-filters"><button className={category === 'todos' ? 'is-current' : ''} onClick={() => setCategory('todos')}>TODAS</button>{TYPES.map(type => <button key={type.value} className={category === type.value ? 'is-current' : ''} onClick={() => setCategory(type.value)}>{type.name.toUpperCase()}</button>)}</div>
        <div className="case-index-list">
          {points.map((p, i) => <button key={p.id} onClick={() => openEvidence(p.id)} className={`case-index-row ${!visibleIds.has(p.id) ? 'is-muted' : ''} ${selectedId === p.id ? 'is-selected' : ''}`}>
            <span className="case-index-number">{String(i + 1).padStart(2, '0')}</span><span className="case-index-icon">{evidenceIcon(p.type)}</span><span className="case-index-name">{p.label}<small>{TYPES.find(t => t.value === p.type)?.name || 'Evidência'}</small></span><ChevronRight size={14}/>
          </button>)}
          {points.length === 0 && <p className="case-index-empty">Nenhuma pista cadastrada. {isAdmin ? 'Adicione uma evidência para iniciar o caso.' : 'Volte em breve para novas descobertas.'}</p>}
        </div>
        <div className="case-panel-footer"><span className="case-led"/> {isAdmin ? 'MODO ADMINISTRADOR / EDIÇÃO' : 'ACESSO AOS ARQUIVOS / LEITURA'}<p>{isAdmin ? 'Arraste cartões, crie vínculos e publique mídias.' : 'Selecione pistas para analisar provas e conexões.'}</p></div>
      </aside>
      <main className="case-main">
        <div className="case-boardbar">
          <span><span className="case-led"/> QUADRO DE EVIDÊNCIAS / INVESTIGAÇÃO ATIVA</span>
          <div className="case-boardbar-tools"><span className="case-board-help"><Move size={13}/> ARRASTE PARA EXPLORAR</span><button onClick={() => setZoom(v => Math.max(.7, +(v - .15).toFixed(2)))} title="Reduzir zoom" aria-label="Reduzir zoom"><ZoomOut size={17}/></button><span className="case-zoom-value">{Math.round(zoom * 100)}%</span><button onClick={() => setZoom(v => Math.min(2.5, +(v + .15).toFixed(2)))} title="Ampliar zoom" aria-label="Ampliar zoom"><ZoomIn size={17}/></button><button onClick={resetView} title="Centralizar quadro" aria-label="Centralizar quadro"><Focus size={17}/></button></div>
        </div>
        <div ref={viewportRef} className={`case-viewport ${placing ? 'is-placing' : ''} ${linkSource ? 'is-linking' : ''} ${fullscreen ? 'is-fullscreen' : ''}`}
          onPointerDown={onViewportDown} onPointerMove={onViewportMove} onPointerUp={onViewportUp} onPointerCancel={onViewportUp}
          onWheel={e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom(v => Math.max(.7, Math.min(2.5, +(v - Math.sign(e.deltaY) * .08).toFixed(2)))); } }}>
          <div className="case-office-ambient" />
          <div className="case-cork-frame" ref={boardRef} style={{ width: WIDTH, height: HEIGHT, left: '50%', top: '50%', transform: `translate(calc(-50% + ${pan.x / scale}px), calc(-50% + ${pan.y / scale}px)) scale(${scale})`, transformOrigin: 'center center' }}
            onClick={e => {
              if (!placing || !isAdmin || Date.now() < suppressClickUntil.current || e.target !== e.currentTarget && (e.target as Element).closest('.case-evidence, .case-center-card')) return;
              const r = e.currentTarget.getBoundingClientRect();
              add(Math.max(9, Math.min(91, (e.clientX - r.left) / r.width * 100)), Math.max(10, Math.min(90, (e.clientY - r.top) / r.height * 100)));
            }}>
            <div className="case-cork-grain" aria-hidden="true" />
            <div className="case-board-stamp">CONFIDENCIAL <span>•</span> NÃO REMOVER DO ARQUIVO</div>
            <svg className="case-threads" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width={WIDTH} height={HEIGHT} aria-hidden="true">
              {links.map((link, index) => {
                const active = linkSource === link.from || linkSource === link.to || selectedId === link.from || selectedId === link.to;
                const fading = !visibleIds.has(link.from) || (!link.anchor && !visibleIds.has(link.to));
                const dx = link.x2 - link.x1, dy = link.y2 - link.y1;
                const sag = Math.min(19, Math.hypot(dx, dy) / 20);
                const middleX = (link.x1 + link.x2) / 2;
                const middleY = (link.y1 + link.y2) / 2 + sag;
                const path = `M${link.x1} ${link.y1} Q${middleX} ${middleY} ${link.x2} ${link.y2}`;
                return <g key={`${link.from}:${link.to}:${index}`} className={fading ? 'case-thread-faded' : ''}>
                  <path d={path} fill="none" stroke="#170906" strokeWidth={active ? 6 : 5} opacity=".55" transform="translate(2 3)"/>
                  <path d={path} fill="none" stroke={active ? '#e8423c' : '#aa2929'} strokeWidth={active ? 3.5 : 2.6} opacity={active ? 1 : .87} strokeLinecap="round"/>
                  <circle cx={link.x1} cy={link.y1} r="5" fill="#771b1b" stroke="#dc554a" strokeWidth="1.5"/>
                </g>;
              })}
            </svg>
            <div className="case-center-card" style={{ left: '50%', top: '50%' }}>
              <div className="case-center-pin"/><div className="case-center-label">CASO PRINCIPAL <span>•</span> {String(article.id).padStart(5, '0')}</div>
              {article.coverImage ? <img src={resolveMedia(article.coverImage)} alt={`Capa: ${article.title}`} onError={e => { if (!e.currentTarget.src.endsWith('/images/investigation-atmosphere.webp')) e.currentTarget.src='/images/investigation-atmosphere.webp'; }} /> : <div className="case-center-placeholder"><Fingerprint size={64}/></div>}
              <div className="case-center-title">{article.title}</div><div className="case-center-subtitle">{article.locationName || 'ORIGEM NÃO IDENTIFICADA'}</div>
            </div>
            {points.map((p, i) => {
              const kind = kindOf(p);
              const pic = resolveMedia(p.imageUrl || (p.type === 'imagem' ? p.sourceUrl : undefined));
              const rotation = p.rotation ?? [-4, 3, -2, 5, -5, 2, -1, 4][i % 8];
              const isFaded = !visibleIds.has(p.id);
              return <button key={p.id} type="button" aria-label={`Examinar pista: ${p.label}`} className={`case-evidence case-evidence-${kind} ${isFaded ? 'case-evidence-filtered' : ''} ${selectedId === p.id ? 'case-evidence-selected' : ''} ${linkSource === p.id ? 'case-evidence-link-source' : ''}`}
                style={{ left: `${p.x}%`, top: `${p.y}%`, transform: `translate(-50%, -50%) rotate(${rotation}deg)`, zIndex: selectedId === p.id || linkSource === p.id ? 32 : 12 + (i % 6) }}
                onPointerDown={e => onPointDown(e, p)} onPointerMove={onPointMove} onPointerUp={onPointUp} onPointerCancel={onPointUp}
                onClick={e => { e.stopPropagation(); openEvidence(p.id); }}>
                <span className={`case-pin ${i % 5 === 0 ? 'is-blue' : ''}`} aria-hidden="true"/>
                {kind === 'postit' ? <><span className="case-note-mark">?</span><strong>{p.label}</strong><p>{p.description || 'Pista ainda sob investigação...'}</p></>
                  : <>
                    <span className="case-evidence-overline">{p.date || `PROVA Nº ${String(i + 1).padStart(3, '0')}`}</span>
                    <span className="case-evidence-visual">
                      {pic ? <img src={pic} alt="" loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; }} /> :
                        <span className="case-evidence-symbol">{evidenceIcon(p.type)}<small>{p.type === 'audio' ? 'GRAVAÇÃO' : p.type === 'video' ? 'REGISTRO DE VÍDEO' : p.type === 'local' ? 'LOCAL DE INTERESSE' : p.type === 'arquivo' ? 'DOCUMENTO' : 'SEM FOTOGRAFIA'}</small></span>}
                      {p.type === 'video' && <span className="case-play-tag"><Film size={21}/></span>}
                      {p.type === 'audio' && <span className="case-audio-bars"><AudioLines size={32}/></span>}
                    </span>
                    <strong>{p.label}</strong>
                    {(kind === 'documento' || kind === 'recorte' || kind === 'mapa') && <p>{p.description?.slice(0, 95) || 'Documento anexado ao inquérito.'}</p>}
                  </>}
                <span className="case-evidence-hotspot"><Plus size={15}/></span>
              </button>;
            })}
            {points.length === 0 && <div className="case-board-empty">{isAdmin ? 'O quadro está vazio. Adicione a primeira prova.' : 'As provas ainda estão sendo catalogadas.'}</div>}
          </div>
          {linkSource && <div className="case-inline-tip"><Link2 size={16}/> Selecione outra evidência para estender o fio vermelho. <button onClick={() => setLinkSource(null)}>CANCELAR</button></div>}
          {placing && <div className="case-inline-tip"><MousePointer2 size={16}/> Clique no quadro onde deseja fixar a nova pista. <button onClick={() => setPlacing(false)}>CANCELAR</button></div>}
          <div className="case-viewport-foot"><span>THE ROAD SO FAR / ARQUIVOS DO DESCONHECIDO</span><span>{isAdmin ? 'MODO EDIÇÃO ATIVO' : 'MODO INVESTIGAÇÃO'} · {Math.round(zoom * 100)}%</span></div>
        </div>
        <div className="case-instructions"><span><MousePointer2 size={15}/> Clique numa prova para examinar</span><span><Move size={15}/> Arraste o quadro para navegar</span><span><ZoomIn size={15}/> Ctrl + rolagem para zoom</span>{isAdmin && <span><Link2 size={15}/> Conecte pistas com fios vermelhos</span>}</div>
      </main>
    </div>

    {selected && <div className="case-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) { setSelectedId(null); setEditing(false); } }}>
      <section role="dialog" aria-modal="true" aria-labelledby="case-modal-heading" className="case-modal">
        <div className="case-modal-header"><div><span className="case-eyebrow"><Fingerprint size={15}/> EVIDÊNCIA #{String(selectedIndex + 1).padStart(3, '0')} / {article.title}</span><h2 id="case-modal-heading">{selected.label}</h2><p>{selected.date || 'REGISTRO CATALOGADO'} <span>•</span> {TYPES.find(t => t.value === selected.type)?.name || 'Arquivo'}</p></div><button onClick={() => { setSelectedId(null); setEditing(false); }} className="case-modal-close" aria-label="Fechar detalhes"><X size={21}/></button></div>
        {isAdmin && <div className="case-modal-actions"><button className={editing ? 'is-current' : ''} onClick={() => setEditing(v => !v)}><FileText size={16}/>{editing ? 'PRÉ-VISUALIZAÇÃO' : 'EDITAR PISTA'}</button><button onClick={() => { setLinkSource(selected.id); setSelectedId(null); setEditing(false); }}><Link2 size={16}/> CONECTAR FIO</button><button className="case-danger" onClick={() => { if (window.confirm(`Remover a evidência "${selected.label}" do mapa?`)) remove(selected.id); }}><Trash2 size={16}/> REMOVER</button></div>}
        {editing && isAdmin ? <div className="case-editor">
          <div className="case-editor-grid"><label>TÍTULO DA EVIDÊNCIA<input className={FIELD} maxLength={140} value={selected.label} onChange={e => patch(selected.id, { label: e.target.value })}/></label><label>DATA / IDENTIFICAÇÃO<input className={FIELD} maxLength={80} placeholder="Ex.: 15 MAI 2023 · 23:41" value={selected.date || ''} onChange={e => patch(selected.id, { date: e.target.value })}/></label></div>
          <label>DESCRIÇÃO E ANOTAÇÕES<textarea className={FIELD} rows={3} value={selected.description || ''} onChange={e => patch(selected.id, { description: e.target.value })}/></label>
          <div className="case-editor-grid"><label>TIPO DE PISTA<select className={FIELD} value={selected.type || 'imagem'} onChange={e => patch(selected.id, { type: e.target.value })}>{TYPES.map(t => <option key={t.value} value={t.value}>{t.name}</option>)}</select></label><label>APARÊNCIA DO CARTÃO<select className={FIELD} value={kindOf(selected)} onChange={e => patch(selected.id, { paperStyle: e.target.value })}>{STYLES.map(t => <option key={t.value} value={t.value}>{t.name}</option>)}</select></label></div>
          <label className="case-upload-field"><Upload size={24}/><span>{busy ? 'ENVIANDO ARQUIVO...' : 'CLIQUE PARA ENVIAR UMA FOTO, ÁUDIO, VÍDEO OU PDF'}</span><small>Arquivo salvo no servidor. Depois, clique em Salvar mapa.</small><input type="file" accept="image/jpeg,image/png,image/webp,image/gif,audio/*,video/mp4,video/webm,application/pdf" disabled={busy} onChange={e => { uploadTo(selected.id, e.target.files?.[0]); e.currentTarget.value = ''; }}/></label>
          <div className="case-editor-grid"><label>URL DA IMAGEM<input className={FIELD} value={selected.imageUrl || ''} placeholder="https://..." onChange={e => patch(selected.id, { imageUrl: e.target.value })}/></label><label>URL DO ÁUDIO<input className={FIELD} value={selected.audioUrl || ''} placeholder="https://..." onChange={e => patch(selected.id, { audioUrl: e.target.value })}/></label><label>URL DO VÍDEO<input className={FIELD} value={selected.videoUrl || ''} placeholder="https://..." onChange={e => patch(selected.id, { videoUrl: e.target.value })}/></label><label>LINK DO YOUTUBE<input className={FIELD} value={selected.youtubeUrl || ''} placeholder="https://www.youtube.com/watch?v=..." onChange={e => patch(selected.id, { youtubeUrl: e.target.value })}/></label></div>
          <div className="case-editor-grid"><label>ÂNGULO DO PAPEL ({selected.rotation ?? 0}°)<input type="range" min={-16} max={16} value={selected.rotation ?? 0} onChange={e => patch(selected.id, { rotation: Number(e.target.value) })}/></label><label className="case-editor-check"><input type="checkbox" checked={!!selected.audioOnly} onChange={e => patch(selected.id, { audioOnly: e.target.checked })}/> YouTube utilizado como registro sonoro</label></div>
          <label>MENSAGEM PARA ARQUIVO INDISPONÍVEL<input className={FIELD} value={selected.corruptedMessage || ''} onChange={e => patch(selected.id, { corruptedMessage: e.target.value })}/></label>
          <button className="case-editor-save" onClick={save} disabled={busy || !dirty}><Save size={16}/> {busy ? 'SALVANDO...' : 'SALVAR MURAL NO BANCO'}</button>
        </div> : <div className="case-modal-content">
          {selected.description && <div className="case-report"><span>NOTAS DE INVESTIGAÇÃO</span><p>{selected.description}</p></div>}
          {media?.image && <div className="case-media-photo"><img src={media.image} alt={selected.label} onError={e => { e.currentTarget.style.display='none'; setMessage('Não foi possível carregar a imagem. Verifique o arquivo.'); }}/></div>}
          {media?.audio && <div className="case-media-audio"><div className="case-audio-graphic"><Music2 size={30}/>{Array.from({ length: 47 }, (_, i) => <i key={i} className={audioPlaying ? 'is-playing' : ''} style={{ height: `${16 + Math.round(Math.abs(Math.sin(i * 1.43)) * 58)}%`, animationDelay: `${i * 18}ms` }}/>)}</div><audio controls preload="none" src={media.audio} onPlay={() => setAudioPlaying(true)} onPause={() => setAudioPlaying(false)} onEnded={() => setAudioPlaying(false)} /></div>}
          {media?.video && <video className="case-media-video" controls preload="metadata" src={media.video}>Este navegador não reproduz o vídeo.</video>}
          {media?.pdf && <div className="case-pdf"><iframe src={media.pdf} title={`Documento: ${selected.label}`} /><a href={media.pdf} target="_blank" rel="noreferrer">ABRIR PDF ORIGINAL ↗</a></div>}
          {media?.youtube && <div className="case-youtube"><span><Volume2 size={14}/> {selected.audioOnly ? 'FONTE SONORA / YOUTUBE' : 'REGISTRO EM VÍDEO / YOUTUBE'}</span><iframe title={selected.label} src={`https://www.youtube-nocookie.com/embed/${media.youtube}`} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></div>}
          {!media?.image && !media?.audio && !media?.video && !media?.youtube && !media?.pdf && <div className="case-no-media"><LockKeyhole size={35}/><strong>ARQUIVO NÃO DISPONÍVEL</strong><p>{selected.corruptedMessage || 'A mídia desta evidência ainda não foi anexada ao inquérito.'}</p></div>}
        </div>}
        <footer className="case-modal-footer"><div><span className="case-eyebrow">LIGAÇÕES IDENTIFICADAS</span><div className="case-linked-list">{linkedToSelected.length ? linkedToSelected.map(p => <span key={p.id}><Link2 size={13}/>{p.label}{isAdmin && <button onClick={() => disconnect(selected.id, p.id)} title="Remover fio" aria-label={`Desconectar ${p.label}`}><Unlink2 size={13}/></button>}</span>) : <small>Nenhuma ligação direta cadastrada.</small>}</div></div>{selected.referenceUrl && <a href={resolveMedia(selected.referenceUrl)} target="_blank" rel="noreferrer">ABRIR FONTE <ChevronRight size={14}/></a>}</footer>
      </section>
    </div>}
  </div>;
};
