'use client';
/**
 * Liga cada página do layout ao estado global (o que o App.tsx original
 * fazia passando props pelas <Route>).
 */
import React from 'react';
import { useSite } from './SiteContext';
import { Navigate } from '../lib/router';
import { PublicHome } from '../views/PublicHome';
import { ArticleDetail } from '../views/ArticleDetail';
import { Login } from '../views/Login';
import { Profile } from '../views/Profile';
import { Books } from '../views/Books';
import { CaseBoard } from '../views/CaseBoard';

const Loading = ({ text }: { text: string }) => (
  <div className="min-h-screen flex items-center justify-center text-zinc-500">{text}</div>
);

export function HomeRoute({ selectedCategory }: { selectedCategory: string | null }) {
  const { articles } = useSite();
  return <PublicHome articles={articles} selectedCategory={selectedCategory} />;
}

export function ArticleRoute() {
  const { articles, setArticles, user, authReady } = useSite();
  // Espera conferir a sessão antes de decidir entre o dossiê e a tela "Acesso Necessário"
  if (!authReady) return <Loading text="Carregando dossiê..." />;
  return <ArticleDetail articles={articles} setArticles={setArticles} user={user} />;
}

export function LoginRoute() {
  const { login } = useSite();
  return <Login onLogin={login} />;
}

export function ProfileRoute() {
  const { user, articles, setArticles, setUser, authReady, justLoggedOut } = useSite();
  if (!authReady) return <Loading text="Carregando perfil..." />;
  // Saiu da conta estando no perfil: vai para a home (como no original), não para o login
  if (!user && justLoggedOut) return <Navigate to="/" />;
  return <Profile user={user} articles={articles} setArticles={setArticles} setUser={setUser} />;
}

export function BooksRoute() {
  const { articles } = useSite();
  return <Books articles={articles} />;
}

export function CaseBoardRoute() {
  const { user } = useSite();
  return <CaseBoard user={user} />;
}
