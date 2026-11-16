import { Suspense } from 'react';
import { ResetPassword } from '../../views/ResetPassword';
export const metadata = { title: 'Redefinir senha', robots: { index: false } };
export default function Page() { return <Suspense fallback={null}><ResetPassword /></Suspense>; }
