import { ResetPasswordForm } from "./reset-password-form";

interface Props {
  searchParams: Promise<{ token?: string }>;
}

export default async function ResetPasswordPage({ searchParams }: Props) {
  const params = await searchParams;
  const token = params.token ?? "";
  const isValid = token.includes(".");

  return <ResetPasswordForm tokenHash={token} isValid={isValid} />;
}
