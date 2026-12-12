import { ArrowLeft, ExternalLink } from 'lucide-react';

export default function Flipbook() {
  return (
    <div className="max-w-6xl mx-auto p-4 mt-6 h-screen flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <a href="/zoology" className="inline-flex items-center text-brand-600 hover:underline font-medium">
          <ArrowLeft size={18} className="mr-2" /> Back to Zoology Hub
        </a>
        <a 
          href="/flipbook/Invertebrata_Flipbook.html" 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-brand-600"
        >
          Open in Full Screen <ExternalLink size={16} className="ml-1" />
        </a>
      </div>
      
      {/* Embed the Flipbook */}
      <div className="flex-grow w-full border rounded-2xl overflow-hidden shadow-lg bg-white">
        <iframe 
          src="/flipbook/Invertebrata_Flipbook.html" 
          className="w-full h-full border-0"
          title="Invertebrata Flipbook"
        />
      </div>
    </div>
  );
}