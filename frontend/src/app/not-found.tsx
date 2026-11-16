import { Navigate } from '../lib/router';
// Rota inexistente volta para a home, como no layout original
export default function NotFound() {
  return <Navigate to="/" />;
}
