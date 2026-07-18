import React, { useState } from 'react';
import { Lightbulb, Zap, Info } from 'lucide-react';

export const OverloadTips: React.FC = () => {
  const [activeTab, setActiveTab] = useState<number>(0);

  const tips = [
    {
      title: 'Tempo Control (Time Under Tension)',
      icon: <Zap className="h-5 w-5 text-amber-400" />,
      tagline: 'Make light weights feel heavy.',
      details:
        'Instead of pumping reps quickly, slow down the lowering (eccentric) phase. Taking 3 to 4 seconds to lower a dumbbell increases micro-tears in the muscle fibers, triggering growth without needing a heavier weight.',
      example: 'On a Bicep Curl: Curl up in 1s, hold for 1s at the top, then lower for 4 full seconds.',
    },
    {
      title: 'Reduce Rest Intervals',
      icon: <Zap className="h-5 w-5 text-cyan-400" />,
      tagline: 'Increase density and metabolic stress.',
      details:
        'If you rest for 2 minutes, your muscles recover ~90% of their capacity. By shortening your rest to 60 or 45 seconds, you force your muscles to work in a fatigued state, which builds massive metabolic conditioning and hypertrophy.',
      example: 'Perform a set, rest exactly 45 seconds on a timer, and immediately begin the next set.',
    },
    {
      title: 'Pause at the Stretch',
      icon: <Zap className="h-5 w-5 text-emerald-400" />,
      tagline: 'Eliminate momentum and elastic energy.',
      details:
        'Your muscles have an elastic "stretch reflex" that helps you bounce weights. By holding a full stretch position for 2 seconds, you eliminate this assist, forcing your muscles to do 100% of the work from a dead stop.',
      example: 'At the bottom of a Dumbbell Goblet Squat or Bicep Curl, pause completely for 2 seconds before lifting.',
    },
    {
      title: 'Unilateral Training',
      icon: <Zap className="h-5 w-5 text-pink-400" />,
      tagline: 'Isolate muscle and double the challenge.',
      details:
        'When you lift with both arms/legs, your body can cheat or compensate. Training one side at a time (unilateral) forces your core to stabilize, lets you focus 100% of your neural drive on a single muscle, and uncovers strength imbalances.',
      example: 'Replace regular squats with Single-Leg Bulgarian Split Squats, or do Single-Arm Dumbbell Rows.',
    },
  ];

  return (
    <div className="bg-card-bg backdrop-blur-md border border-card-border rounded-2xl p-6 shadow-xl relative overflow-hidden transition-all duration-300 hover:border-slate-700/80">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="h-6 w-6 text-amber-400" />
        <h2 className="text-xl font-bold text-slate-100">Fixed-Weight Overload Guide</h2>
      </div>
      <p className="text-slate-400 text-sm mb-5">
        Since you only have two dumbbells, you can't just buy heavier ones. Use these four science-backed strategies to keep stimulating muscle growth.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-4 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800/80">
        {tips.map((tip, idx) => (
          <button
            key={idx}
            onClick={() => setActiveTab(idx)}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold text-left transition-all duration-200 ${
              activeTab === idx
                ? 'bg-slate-800 text-white shadow-md border-b-2 border-brand-purple'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
            }`}
          >
            {tip.icon}
            <span className="truncate">{tip.title.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      <div className="bg-slate-950/40 border border-slate-800/50 rounded-xl p-5 min-h-[160px] flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-sm font-bold text-slate-200">{tips[activeTab].title}</span>
            <span className="text-xs text-brand-cyan bg-brand-cyan/10 px-2 py-0.5 rounded-full font-medium">
              {tips[activeTab].tagline}
            </span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed mb-4">
            {tips[activeTab].details}
          </p>
        </div>

        <div className="flex items-start gap-2 bg-slate-900/60 border border-slate-800 rounded-lg p-3">
          <Info className="h-4 w-4 text-brand-purple shrink-0 mt-0.5" />
          <p className="text-xs text-slate-300">
            <span className="font-bold text-brand-purple">How to apply:</span> {tips[activeTab].example}
          </p>
        </div>
      </div>
    </div>
  );
};
