import { useState, useEffect } from 'react';
import { X, GraduationCap, ExternalLink } from 'lucide-react';

export default function AnnouncementPopup() {
  const [announcement, setAnnouncement] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    fetch('https://sams-academy-plus.onrender.com/api/posts')
      .then(res => res.json())
      .then(data => {
        const announcements = data.filter(p => p.category === 'Announcement');
        if (announcements.length === 0) return;

        const latest = announcements.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        )[0];

        // Parse expiry date from content: "Expiry: YYYY-MM-DD"
        const lines = latest.content.split('\n');
        const expiryLine = lines.find(line => /^Expiry:/i.test(line.trim()));
        const expiryDate = expiryLine
          ? new Date(expiryLine.split(':')[1].trim() + 'T23:59:59')
          : null;

        const now = new Date();
        if (expiryDate && now > expiryDate) return; // expired

        // Check if already shown today
        const today = now.toDateString();
        const lastShown = localStorage.getItem('sams_announcement_shown');
        if (lastShown === today) return;

        // Strip the Expiry line from displayed content
        const displayContent = lines
          .filter(line => !/^Expiry:/i.test(line.trim()))
          .join('\n')
          .trim();

        setAnnouncement({ title: latest.title, content: displayContent, link: latest.link_url });
        setVisible(true);
      })
      .catch(err => console.error(err));
  }, []);

  const handleClose = () => {
    localStorage.setItem('sams_announcement_shown', new Date().toDateString());
    setVisible(false);
  };

  if (!visible || !announcement) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border-2 border-brand-100 animate-fade-in">
        
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition"
          aria-label="Close announcement"
        >
          <X size={20} />
        </button>

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-gradient-to-br from-brand-500 to-accent rounded-full text-white shadow-lg">
            <GraduationCap size={32} />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-display font-bold text-center text-gray-900 mb-4">
          {announcement.title}
        </h2>

        {/* Content */}
        <div className="text-gray-600 whitespace-pre-wrap text-center mb-6 leading-relaxed">
          {announcement.content}
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col gap-3">
          {announcement.link && (
            <a
              href={announcement.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleClose}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-600 to-accent text-white font-bold rounded-full hover:shadow-xl transition shadow-lg"
            >
              Register Now <ExternalLink size={18} />
            </a>
          )}
          <button
            onClick={handleClose}
            className="w-full px-6 py-2 text-gray-500 font-medium hover:text-gray-700 transition text-sm"
          >
            Maybe later
          </button>
        </div>

      </div>
    </div>
  );
}