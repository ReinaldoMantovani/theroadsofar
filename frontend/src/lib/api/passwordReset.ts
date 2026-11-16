export type ForgotPasswordResponse = { message: string; resetUrl?: string | null; resetToken?: string | null };
export type GenericMessage = { message: string };

const UNAVAILABLE =
  'A recuperação de senha por e-mail ainda não está disponível. Fale conosco pela página Contato para redefinir seu acesso.';

export async function requestPasswordReset(_email: string): Promise<ForgotPasswordResponse> {
  return { message: UNAVAILABLE };
}

export async function confirmPasswordReset(_token: string, _newPassword: string): Promise<GenericMessage> {
  throw new Error(UNAVAILABLE);
}
