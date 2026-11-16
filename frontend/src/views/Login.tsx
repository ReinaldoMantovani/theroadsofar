'use client';
import React, { useState } from "react";
import { Link, useNavigate } from "../lib/router";
import { registerWithName } from "../lib/api/auth";
import { API_BASE_URL } from "../lib/api/api";
import axios from "axios";

/**
 * Login + Registro no mesmo lugar.
 *
 * - Mantém o contrato existente: o App passa onLogin(email, password)
 * - Se o usuário alternar para "Registrar", chamamos /api/auth/register e depois redirecionamos.
 */
export const Login = ({
  onLogin,
}: {
  onLogin: (email: string, password: string) => Promise<void> | void;
}) => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptPolicies, setAcceptPolicies] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setOk("");

    if (!email || !password) {
      setError("Informe e-mail e senha.");
      return;
    }

    try {
      if (mode === "register") {
        if (password.length < 8) {
          setError("A senha deve ter pelo menos 8 caracteres.");
          return;
        }
        if (password !== confirmPassword) {
          setError("As senhas não conferem.");
          return;
        }
        if (!acceptPolicies) {
          setError("Aceite os termos, a política de privacidade e o uso de cookies para criar a conta.");
          return;
        }

        await registerWithName(email, password, displayName);
        // O endpoint de registro já salva os tokens. Também atualizamos o
        // estado React do App, evitando permanecer como visitante até recarregar.
        await Promise.resolve(onLogin(email, password));
        setOk("Conta criada! Você já está logado.");
        const afterRegister = localStorage.getItem("trsf_previous_path");
        localStorage.removeItem("trsf_previous_path");
        navigate(afterRegister || "/");
        return;
      }

      await Promise.resolve(onLogin(email, password));

      const previousPath = localStorage.getItem("trsf_previous_path");
      if (previousPath) {
        localStorage.removeItem("trsf_previous_path");
        navigate(previousPath);
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error(err);
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          setError(`Não foi possível alcançar a API (${API_BASE_URL || "/api via Vite"}). Verifique se o container backend está ativo e consulte /health.`);
        } else if (err.response.status === 503) {
          setError(`A API respondeu, mas o banco MySQL ainda não está pronto. Consulte ${API_BASE_URL || ""}/health e execute o diagnóstico do backend.`);
        } else if (err.response.status === 409) {
          setError("Este e-mail já está cadastrado. Tente entrar na sua conta.");
        } else if (err.response.status === 429) {
          setError("Muitas tentativas. Aguarde alguns minutos para tentar novamente.");
        } else {
          setError(err.response.data?.message || `Não foi possível concluir a solicitação (HTTP ${err.response.status}).`);
        }
      } else if (err instanceof Error && /backend indisponível|recusando conexão/i.test(err.message)) {
        setError(`O backend está indisponível (${API_BASE_URL || "/api via Vite"}). Consulte /health e os logs do Docker.`);
      } else {
        setError("Não foi possível concluir a solicitação. Tente novamente.");
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-void relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(193,18,31,0.08)_0,transparent_70%)]" />

      <div className="w-full max-w-lg bg-zinc-900/40 backdrop-blur-3xl border border-white/5 p-6 sm:p-10 md:p-14 rounded-[2rem] md:rounded-[3rem] shadow-2xl relative z-10 space-y-6 text-center">
        <div className="flex gap-2">
          <button
            type="button"
            className={`flex-1 p-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] ${
              mode === "login" ? "bg-zinc-800 text-oldpaper" : "bg-transparent border border-white/10 text-zinc-400"
            }`}
            onClick={() => setMode("login")}
          >
            Entrar
          </button>
          <button
            type="button"
            className={`flex-1 p-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] ${
              mode === "register" ? "bg-zinc-800 text-oldpaper" : "bg-transparent border border-white/10 text-zinc-400"
            }`}
            onClick={() => setMode("register")}
          >
            Registrar
          </button>
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold italic uppercase tracking-tighter text-oldpaper leading-none">
            {mode === "login" ? "IDENTIFIQUE-" : "CRIE-"}
            <span className="text-blood">SE</span>
          </h2>
          <p className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 opacity-60">
            {mode === "login" ? "Nódulo de Acesso" : "Portal de Registro"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {mode === "register" && (
            <input
              autoComplete="name"
              placeholder="NOME (opcional)"
              className="w-full bg-void/50 border border-white/5 p-4 rounded-xl outline-none focus:border-blood/50 transition-all font-sans text-[10px] uppercase tracking-widest text-oldpaper placeholder:text-zinc-700"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          )}

          <input
            type="email"
            autoComplete="email"
            placeholder="E-MAIL"
            className="w-full bg-void/50 border border-white/5 p-4 rounded-xl outline-none focus:border-blood/50 transition-all font-sans text-[10px] uppercase tracking-widest text-oldpaper placeholder:text-zinc-700"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            placeholder="SENHA"
            className="w-full bg-void/50 border border-white/5 p-4 rounded-xl outline-none focus:border-blood/50 transition-all font-sans text-[10px] uppercase tracking-widest text-oldpaper placeholder:text-zinc-700"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {mode === "register" && (
            <>
            <input
              type="password"
              autoComplete="new-password"
              placeholder="CONFIRMAR SENHA"
              className="w-full bg-void/50 border border-white/5 p-4 rounded-xl outline-none focus:border-blood/50 transition-all font-sans text-[10px] uppercase tracking-widest text-oldpaper placeholder:text-zinc-700"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <label className="flex items-start gap-3 text-xs text-zinc-400">
              <input type="checkbox" className="mt-1 accent-red-700" checked={acceptPolicies} onChange={(e) => setAcceptPolicies(e.target.checked)} />
              <span>Li e aceito os <Link to="/termos" className="underline text-blood">Termos de Uso</Link>, a <Link to="/privacidade" className="underline text-blood">Política de Privacidade</Link> e a <Link to="/cookies" className="underline text-blood">Política de Cookies</Link>.</span>
            </label>
            </>
          )}

          {error && (
            <p className="text-[10px] text-blood font-black uppercase tracking-widest text-center">
              {error}
            </p>
          )}
          {ok && (
            <p className="text-[10px] text-green-400 font-black uppercase tracking-widest text-center">
              {ok}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-blood hover:bg-rust text-white rounded-xl font-black uppercase text-[10px] tracking-[0.2em] transition-all shadow-xl shadow-blood/10 active:scale-95"
          >
            {mode === "login" ? "CruzAR o Limiar" : "Criar Conta"}
          </button>

          {mode === "login" && (
            <div className="text-center text-xs text-zinc-400">
              <Link to="/forgot-password" className="underline">
                Esqueci minha senha
              </Link>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
