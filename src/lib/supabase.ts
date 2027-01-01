import { createClient, isAuthError, type SupabaseClient, type User } from "@supabase/supabase-js";

export type ReviewRow = {
  id: string;
  book_id: string;
  review_text: string | null;
  is_locked: boolean;
  updated_at: string;
  updated_by: string | null;
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

const adminUserId = (import.meta.env.VITE_ADMIN_USER_ID ?? "").trim().toLowerCase();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const isAdminConfigured = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(adminUserId)
  && adminUserId !== "00000000-0000-0000-0000-000000000000";

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : null;

export const isAdminUser = (user: User | null) => Boolean(isAdminConfigured && user?.id.toLowerCase() === adminUserId);

export const getLoginErrorMessage = (error: unknown) => {
  if (isAuthError(error)) {
    if (error.code === "invalid_credentials") {
      return "이메일 또는 비밀번호가 올바르지 않습니다. Supabase에 등록한 작성 계정과 비밀번호를 확인해주세요.";
    }
    if (error.code === "email_not_confirmed") {
      return "이메일 인증이 완료되지 않았습니다. 가입 또는 초대 메일의 인증을 완료해주세요.";
    }
    if (error.status === 429) {
      return "로그인 시도가 너무 많습니다. 잠시 후 다시 시도해주세요.";
    }
    if (error.name === "AuthRetryableFetchError" || (error.status ?? 0) >= 500) {
      return "로그인 서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 잠시 후 다시 시도해주세요.";
    }
    return `로그인에 실패했습니다. 오류 코드: ${error.code ?? error.status ?? "unknown"}.`;
  }
  return "로그인 중 오류가 발생했습니다. 인터넷 연결을 확인하고 다시 시도해주세요.";
};
