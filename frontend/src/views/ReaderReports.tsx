'use client';
import React, { useState } from 'react';
import { submitReaderReport } from '../lib/api/articles';
import { Send, Ghost } from 'lucide-react';

export const ReaderReports = () => {
  const [form, setForm] = useState({ title: '', summary: '', narrative: '', locationName: '', region: '', phenomenonType: '', anonymousReport: false });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await submitReaderReport(form);
      setSent(true);
      setForm({ title: '', summary: '', narrative: '', locationName: '', region: '', phenomenonType: '', anonymousReport: false });
    } catch (err) {
      const r = (err as { response?: { status?: number; data?: { message?: string | string[] } } }).response;
      const m = r?.data?.message;
      if (r?.status === 429) setError('Você enviou vários relatos seguidos. Aguarde alguns minutos e tente de novo.');
      else if (r?.status === 400 && m) setError(`Confira o formulário: ${Array.isArray(m) ? m.join('; ') : m}`);
      else setError('Não foi possível enviar agora. Tente novamente em instantes ou use a página Contato.');
    }
  };

  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl space-y-10">
      <div className="space-y-4">
        <div className="flex items-center gap-3 text-blood"><Ghost /><span className="text-[10px] uppercase tracking-[0.35em] font-black">Relato do Leitor</span></div>
        <h1 className="text-5xl md:text-6xl font-serif italic text-oldpaper uppercase tracking-tighter">Envie um <span className="text-blood">arquivo</span> ao acervo</h1>
        <p className="text-zinc-400 max-w-3xl">Compartilhe um relato, memória, investigação ou suspeita. O material entra em análise e pode virar um novo caso publicado no universo do site.</p>
      </div>

      <form onSubmit={onSubmit} className="rounded-[2rem] bg-zinc-900 border border-white/5 p-8 space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título do relato" className="bg-white/5 border border-white/10 rounded-2xl p-4 text-oldpaper" required />
          <input value={form.summary} onChange={e => setForm({ ...form, summary: e.target.value })} placeholder="Resumo breve" className="bg-white/5 border border-white/10 rounded-2xl p-4 text-oldpaper" />
          <input value={form.locationName} onChange={e => setForm({ ...form, locationName: e.target.value })} placeholder="Local do acontecimento" className="bg-white/5 border border-white/10 rounded-2xl p-4 text-oldpaper" />
          <input value={form.region} onChange={e => setForm({ ...form, region: e.target.value })} placeholder="Região / país" className="bg-white/5 border border-white/10 rounded-2xl p-4 text-oldpaper" />
          <input value={form.phenomenonType} onChange={e => setForm({ ...form, phenomenonType: e.target.value })} placeholder="Fenômeno (assombração, desaparecimento...)" className="md:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-4 text-oldpaper" />
        </div>
        <textarea value={form.narrative} onChange={e => setForm({ ...form, narrative: e.target.value })} rows={10} placeholder="Conte o que viu, ouviu, sentiu ou investigou..." className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-oldpaper" required />
        <label className="inline-flex items-center gap-3 text-zinc-300"><input type="checkbox" checked={form.anonymousReport} onChange={e => setForm({ ...form, anonymousReport: e.target.checked })} /> Enviar de forma anônima</label>
        <div className="flex justify-end"><button className="px-6 py-4 rounded-2xl bg-blood text-white font-black uppercase tracking-[0.25em] text-xs inline-flex items-center gap-2"><Send size={14}/>Enviar relato</button></div>
        {sent && <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-emerald-300">Relato enviado com sucesso. Ele entrou no fluxo de análise do arquivo.</div>}
        {error && <div role="alert" className="rounded-2xl border border-blood/30 bg-blood/10 p-4 text-blood">{error}</div>}
      </form>
    </div>
  );
};
