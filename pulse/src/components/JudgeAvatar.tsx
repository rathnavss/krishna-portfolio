// Small flat practice-judge character: suit, shirt and mint tie in After Rain colors.
// The routine is in the site and works offline; it is not a photo or a real person.

export function JudgeAvatar({ size = 46 }: { size?: number }) {
  return (
    <span className="judge-avatar" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64" role="presentation" focusable="false">
        <circle cx="32" cy="32" r="32" className="ja-bg" />
        <rect x="28" y="35" width="8" height="12" rx="3.2" className="ja-skin" />
        <path d="M9 64 C9 51 19 44.5 32 44.5 C45 44.5 55 51 55 64 Z" className="ja-suit" />
        <path d="M25.5 44.5 L32 55.5 L38.5 44.5 Z" className="ja-shirt" />
        <path d="M24.5 44.5 L32 55.5 L21.8 58.5 L17.2 49.8 Z" className="ja-lapel" />
        <path d="M39.5 44.5 L32 55.5 L42.2 58.5 L46.8 49.8 Z" className="ja-lapel" />
        <path d="M32 47.4 L35.2 51 L33.5 54 L34.7 61.5 L32 64 L29.3 61.5 L30.5 54 L28.8 51 Z" className="ja-tie" />
        <path d="M25.6 44.2 L31.9 49.4 L27.9 47.7 Z" className="ja-shirt" />
        <path d="M38.4 44.2 L32.1 49.4 L36.1 47.7 Z" className="ja-shirt" />
        <circle cx="19.2" cy="28.2" r="2.2" className="ja-skin" />
        <circle cx="44.8" cy="28.2" r="2.2" className="ja-skin" />
        <ellipse cx="32" cy="26.8" rx="12.4" ry="13.4" className="ja-skin" />
        <path d="M19.4 26.2 C18.4 15.8 24.8 10.2 32 10.2 C39.4 10.2 45.7 15.8 44.6 26.2 C42.8 21.2 38.7 18 32 18 C25.3 18 21.2 21.2 19.4 26.2 Z" className="ja-hair" />
        <path d="M24.4 23.7 Q27 22.1 29.6 23.4" fill="none" className="ja-stroke" strokeWidth="1.25" strokeLinecap="round" />
        <path d="M34.4 23.4 Q37 22.1 39.6 23.7" fill="none" className="ja-stroke" strokeWidth="1.25" strokeLinecap="round" />
        <circle cx="27.3" cy="27" r="1.35" className="ja-ink" />
        <circle cx="36.7" cy="27" r="1.35" className="ja-ink" />
        <path d="M32 28.4 L32 31 L30.4 31.5" fill="none" className="ja-stroke" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M27.9 34 Q32 37.3 36.1 34" fill="none" className="ja-stroke" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    </span>
  );
}
