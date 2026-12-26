import { useState, useEffect } from 'react';
import { ArrowLeft, Bookmark, Calendar, Share2, Download } from 'lucide-react';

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

  return (
    <div className="max-w-4xl mx-auto p-6 mt-8 mb-20">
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

      {/* Content */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="text-gray-700 whitespace-pre-wrap leading-relaxed text-[16px]">
          {post.content}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 flex flex-wrap gap-3">
          {post.file_url && (
            <a
              href={post.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-5 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition"
            >
              <Download size={18} className="mr-2" /> Download PDF
            </a>
          )}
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
    </div>
  );
}