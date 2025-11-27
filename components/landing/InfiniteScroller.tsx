export default function InfiniteScroller() {
  return (
    <div className="overflow-hidden py-6">
      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        /* Faster on mobile so scrolling doesn't look slow */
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
        {[...Array(40)].map((_, i) => (
          <span
            key={i}
            className="text-[#B5014133]/20 font-barlow font-bold text-7xl md:text-7xl px-10 tracking-wide"
          >
            KALAVISTA
          </span>
        ))}
      </div>
    </div>
  );
}
