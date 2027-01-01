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

export const isPasswordRecoveryRedirect = typeof window !== "undefined"
  && ["recovery", "invite"].includes(new URLSearchParams(window.location.hash.slice(1)).get("type") ?? "");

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

export const getPasswordResetErrorMessage = (error: unknown) => {
  if (isAuthError(error)) {
    if (error.code === "same_password") {
      return "기존 비밀번호와 다른 새 비밀번호를 입력해주세요.";
    }
    if (error.code === "weak_password") {
      return "비밀번호가 보안 조건을 충족하지 않습니다. 더 긴 비밀번호에 대소문자, 숫자, 기호를 함께 사용해주세요.";
    }
    if (error.status === 429) {
      return "요청이 너무 많습니다. 잠시 기다린 뒤 다시 시도해주세요.";
    }
    if (error.code === "email_address_not_authorized") {
      return "이 이메일 주소로 메일을 보낼 수 없습니다. 사이트 관리자의 메일 발송 설정 확인이 필요합니다.";
    }
    if (error.code === "otp_expired" || error.status === 401 || error.code === "session_not_found"
      || error.code === "session_expired" || error.name === "AuthSessionMissingError") {
      return "재설정 링크가 만료되었거나 로그인 상태가 끝났습니다. 새 재설정 메일을 요청해주세요.";
    }
    return `비밀번호 재설정을 완료하지 못했습니다. 잠시 후 다시 시도해주세요. 오류 코드: ${error.code ?? error.status ?? "unknown"}.`;
  }
  return "비밀번호 재설정 중 연결 오류가 발생했습니다. 인터넷 연결을 확인하고 다시 시도해주세요.";
};
