import { useState, useEffect } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function SpecialRibbon() {
  const [title, setTitle] = useState(null);

  useEffect(() => {
    fetch('https://sams-academy-plus.onrender.com/api/posts')
      .then(res => res.json())
      .then(data => {
        const specials = data.filter(p => p.category === "Today's Special");
        if (specials.length > 0) {
          const latest = specials.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
          setTitle(latest.title);
        }
      })
      .catch(err => console.error(err));
  }, []);

  if (!title) return null;

  return (
    <div className="flex justify-center mt-8">
      <a
        href="/special"
        className="group relative inline-flex items-center gap-3 px-6 py-3 rounded-full overflow-hidden
                   bg-gradient-to-r from-brand-600 via-purple-500 to-accent
                   text-white font-semibold
                   shadow-lg shadow-purple-500/30
                   hover:shadow-2xl hover:shadow-accent/40
                   hover:-translate-y-0.5 transition-all duration-300
                   ring-2 ring-amber-300/70 hover:ring-4 hover:ring-amber-300
                   animate-gentle-pulse"
      >
        {/* Shimmer sweep on hover */}
        <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full
                         bg-gradient-to-r from-transparent via-white/30 to-transparent
                         transition-transform duration-1000 ease-out" />

        {/* Badge */}
        <span className="relative flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
          <Sparkles size={14} className="text-amber-200 animate-pulse" />
          Today's Special
        </span>

        {/* Title */}
        <span className="relative max-w-[260px] md:max-w-md truncate text-sm md:text-base">
          {title}
        </span>

        {/* Arrow */}
        <ArrowRight
          size={18}
          className="relative transition-transform duration-300 group-hover:translate-x-1"
        />
      </a>
    </div>
  );
}