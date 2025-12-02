export default function InfiniteScroller() {
  const colors = ["#814158", "#B50141", "#E30D59", "#B2164E"];

  return (
    <div className="overflow-hidden py-6">
      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        .animate-scroll {
          animation: scroll 10s linear infinite;
        }

        @media (min-width: 640px) {
          .animate-scroll {
            animation: scroll 14s linear infinite;
          }
        }

        @media (min-width: 1024px) {
          .animate-scroll {
            animation: scroll 18s linear infinite;
          }
        }
      `}</style>

      <div className="flex whitespace-nowrap animate-scroll py-8">
        {Array.from({ length: 40 }).map((_, i) => (
          <span
            key={i}
            style={{ color: colors[i % colors.length] }}
            className="font-barlow font-bold text-7xl md:text-7xl px-10 tracking-wide"
          >
            Kalavista
          </span>
        ))}
      </div>
    </div>
  );
}
