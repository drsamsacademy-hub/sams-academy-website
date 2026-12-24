import { useState, useEffect } from 'react';
import { ArrowLeft, Bookmark, Calendar, Share2 } from 'lucide-react';

// Parse numbered site lines like:
// "1  Rock-cut Caves of Barabar and Nagarjuni Hills (2026)  Bihar  Early Mauryan..."
function parseSites(content) {
  const lines = content.split('\n');
  const sections = [];
  const sites = [];
  let currentSection = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    // Section header like "A. Prehistoric and early historic (cultural)"
    if (/^[A-F]\.\s/.test(line)) {
      currentSection = { title: line, sites: [] };
      sections.push(currentSection);
      continue;
    }

    // Numbered site line: starts with digits then space
    const m = line.match(/^(\d+)\s+(.+)$/);
    if (m && currentSection) {
      const rest = m[2];
      // Try to split "Site (year)  Location  Importance"
      const yearMatch = rest.match(/\((\d{4})\)/);
      const year = yearMatch ? yearMatch[1] : '';
      const afterYear = yearMatch ? rest.slice(yearMatch.index + yearMatch[0].length).trim() : rest;
      const name = yearMatch ? rest.slice(0, yearMatch.index).trim() : rest;

      // Location is first chunk before 2+ spaces; importance is the rest
      const parts = afterYear.split(/\s{2,}/);
      const location = parts[0] || '';
      const importance = parts.slice(1).join(' ') || '';

      currentSection.sites.push({
        no: m[1],
        name,
        year,
        location,
        importance,
      });
    }
  }
  return sections;
}

export default function Special() {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://sams-academy-plus.onrender.com/api/posts')
      .then(res => res.json())
      .then(data => {
        const specials = data.filter(p => p.category === "Today's Special");
        if (specials.length > 0) {
          const latest = specials.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
          setPost(latest);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 mt-8">
        <p className="text-gray-500">Loading today's special...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto p-6 mt-8">
        <a href="/" className="inline-flex items-center text-brand-600 hover:underline mb-6 font-medium">
          <ArrowLeft size={18} className="mr-2" /> Back to Home
        </a>
        <h1 className="text-3xl font-bold mb-4">Today's Special</h1>
        <p className="text-gray-500">No special content posted yet. Check back soon!</p>
      </div>
    );
  }

  // Split content into:
  //  - prelude (before the "The 82 sites" list)
  //  - structured sections
  //  - postlude (after the list: AP/Telangana focus, Exam Traps, Practice Qs, Sources)
  const content = post.content;
  const sitesStart = content.indexOf('The 82 sites');
  const afterListMarker = content.indexOf('Andhra Pradesh and Telangana focus');

  const prelude = sitesStart > 0 ? content.slice(0, sitesStart).trim() : '';
  const listText = sitesStart > 0
    ? content.slice(sitesStart, afterListMarker > 0 ? afterListMarker : content.length).trim()
    : '';
  const postlude = afterListMarker > 0 ? content.slice(afterListMarker).trim() : '';

  const sections = listText ? parseSites(listText) : [];

  return (
    <div className="max-w-5xl mx-auto p-6 mt-8 mb-20">
      <a href="/" className="inline-flex items-center text-brand-600 hover:underline mb-6 font-medium">
        <ArrowLeft size={18} className="mr-2" /> Back to Home
      </a>

      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
          <Bookmark size={24} />
        </div>
        <span className="text-sm font-bold text-amber-700 uppercase tracking-wider">Today's Special</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-3">{post.title}</h1>

      <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
        <Calendar size={16} />
        <span>{new Date(post.created_at).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>

      {prelude && (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 mb-6">
          <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">{prelude}</div>
        </div>
      )}

      {sections.length > 0 && (
        <div className="space-y-8">
          {sections.map((sec, si) => (
            <div key={si}>
              <h2 className="text-xl md:text-2xl font-display font-bold text-brand-700 mb-4 pb-2 border-b-2 border-brand-100">
                {sec.title}
              </h2>

              <div className="space-y-3">
                {sec.sites.map(s => (
                  <div key={s.no} className="bg-white p-4 md:p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-9 h-9 rounded-full bg-brand-600 text-white text-sm font-bold flex items-center justify-center">
                        {s.no}
                      </div>
                      <div className="flex-grow min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-900 text-base leading-snug">{s.name}</h3>
                          {s.year && (
                            <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">{s.year}</span>
                          )}
                        </div>
                        {s.location && (
                          <p className="text-xs font-semibold text-brand-600 uppercase tracking-wide mb-1">
                            📍 {s.location}
                          </p>
                        )}
                        {s.importance && (
                          <p className="text-sm text-gray-600 leading-relaxed">{s.importance}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {postlude && (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 mt-8">
          <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">{postlude}</div>
        </div>
      )}

      <div className="mt-8 pt-6 border-t border-gray-100 flex flex-wrap gap-3">
        <button
          onClick={() => {
            const text = `Check out Today's Special on Dr. SAMS Academy: *${post.title}*\n\nhttps://drsamsacademy.in/special`;
            window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
          }}
          className="inline-flex items-center px-5 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition"
        >
          <Share2 size={18} className="mr-2" /> Share on WhatsApp
        </button>
      </div>
    </div>
  );
}