import { NotAvailableError } from './api';
export async function uploadFile(_file: File): Promise<{ url: string }> {
  throw new NotAvailableError('O envio de arquivos pelo site');
}
