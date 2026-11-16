'use client';
/**
 * Compatibilidade react-router-dom → Next.js App Router.
 * O layout original (frontwork) foi escrito com react-router; esta camada
 * permite reutilizar os componentes praticamente sem alterações.
 */
import NextLink from 'next/link';
import { useParams as useNextParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect } from 'react';

type LinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string; replace?: boolean };

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, replace, ...rest }, ref) {
  // href="#" (sem destino) não deve navegar
  if (to === '#') return <a ref={ref} href="#" {...rest} />;
  return <NextLink ref={ref} href={to} replace={replace} {...rest} />;
});

export function useNavigate() {
  const router = useRouter();
  return (to: string, opts?: { replace?: boolean }) => (opts?.replace ? router.replace(to) : router.push(to));
}

export function useParams<T extends Record<string, string> = Record<string, string>>(): Partial<T> {
  const params = useNextParams() as Record<string, string | string[]>;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(params || {})) out[k] = decodeURIComponent(Array.isArray(v) ? v[0] : v);
  return out as Partial<T>;
}

/** Use apenas dentro de <Suspense> (depende de useSearchParams). */
export function useLocation() {
  const pathname = usePathname();
  const search = useSearchParams();
  const qs = search?.toString();
  return { pathname, search: qs ? `?${qs}` : '' };
}

export function Navigate({ to, replace = true }: { to: string; replace?: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (replace) router.replace(to);
    else router.push(to);
  }, [router, to, replace]);
  return null;
}
