import { useState, useEffect } from 'react';
import { ArrowLeft, Compass, Quote, Share2, FileText } from 'lucide-react';
import { parseEssay } from '../utils/parseEssay';

export default function EssayFullPage() {
  const [essay, setEssay] = useState(null);
  const [hasBoth, setHasBoth] = useState(false);
  const [lang, setLang] = useState('en');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    fetch('https://sams-academy-plus.onrender.com/api/posts')
      .then(res => res.json())
      .then(data => {
        const enList = data.filter(p => p.category === 'Essay Question');
        const teList = data.filter(p => p.category === 'Essay Question (Telugu)');

        if (id) {
          // If a specific id is requested, find it in either list
          const foundEn = enList.find(p => String(p.id) === id);
          const foundTe = teList.find(p => String(p.id) === id);
          const target = foundEn || foundTe;
          if (target) {
            setEssay({ ...target, sections: parseEssay(target.content) });
            setLang(foundEn ? 'en' : 'te');
          }
          return;
        }

        // No id — show latest English (or Telugu if English missing)
        if (enList.length > 0) {
          const latest = enList.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
          setEssay({ ...latest, sections: parseEssay(latest.content) });
          setLang('en');
        } else if (teList.length > 0) {
          const latest = teList.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
          setEssay({ ...latest, sections: parseEssay(latest.content) });
          setLang('te');
        }
        setHasBoth(enList.length > 0 && teList.length > 0);
      })
      .catch(err => console.error(err));
  }, []);

  if (!essay) {
    return (
      <div className="max-w-3xl mx-auto p-6 mt-8">
        <p className="text-gray-500">Loading essay…</p>
      </div>
    );
  }

  const { sections } = essay;

  return (
    <div className="max-w-3xl mx-auto p-6 mt-8 mb-20">
      <a href="/" className="inline-flex items-center text-brand-600 hover:underline mb-6 font-medium">
        <ArrowLeft size={18} className="mr-2" /> Back to Home
      </a>

      <div className="mb-8">
        <div className="text-sm font-bold uppercase tracking-wider text-brand-600 mb-2">
          Essay Question of the Day
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900">{essay.title}</h1>
      </div>

      <div className="space-y-8">
        {sections.deconstruction && (
          <section>
            <h2 className="flex items-center gap-2 text-xl font-bold text-blue-700 mb-3">
              <Compass size={22} /> Deconstruction
            </h2>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{sections.deconstruction}</p>
          </section>
        )}

        {sections.hook && (
          <section className="bg-amber-50 border-l-4 border-amber-500 p-5 rounded-r-xl">
            <h2 className="flex items-center gap-2 text-xl font-bold text-amber-700 mb-3">
              <Quote size={22} /> Ready-to-Use Hook
            </h2>
            <p className="text-gray-700 whitespace-pre-wrap italic leading-relaxed">{sections.hook}</p>
          </section>
        )}

        {sections.pestle && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">🧩 Brainstorming Grid (PESTLE)</h2>
            <div className="bg-gray-50 p-5 rounded-xl whitespace-pre-wrap text-gray-700 leading-relaxed">
              {sections.pestle}
            </div>
          </section>
        )}

        {sections.model && (
          <section>
            <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900 mb-3">
              <FileText size={22} /> Model Essay
            </h2>
            <div className="text-gray-700 whitespace-pre-wrap leading-relaxed text-[17px]">
              {sections.model}
            </div>
          </section>
        )}

        {sections.fodder && (
          <section className="bg-amber-50 border-l-4 border-amber-600 p-5 rounded-r-xl">
            <h2 className="text-xl font-bold text-amber-800 mb-3">📚 Fodder Bank</h2>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{sections.fodder}</p>
          </section>
        )}
      </div>

      <div className="mt-10 pt-6 border-t border-gray-200">
        <button
          onClick={() => {
            const text = `Essay Question: *${essay.title}*\n\nhttps://drsamsacademy.in/essay?id=${essay.id}`;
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