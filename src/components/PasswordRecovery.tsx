import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { getPasswordResetErrorMessage, isAdminUser, isPasswordRecoveryRedirect, supabase } from "../lib/supabase";

export function PasswordRecovery({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(() => isPasswordRecoveryRedirect
    || new URLSearchParams(window.location.search).has("reset-password")
    || new URLSearchParams(window.location.hash.slice(1)).has("error"));
  const [ready, setReady] = useState(!supabase);
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(false);
  const [retryRecovery, setRetryRecovery] = useState(false);
  const canChangePassword = isAdminUser(user) && !retryRecovery;

  useEffect(() => {
    if (!supabase) return;
    let mounted = true;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setReady(true);
      if (event === "PASSWORD_RECOVERY") {
        setActive(true);
        setRetryRecovery(false);
      }
    });
    void supabase.auth.initialize().then(({ error: initializationError }) => {
      if (!mounted || !initializationError || !active) return;
      setReady(true);
      setRetryRecovery(true);
      setError("재설정 링크를 확인하지 못했습니다. 만료되었거나 이미 사용한 링크일 수 있습니다. 새 메일을 요청해주세요.");
    }).catch(() => {
      if (!mounted) return;
      setReady(true);
      setRetryRecovery(true);
      setError("로그인 서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해주세요.");
    });
    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const handleRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const redirectUrl = new URL(import.meta.env.BASE_URL, window.location.href);
      redirectUrl.search = "?reset-password=1";
      redirectUrl.hash = "";
      const { error: requestError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirectUrl.href,
      });
      if (requestError) throw requestError;
      setMessage("등록된 이메일이라면 재설정 메일이 발송됩니다. 받은편지함과 스팸함을 확인하고, 가장 최근 메일의 링크를 열어주세요.");
    } catch (requestError) {
      setError(getPasswordResetErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || busy || !canChangePassword) return;
    setError("");
    setMessage("");
    if (password.length < 8) {
      setError("새 비밀번호는 8자 이상 입력해주세요.");
      return;
    }
    if (password !== confirmation) {
      setError("새 비밀번호와 확인 입력이 일치하지 않습니다.");
      return;
    }
    setBusy(true);
    try {
      const { data, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!isAdminUser(data.user) || data.user?.id !== user?.id) {
        setRetryRecovery(true);
        setError("작성 계정의 로그인 상태를 확인하지 못했습니다. 작성 계정으로 재설정 메일을 다시 요청해주세요.");
        return;
      }
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setPassword("");
      setConfirmation("");
      setCompleted(true);
      setMessage("비밀번호를 변경했습니다. 이제 새 비밀번호로 관리자 로그인을 할 수 있습니다.");
    } catch (updateError) {
      setError(getPasswordResetErrorMessage(updateError));
    } finally {
      setBusy(false);
    }
  };

  if (!active) return children;

  return (
    <main className="app-shell">
      <section className="result-card recovery-card">
        <p className="eyebrow">독후감 작성 계정</p>
        <h1>비밀번호 재설정</h1>
        {!supabase ? (
          <p className="soft-notice">계정 연결 설정이 완료되지 않았습니다. 사이트 관리자에게 문의해주세요.</p>
        ) : !ready ? (
          <p className="muted-text" role="status">재설정 링크를 확인하고 있습니다.</p>
        ) : !completed && (
          canChangePassword ? (
            <form className="login-form" onSubmit={handleUpdate}>
              <p className="muted-text">{user?.email} 계정의 새 비밀번호를 입력해주세요.</p>
              <label htmlFor="new-password">새 비밀번호</label>
              <input id="new-password" type="password" autoComplete="new-password" required minLength={8}
                value={password} onChange={(event) => setPassword(event.target.value)} disabled={busy} />
              <label htmlFor="confirm-password">새 비밀번호 확인</label>
              <input id="confirm-password" type="password" autoComplete="new-password" required minLength={8}
                value={confirmation} onChange={(event) => setConfirmation(event.target.value)} disabled={busy} />
              <button className="primary-button" type="submit" disabled={busy}>
                {busy ? "저장 중…" : "새 비밀번호 저장"}
              </button>
              <button className="text-button" type="button" disabled={busy} onClick={() => {
                setPassword("");
                setConfirmation("");
                setRetryRecovery(true);
                setError("");
              }}>재설정 메일 다시 받기</button>
            </form>
          ) : (
            <form className="login-form" onSubmit={handleRequest}>
              {user && !isAdminUser(user) && <p className="soft-notice">현재 로그인한 계정은 작성 계정이 아닙니다. 작성 계정의 이메일을 입력해주세요.</p>}
              <p className="muted-text">작성 계정의 이메일로 새 비밀번호를 설정할 수 있는 링크를 보내드립니다.</p>
              <label htmlFor="recovery-email">작성 계정 이메일</label>
              <input id="recovery-email" type="email" autoComplete="email" required
                value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy} />
              <button className="primary-button" type="submit" disabled={busy}>
                {busy ? "요청 중…" : "재설정 메일 받기"}
              </button>
            </form>
          )
        )}
        {error && <p className="error-text" role="alert">{error}</p>}
        {message && <p className="success-text" role="status">{message}</p>}
        <a className="recovery-link" href={import.meta.env.BASE_URL}>오늘의 고전으로 돌아가기</a>
      </section>
    </main>
  );
}
