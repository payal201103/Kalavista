
export default function InfiniteScroller() {
  return (
    <div className=" overflow-hidden py-6">
      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll {
          animation: scroll 18s linear infinite;
        }
      `}</style>

      <div className="flex whitespace-nowrap animate-scroll">
        {[...Array(20)].map((_, i) => (
          <span
            key={i}
            className="text-[#B5014133]/20 font-barlow font-bold text-5xl md:text-7xl px-10 tracking-wide"
          >
            KALAVISTA
          </span>
        ))}
      </div>
    </div>
  );
}
