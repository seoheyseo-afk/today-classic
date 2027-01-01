import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { getLoginErrorMessage, isAdminConfigured, isAdminUser, isSupabaseConfigured, supabase, type ReviewRow } from "../lib/supabase";

type ReviewCardProps = {
  bookId: string;
  bookTitle: string;
};

const VIEW_PASSWORD = "2325";

export function ReviewCard({ bookId, bookTitle }: ReviewCardProps) {
  const [review, setReview] = useState<ReviewRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [viewPassword, setViewPassword] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [draft, setDraft] = useState("");

  const isAdmin = useMemo(() => isAdminUser(user), [user]);
  const reviewText = review?.review_text?.trim() ?? "";
  const hasReview = reviewText.length > 0;
  const canReadReview = !hasReview || unlocked || isAdmin;

  useEffect(() => {
    setReview(null);
    setDraft("");
    setUnlocked(false);
    setViewPassword("");
    setShowHint(false);
    setError("");
    setMessage("");

    const client = supabase;
    if (!client) return;

    const fetchReview = async () => {
      setLoading(true);
      const { data, error: fetchError } = await client
        .from("reviews")
        .select("id, book_id, review_text, is_locked, updated_at, updated_by")
        .eq("book_id", bookId)
        .maybeSingle<ReviewRow>();

      if (fetchError) {
        setError("독후감을 불러오지 못했습니다.");
      } else {
        setReview(data);
        setDraft(data?.review_text ?? "");
      }
      setLoading(false);
    };

    void fetchReview();
  }, [bookId]);

  useEffect(() => {
    if (!supabase) return;

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  const handleUnlock = () => {
    if (viewPassword.trim() === VIEW_PASSWORD) {
      setUnlocked(true);
      setMessage("");
      setError("");
      return;
    }
    setError("비밀번호가 맞지 않습니다.");
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || saving) return;

    if (!isAdminConfigured) {
      setError("작성 계정 설정이 완료되지 않았습니다. 사이트 관리자에게 문의해주세요.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: loginPassword,
      });

      if (loginError) {
        setError(getLoginErrorMessage(loginError));
      } else {
        setUser(data.user);
        setLoginPassword("");
        if (!isAdminUser(data.user)) {
          setError("로그인은 성공했지만 독후감 작성 계정이 아닙니다. 작성 계정으로 다시 로그인해주세요.");
        } else {
          setMessage("관리자로 로그인했습니다.");
          setEmail("");
        }
      }
    } catch (loginError) {
      setError(getLoginErrorMessage(loginError));
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase || saving) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      setUser(null);
      setMessage("로그아웃했습니다.");
    } catch {
      setError("로그아웃하지 못했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (!supabase || !user || !isAdmin) return;

    setSaving(true);
    setError("");
    setMessage("");
    const { data, error: saveError } = await supabase
      .from("reviews")
      .upsert(
        {
          book_id: bookId,
          review_text: draft.trim(),
          is_locked: true,
          updated_at: new Date().toISOString(),
          updated_by: user.id,
        },
        { onConflict: "book_id" },
      )
      .select("id, book_id, review_text, is_locked, updated_at, updated_by")
      .single<ReviewRow>();

    if (saveError) {
      setError("저장 권한을 확인해주세요.");
    } else {
      setReview(data);
      setDraft(data.review_text ?? "");
      setMessage("독후감을 저장했습니다.");
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!supabase || !isAdmin || !review) return;
    const confirmed = window.confirm(`${bookTitle} 독후감을 삭제할까요?`);
    if (!confirmed) return;

    setSaving(true);
    setError("");
    setMessage("");
    const { error: deleteError } = await supabase.from("reviews").delete().eq("book_id", bookId);

    if (deleteError) {
      setError("삭제 권한을 확인해주세요.");
    } else {
      setReview(null);
      setDraft("");
      setUnlocked(false);
      setMessage("독후감을 삭제했습니다.");
    }
    setSaving(false);
  };

  return (
    <article className="result-card review-card">
      <div className="review-title-row">
        <h2>독후감</h2>
        <button className="text-button" type="button" onClick={() => setShowHint((value) => !value)}>
          힌트 보기
        </button>
      </div>
      {showHint && <p className="hint-text">a는 내가 좋아하는 숫자, 다음은 a+2</p>}

      {!isSupabaseConfigured && (
        <p className="soft-notice">Supabase 환경변수를 설정하면 책별 독후감 저장을 사용할 수 있습니다.</p>
      )}

      {loading && <p className="muted-text">독후감을 불러오는 중입니다.</p>}

      {!loading && !hasReview && <p className="empty-review">아직 작성하지 않았습니다.</p>}

      {!loading && hasReview && !canReadReview && (
        <div className="lock-box">
          <p>독후감이 잠겨 있습니다.</p>
          <div className="password-row">
            <input
              type="password"
              inputMode="numeric"
              placeholder="보기용 비밀번호"
              value={viewPassword}
              onChange={(event) => setViewPassword(event.target.value)}
            />
            <button className="secondary-button compact" type="button" onClick={handleUnlock}>
              보기
            </button>
          </div>
        </div>
      )}

      {!loading && hasReview && canReadReview && <p className="review-body">{reviewText}</p>}

      {supabase && (
        <div className="admin-section">
          {!isAdminConfigured && (
            <p className="soft-notice">작성 계정 설정이 완료되지 않았습니다. 사이트 관리자에게 문의해주세요.</p>
          )}
          {user && (
            <div className="admin-state">
              <p className="muted-text">{isAdmin ? "관리자로 로그인 중" : "독후감 작성 권한이 없는 계정으로 로그인 중"}</p>
              <button className="text-button" type="button" onClick={handleSignOut} disabled={saving}>
                로그아웃
              </button>
            </div>
          )}
          {!isAdmin && (
            <details>
              <summary>관리자 로그인</summary>
              <p className="muted-text">독후감 작성 계정의 이메일과 비밀번호를 입력해주세요. 보기용 비밀번호와는 별개입니다.</p>
              <form className="login-form" onSubmit={handleLogin}>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="로그인 이메일"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="비밀번호"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                />
                <button className="secondary-button compact" type="submit" disabled={saving || !isAdminConfigured}>
                  {saving ? "로그인 중…" : "로그인"}
                </button>
              </form>
              <a className="recovery-link" href="?reset-password=1">비밀번호를 잊으셨나요?</a>
            </details>
          )}

          {isAdmin && (
            <div className="editor-box">
              <textarea
                aria-label={`${bookTitle} 독후감`}
                rows={8}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="독후감을 입력하세요."
              />
              <div className="editor-actions">
                <button className="primary-button" type="button" onClick={handleSave} disabled={saving}>
                  저장
                </button>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={handleDelete}
                  disabled={saving || !review}
                >
                  삭제
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && <p className="error-text" role="alert">{error}</p>}
      {message && <p className="success-text" role="status">{message}</p>}
    </article>
  );
}
