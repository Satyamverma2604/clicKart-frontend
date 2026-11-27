import "./AnimatedBackground.css";

function AnimatedBackground() {
  return (
    <div className="particle-background" aria-hidden="true">
      {Array.from({ length: 32 }, (_, index) => {
        const size = 2 + (index % 4);

        return (
          <span
            className="particle"
            key={index}
            style={{
              left: `${(index * 37 + 7) % 100}%`,
              top: `${(index * 61 + 11) % 100}%`,
              width: `${size}px`,
              height: `${size}px`,
              animationDuration: `${5 + (index % 7)}s`,
              animationDelay: `${-(index % 11)}s`,
            }}
          />
        );
      })}
    </div>
  );
}

export default AnimatedBackground;
