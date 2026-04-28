import type { Question } from "../types";

type QuestionScreenProps = {
  question: Question;
  currentIndex: number;
  total: number;
  selectedOptionId?: string;
  onSelect: (optionId: string) => void;
  onPrevious: () => void;
  onNext: () => void;
};

export function QuestionScreen({
  question,
  currentIndex,
  total,
  selectedOptionId,
  onSelect,
  onPrevious,
  onNext,
}: QuestionScreenProps) {
  const progress = ((currentIndex + 1) / total) * 100;
  const isLast = currentIndex === total - 1;

  return (
    <section className="question-screen">
      <header className="progress-header">
        <span>
          {currentIndex + 1} / {total}
        </span>
        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <div className="question-card">
        <p className="question-number">Q{currentIndex + 1}</p>
        <h2>{question.title}</h2>
        <div className="options-list">
          {question.options.map((option) => {
            const selected = selectedOptionId === option.id;
            return (
              <button
                key={option.id}
                className={`option-button ${selected ? "selected" : ""}`}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(option.id)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <nav className="nav-row" aria-label="질문 이동">
        <button className="secondary-button" type="button" onClick={onPrevious} disabled={currentIndex === 0}>
          이전
        </button>
        <button className="primary-button" type="button" onClick={onNext} disabled={!selectedOptionId}>
          {isLast ? "오늘의 고전 보기" : "다음"}
        </button>
      </nav>
    </section>
  );
}
