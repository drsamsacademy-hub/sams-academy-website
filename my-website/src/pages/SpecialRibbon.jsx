import { useState, useEffect } from 'react';
import { Bookmark, ArrowRight } from 'lucide-react';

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
    <div className="flex justify-center mt-6">
      <a
        href="/special"
        className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 px-5 py-2.5 rounded-full text-sm font-medium hover:bg-amber-100 transition shadow-sm"
      >
        <Bookmark size={16} />
        <span><strong>Today's Special:</strong> {title}</span>
        <ArrowRight size={16} />
      </a>
    </div>
  );
}