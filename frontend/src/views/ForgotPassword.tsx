'use client';
import React, { useState } from "react";
import { requestPasswordReset } from "../lib/api/passwordReset";

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [devHint, setDevHint] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setDevHint(null);

    const res = await requestPasswordReset(email);
    setMsg(res.message);
    // em dev/hml o backend pode devolver token/URL para facilitar testes
    if (res.resetUrl || res.resetToken) {
      setDevHint(res.resetUrl ?? res.resetToken ?? null);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-void">
      <div className="w-full max-w-lg bg-zinc-900/40 border border-white/5 p-8 rounded-3xl space-y-4">
        <h1 className="text-xl text-zinc-200 font-bold">Recuperar conta</h1>
        <p className="text-sm text-zinc-400">
          Digite seu e-mail e enviaremos um link para redefinir a senha.
        </p>

        <form onSubmit={submit} className="space-y-3">
          <input
            type="email"
            className="w-full p-3 rounded-xl bg-black/30 border border-white/10"
            placeholder="Seu e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button className="w-full p-3 rounded-xl bg-zinc-200 text-black font-semibold">
            Enviar instruções
          </button>
        </form>

        {msg && <div className="text-sm text-zinc-200">{msg}</div>}

        {devHint && (
          <div className="text-xs text-yellow-300 break-all">
            Dica (dev/hml): {devHint}
          </div>
        )}
      </div>
    </div>
  );
}
