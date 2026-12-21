import { useState, useEffect } from 'react';
import { PenTool, ChevronDown, ChevronUp, Share2, ArrowRight, Compass, Quote } from 'lucide-react';
import { parseEssay } from '../utils/parseEssay';

export default function EssayQuestion() {
  const [essay, setEssay] = useState(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    fetch('https://sams-academy-plus.onrender.com/api/posts')
      .then(res => res.json())
      .then(data => {
        const essays = data.filter(p => p.category === 'Essay Question');
        if (essays.length > 0) {
          const latest = essays.sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
          )[0];
          setEssay({ ...latest, sections: parseEssay(latest.content) });
        }
      })
      .catch(err => console.error(err));
  }, []);

  if (!essay) return null;

  const { sections } = essay;

  return (
    <section className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-brand-600 via-purple-500 to-accent p-6 md:p-8 text-white">
          <div className="flex items-center gap-3 mb-2">
            <PenTool size={24} />
            <span className="text-sm font-bold uppercase tracking-wider opacity-90">
              Essay Question of the Day
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-bold">
            {essay.title}
          </h2>
        </div>

        <div className="p-6 md:p-8 space-y-6">

          {/* Deconstruction */}
          {sections.deconstruction && (
            <div className="bg-blue-50 border-l-4 border-blue-500 p-5 rounded-r-xl">
              <div className="flex items-center gap-2 mb-2 text-blue-700 font-bold">
                <Compass size={20} /> Deconstruction
              </div>
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {sections.deconstruction}
              </p>
            </div>
          )}

          {/* Hook */}
          {sections.hook && (
            <div className="bg-amber-50 border-l-4 border-amber-500 p-5 rounded-r-xl">
              <div className="flex items-center gap-2 mb-2 text-amber-700 font-bold">
                <Quote size={20} /> Ready-to-Use Hook
              </div>
              <p className="text-gray-700 whitespace-pre-wrap italic leading-relaxed">
                {sections.hook}
              </p>
            </div>
          )}

          {/* Expand toggle */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-center gap-2 py-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-brand-600 font-bold transition border border-gray-200"
          >
            {expanded ? (
              <>Show Less <ChevronUp size={20} /></>
            ) : (
              <>Explore PESTLE, Model Essay & Fodder Bank <ChevronDown size={20} /></>
            )}
          </button>

          {expanded && (
            <>
              {/* PESTLE */}
              {sections.pestle && (
                <div>
                  <h3 className="font-bold text-lg text-gray-900 mb-3">🧩 Brainstorming Grid (PESTLE)</h3>
                  <div className="bg-gray-50 p-5 rounded-xl whitespace-pre-wrap text-gray-700 leading-relaxed text-sm">
                    {sections.pestle}
                  </div>
                </div>
              )}

              {/* Model Essay preview */}
              {sections.model && (
                <div>
                  <h3 className="font-bold text-lg text-gray-900 mb-3">📝 Model Essay</h3>
                  <div className="bg-white border rounded-xl p-5 max-h-64 overflow-hidden relative">
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">
                      {sections.model.slice(0, 600)}…
                    </p>
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
                  </div>
                  <a
                    href={`/essay?id=${essay.id}`}
                    className="mt-3 inline-flex items-center gap-2 text-brand-600 font-bold hover:underline"
                  >
                    Read Full Model Essay <ArrowRight size={16} />
                  </a>
                </div>
              )}

              {/* Fodder Bank */}
              {sections.fodder && (
                <div className="bg-amber-50 border-l-4 border-amber-600 p-5 rounded-r-xl">
                  <h3 className="font-bold text-amber-800 mb-2">📚 Fodder Bank</h3>
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">
                    {sections.fodder}
                  </p>
                </div>
              )}
            </>
          )}

          {/* Share */}
          <button
            onClick={() => {
              const text = `Essay Question of the Day on Dr. SAMS Academy: *${essay.title}*\n\nhttps://drsamsacademy.in/essay?id=${essay.id}`;
              window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
            }}
            className="inline-flex items-center px-5 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition"
          >
            <Share2 size={18} className="mr-2" /> Share on WhatsApp
          </button>
        </div>
      </div>
    </section>
  );
}