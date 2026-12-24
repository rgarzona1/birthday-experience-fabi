export function CelebrationConfetti() {
  return (
    <div className="celebration-confetti" aria-hidden="true">
      {Array.from({ length: 36 }, (_, index) => (
        <span
          className="celebration-confetti-piece"
          key={index}
          style={{
            left: `${2 + ((index * 37) % 96)}%`,
            animationDelay: `${(index % 12) * 0.07}s`,
            animationDuration: `${3 + (index % 5) * 0.25}s`,
          }}
        />
      ))}
    </div>
  );
}
