'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from '../lib/router';
import { MapCasePoint } from '../types';
import { listMapCases } from '../lib/api/articles';
import { mediaUrl } from '../lib/api/media';
import { ArrowUpRight, Compass, FileSearch2, Fingerprint, FolderOpen, MapPin, Search, ShieldAlert } from 'lucide-react';
import './supernatural-map.css';

const regions = ['Todos', 'Brasil', 'América Latina', 'Estados Unidos', 'Europa', 'Ásia'];
function inferRegion(location?: string) {
  if (!location) return 'Não catalogado';
  const text = location.toLowerCase();
  if (/(brasil|são paulo|rio de janeiro|minas gerais|paraná|bahia|penápolis)/.test(text)) return 'Brasil';
  if (/(argentina|chile|méxico|colômbia|peru|latina)/.test(text)) return 'América Latina';
  if (/(eua|usa|estados unidos|new york|califórnia)/.test(text)) return 'Estados Unidos';
  if (/(inglaterra|frança|europa|alemanha|londres|portugal)/.test(text)) return 'Europa';
  if (/(japão|china|coreia|ásia|india)/.test(text)) return 'Ásia';
  return 'Não catalogado';
}
function cover(url?: string | null) {
  if (!url) return '/images/investigation-atmosphere.webp';
  return mediaUrl(url);
}
export const SupernaturalMap = () => {
  const [cases, setCases] = useState<MapCasePoint[]>([]);
  const [region, setRegion] = useState('Todos');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    listMapCases().then(data => { if (live) setCases(data); }).catch(() => { if (live) setError('Não foi possível carregar o arquivo de casos. Tente novamente mais tarde.'); }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);
  const visible = useMemo(() => cases.filter(item => (region === 'Todos' || inferRegion(item.locationName) === region) && (`${item.title} ${item.subtitle || ''} ${item.locationName || ''} ${item.phenomenonType || ''}`).toLowerCase().includes(query.trim().toLowerCase())), [cases, region, query]);
  return <div className="case-archive">
    <div className="case-archive-hero">
      <div className="case-archive-hero-shade"/>
      <div className="case-archive-head">
        <span className="case-archive-eyebrow"><Fingerprint size={20}/> THE ROAD SO FAR / SETOR DE INVESTIGAÇÕES</span>
        <h1>Arquivo de <em>Casos</em></h1>
        <p>Abra um dossiê e explore um quadro de investigação realista: fotografias, registros, depoimentos e fios vermelhos conectando as pistas.</p>
        <div className="case-archive-numbers"><span><b>{cases.length}</b> CASOS CATALOGADOS</span><i/><span><b>{cases.reduce((sum, item) => sum + (item.evidenceCount || 0), 0)}</b> EVIDÊNCIAS</span><i/><span><b>ATIVO</b> ARQUIVO INVESTIGATIVO</span></div>
      </div>
    </div>
    <div className="case-archive-body">
      <div className="case-archive-bar"><div><span className="case-archive-eyebrow"><FolderOpen size={16}/> ARQUIVOS CONFIDENCIAIS</span><h2>Dossiês disponíveis</h2></div><label className="case-archive-search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Pesquisar caso ou local..." aria-label="Pesquisar casos"/></label></div>
      <div className="case-archive-regions">{regions.map(value => <button key={value} className={region === value ? 'current' : ''} onClick={() => setRegion(value)}>{value}</button>)}</div>
      {loading ? <p className="case-archive-empty">Consultando o arquivo de investigações...</p> : error ? <p role="alert" className="case-archive-empty">{error}</p> : <div className="case-archive-cards">
        {visible.map((item, index) => <Link key={item.articleId} className="case-archive-card" to={`/mapa/${item.slug}`}>
          <div className="case-archive-cover"><img src={cover(item.coverImageUrl)} loading="lazy" alt={`Capa do caso ${item.title}`} onError={e => { if (!e.currentTarget.src.endsWith('investigation-atmosphere.webp')) e.currentTarget.src = '/images/investigation-atmosphere.webp'; }}/><span className="case-archive-stamp"><ShieldAlert size={13}/> {item.classificationLevel || 'PÚBLICO'}</span><span className="case-archive-counter">CASO {String(index + 1).padStart(3, '0')}</span></div>
          <div className="case-archive-card-body"><div className="case-archive-meta"><MapPin size={14}/>{item.locationName || 'LOCAL NÃO CATALOGADO'}</div><h3>{item.title}</h3><p>{item.dossierSummary || item.subtitle || 'Um caso arquivado aguarda novos investigadores.'}</p><div className="case-archive-card-footer"><span><Fingerprint size={15}/>{item.evidenceCount || 0} EVIDÊNCIAS</span><span>ABRIR INVESTIGAÇÃO <ArrowUpRight size={16}/></span></div></div>
        </Link>)}
        {!visible.length && <p className="case-archive-empty"><FileSearch2 size={22}/> Nenhum dossiê corresponde aos filtros selecionados.</p>}
      </div>}
    </div>
  </div>;
};
