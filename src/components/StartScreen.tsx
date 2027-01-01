type StartScreenProps = {
  onStart: () => void;
};

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <section className="start-screen">
      <div className="brand-mark" aria-hidden="true">
        <img src={`${import.meta.env.BASE_URL}icons/app-icon.svg`} alt="" />
      </div>
      <p className="eyebrow">작은 고전 추천 서비스</p>
      <h1>오늘의 고전</h1>
      <p className="subtitle">오늘의 기분에 맞는 고전소설 한 권</p>
      <p className="intro">지금의 공기와 마음에 맞는 고전소설 한 권을 골라드립니다.</p>
      <button className="primary-button wide" type="button" onClick={onStart}>
        추천받기
      </button>
      <a className="recovery-link" href="?reset-password=1">작성 계정 비밀번호 재설정</a>
    </section>
  );
}
