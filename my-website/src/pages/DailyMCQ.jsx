import { useState, useEffect } from 'react';
import { HelpCircle, CheckCircle, XCircle, Info } from 'lucide-react';

export default function DailyMCQ() {
  const [mcq, setMcq] = useState(null);
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://sams-academy-plus.onrender.com/api/posts')
      .then(res => res.json())
      .then(data => {
        const dailyPosts = data.filter(post => post.category === 'Daily MCQ');
        if (dailyPosts.length > 0) {
          const latest = dailyPosts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
          
          const lines = latest.content.split('\n').map(l => l.trim()).filter(l => l !== '');
          
          // Find the Answer line
          const answerLineIndex = lines.findIndex(l => /^Answer:/i.test(l));
          const answerLine = lines[answerLineIndex] || '';
          const correctAnswer = answerLine.replace(/Answer:/i, '').trim().toUpperCase();
          
          // Find the Explanation block (everything after "Explanation:")
          let explanationText = '';
          const explanationIndex = lines.findIndex(l => /^Explanation/i.test(l));
          if (explanationIndex !== -1) {
            explanationText = lines.slice(explanationIndex).join('\n').replace(/^Explanation[^:]*:/i, '').trim();
          }

          // Extract options
          const options = lines.filter(l => /^[A-D][\.\)]/.test(l.toUpperCase()));
          
          // The question text is the first line
          const questionText = lines[0];

          setMcq({ 
            title: latest.title, 
            question: questionText, 
            options, 
            correctAnswer,
            explanation: explanationText
          });
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading || !mcq) return null;

  return (
    <section className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-gradient-to-br from-brand-50 to-white p-6 md:p-8 rounded-3xl shadow-lg border border-brand-100 relative overflow-hidden">
        
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-100 rounded-full opacity-50 blur-2xl"></div>

        <div className="flex items-center gap-3 mb-4 relative z-10">
          <div className="p-2 bg-brand-600 text-white rounded-lg">
            <HelpCircle size={24} />
          </div>
          <h2 className="text-2xl font-display font-bold text-gray-900">
            Question of the Day
          </h2>
        </div>

        <p className="text-lg font-medium text-gray-800 mb-6 relative z-10 whitespace-pre-wrap">{mcq.question}</p>

        <div className="space-y-3 relative z-10">
          {mcq.options.map((opt, index) => {
            const letter = opt.trim().charAt(0).toUpperCase();
            const text = opt.replace(/^[A-D][\.\)]/, '').trim();
            const isCorrect = letter === mcq.correctAnswer;
            const isSelected = selected === letter;

            let bgClass = "bg-white border-gray-200 hover:border-brand-400";
            if (submitted) {
              if (isCorrect) bgClass = "bg-green-50 border-green-500 text-green-800";
              else if (isSelected && !isCorrect) bgClass = "bg-red-50 border-red-500 text-red-800";
              else bgClass = "bg-gray-50 border-gray-200 opacity-60";
            } else if (isSelected) {
              bgClass = "bg-brand-50 border-brand-500 text-brand-800 shadow-sm";
            }

            return (
              <button
                key={index}
                disabled={submitted}
                onClick={() => setSelected(letter)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between ${bgClass}`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-bold font-mono">{letter})</span>
                  <span className="font-medium whitespace-pre-wrap">{text}</span>
                </div>
                {submitted && isCorrect && <CheckCircle size={20} className="text-green-600 flex-shrink-0" />}
                {submitted && isSelected && !isCorrect && <XCircle size={20} className="text-red-600 flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        {!submitted ? (
          <button 
            onClick={() => selected && setSubmitted(true)}
            disabled={!selected}
            className={`mt-6 w-full md:w-auto px-8 py-3 rounded-xl font-bold text-white transition ${selected ? 'bg-brand-600 hover:bg-brand-700' : 'bg-gray-300 cursor-not-allowed'}`}
          >
            Check Answer
          </button>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-sm font-medium text-gray-500 text-center md:text-left">
              {selected === mcq.correctAnswer ? "🎉 Correct! Great job." : `❌ Incorrect. The right answer is ${mcq.correctAnswer}.`}
            </p>
            
            {/* Display Explanation if available */}
            {mcq.explanation && (
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex gap-3">
                <Info className="text-blue-500 flex-shrink-0 mt-1" size={20} />
                <div>
                  <h4 className="font-bold text-blue-800 text-sm mb-1">Explanation</h4>
                  <p className="text-blue-900 text-sm whitespace-pre-wrap leading-relaxed">{mcq.explanation}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}