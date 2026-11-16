'use client';
import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "../lib/router";
import { confirmPasswordReset } from "../lib/api/passwordReset";

export function ResetPassword() {
  const loc = useLocation();
  const nav = useNavigate();

  const tokenFromUrl = useMemo(() => {
    const p = new URLSearchParams(loc.search);
    return p.get("token") ?? "";
  }, [loc.search]);

  const [token, setToken] = useState(tokenFromUrl);
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");

    try {
      const res = await confirmPasswordReset(token, newPassword);
      setMsg(res.message);
      nav("/login");
    } catch {
      setErr("Token inválido/expirado ou senha fraca.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-void">
      <div className="w-full max-w-lg bg-zinc-900/40 border border-white/5 p-8 rounded-3xl space-y-4">
        <h1 className="text-xl text-zinc-200 font-bold">Redefinir senha</h1>
        <p className="text-sm text-zinc-400">
          Cole o token do e-mail e escolha sua nova senha.
        </p>

        <form onSubmit={submit} className="space-y-3">
          <input
            className="w-full p-3 rounded-xl bg-black/30 border border-white/10"
            placeholder="Token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />

          <input
            type="password"
            className="w-full p-3 rounded-xl bg-black/30 border border-white/10"
            placeholder="Nova senha (mín. 8)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <button className="w-full p-3 rounded-xl bg-zinc-200 text-black font-semibold">
            Salvar nova senha
          </button>
        </form>

        {err && <div className="text-sm text-red-400">{err}</div>}
        {msg && <div className="text-sm text-green-400">{msg}</div>}
      </div>
    </div>
  );
}
