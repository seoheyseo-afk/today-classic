import type { Recommendation } from "../types";
import { ReviewCard } from "./ReviewCard";

type ResultScreenProps = {
  recommendation: Recommendation;
  onEditAnswers: () => void;
  onRestart: () => void;
};

export function ResultScreen({ recommendation, onEditAnswers, onRestart }: ResultScreenProps) {
  const { main, companions, todayType } = recommendation;

  return (
    <section className="result-screen">
      <div className="result-header">
        <p className="eyebrow">오늘의 타입</p>
        <span className="type-badge">{todayType}</span>
      </div>

      <article className="result-card main-result-card">
        <div className="accent-line" />
        <p className="card-kicker">오늘의 고전</p>
        <h1>{main.title}</h1>
        <p className="author">{main.author}</p>
        <div className="reason-block">
          <h2>이 책이 떠오른 이유</h2>
          <p>{main.reason}</p>
        </div>
        <div className="reason-block">
          <h2>읽기 전 한 줄</h2>
          <p>{main.preReadingLine}</p>
        </div>
      </article>

      <article className="result-card">
        <h2>함께 어울리는 책</h2>
        <div className="companion-list">
          {companions.map((book) => (
            <div className="companion-item" key={book.id}>
              <strong>{book.title}</strong>
              <span>{book.author}</span>
              <p>{book.preReadingLine}</p>
            </div>
          ))}
        </div>
      </article>

      <ReviewCard bookId={main.id} bookTitle={main.title} />

      <div className="result-actions">
        <button className="secondary-button" type="button" onClick={onEditAnswers}>
          답변 수정
        </button>
        <button className="primary-button" type="button" onClick={onRestart}>
          다시 추천받기
        </button>
      </div>
    </section>
  );
}
