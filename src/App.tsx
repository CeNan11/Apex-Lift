import { useState, useEffect } from 'react';
import { 
  Dumbbell, 
  Plus, 
  Trash2, 
  Flame, 
  Award, 
  History, 
  Database, 
  Target,
  Sparkles
} from 'lucide-react';
import type { WorkoutLog } from './types';
import { DEFAULT_EXERCISES, TEMPO_OPTIONS, REST_OPTIONS } from './constants';
import { ProgressionChart } from './components/ProgressionChart';
import { OverloadTips } from './components/OverloadTips';

function App() {
  // Workout Logs State
  const [logs, setLogs] = useState<WorkoutLog[]>(() => {
    const saved = localStorage.getItem('apex_lift_logs');
    return saved ? JSON.parse(saved) : [];
  });

  // Form State
  const [exerciseName, setExerciseName] = useState<string>(DEFAULT_EXERCISES[0].name);
  const [customExercise, setCustomExercise] = useState<string>('');
  const [isCustom, setIsCustom] = useState<boolean>(false);
  
  // Quick weight helper (since user has two dumbbells of a specific weight)
  const [defaultDumbbellWeight, setDefaultDumbbellWeight] = useState<number>(() => {
    const saved = localStorage.getItem('apex_lift_default_weight');
    return saved ? parseFloat(saved) : 10;
  });
  
  const [weight, setWeight] = useState<number>(defaultDumbbellWeight);
  const [sets, setSets] = useState<number>(3);
  const [reps, setReps] = useState<number>(8);
  const [tempo, setTempo] = useState<keyof typeof TEMPO_OPTIONS>('normal');
  const [restTime, setRestTime] = useState<keyof typeof REST_OPTIONS>(120);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Selected exercise for chart
  const [selectedChartExercise, setSelectedChartExercise] = useState<string>(DEFAULT_EXERCISES[0].name);

  // Sync logs with localStorage
  useEffect(() => {
    localStorage.setItem('apex_lift_logs', JSON.stringify(logs));
  }, [logs]);

  // Sync default dumbbell weight with localStorage and form
  useEffect(() => {
    localStorage.setItem('apex_lift_default_weight', defaultDumbbellWeight.toString());
    setWeight(defaultDumbbellWeight);
  }, [defaultDumbbellWeight]);

  // If logs change, set selected chart exercise to the most recently logged one if none is selected
  useEffect(() => {
    if (logs.length > 0 && !logs.some(l => l.exerciseName === selectedChartExercise)) {
      setSelectedChartExercise(logs[logs.length - 1].exerciseName);
    }
  }, [logs]);

  // Log handler
  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = isCustom ? customExercise.trim() : exerciseName;
    if (!finalName) return;

    // Calculate scores
    const volume = weight * reps * sets;
    const tempoMultiplier = TEMPO_OPTIONS[tempo].multiplier;
    const restMultiplier = REST_OPTIONS[restTime].multiplier;
    const overloadScore = Math.round(volume * tempoMultiplier * restMultiplier * 10) / 10;

    const newLog: WorkoutLog = {
      id: crypto.randomUUID(),
      date,
      exerciseName: finalName,
      weight,
      sets,
      reps,
      tempo,
      restTime,
      volume,
      overloadScore,
    };

    setLogs((prev) => [newLog, ...prev]);
    setSelectedChartExercise(finalName);

    // Reset some form values (keep exercise, weight, and date for consecutive logging)
    if (isCustom) {
      setCustomExercise('');
      setIsCustom(false);
      setExerciseName(finalName);
    }
  };

  const handleDeleteLog = (id: string) => {
    if (confirm('Are you sure you want to delete this workout log?')) {
      setLogs((prev) => prev.filter((log) => log.id !== id));
    }
  };

  const handleClearAll = () => {
    if (confirm('DANGER: This will delete all your workout history. Are you absolutely sure?')) {
      setLogs([]);
      localStorage.removeItem('apex_lift_logs');
    }
  };

  // Inject 4 weeks of high-fidelity progressive overload demonstration data
  const handleLoadDemoData = () => {
    const demoLogs: WorkoutLog[] = [];
    const baseDate = new Date();
    
    // Exercises to generate logs for
    const exercises = [
      { name: 'Bicep Curl', startReps: 8, endReps: 12 },
      { name: 'Goblet Squat', startReps: 10, endReps: 15 },
      { name: 'Overhead Tricep Extension', startReps: 8, endReps: 12 }
    ];

    // Build progression over 4 weeks
    for (let week = 0; week < 4; week++) {
      const logDate = new Date(baseDate);
      logDate.setDate(baseDate.getDate() - (21 - week * 7)); // Spread out over past 3 weeks to today
      const dateStr = logDate.toISOString().split('T')[0];

      exercises.forEach((ex) => {
        let currentReps = ex.startReps + week; // Slowly increase reps
        let currentTempo: keyof typeof TEMPO_OPTIONS = 'normal';
        let currentRest: keyof typeof REST_OPTIONS = 120;

        if (week === 1) {
          currentRest = 90; // Week 2: decrease rest time
        } else if (week === 2) {
          currentTempo = 'slow-eccentric'; // Week 3: slow down tempo
        } else if (week === 3) {
          currentTempo = 'paused'; // Week 4: pause at stretch
          currentRest = 60; // and decrease rest even more
          currentReps = ex.endReps;
        }

        const currentWeight = defaultDumbbellWeight;
        const volume = currentWeight * currentReps * 3; // 3 sets
        const tempoMultiplier = TEMPO_OPTIONS[currentTempo].multiplier;
        const restMultiplier = REST_OPTIONS[currentRest].multiplier;
        const overloadScore = Math.round(volume * tempoMultiplier * restMultiplier * 10) / 10;

        demoLogs.push({
          id: crypto.randomUUID(),
          date: dateStr,
          exerciseName: ex.name,
          weight: currentWeight,
          sets: 3,
          reps: currentReps,
          tempo: currentTempo,
          restTime: currentRest,
          volume,
          overloadScore,
        });
      });
    }

    setLogs(demoLogs.reverse()); // Newest first
    setSelectedChartExercise('Bicep Curl');
  };

  // Stats Calculations
  const totalWorkouts = logs.length;
  
  const highestOverload = logs.reduce((max, log) => {
    return log.overloadScore > max ? log.overloadScore : max;
  }, 0);

  const getActiveStreak = () => {
    if (logs.length === 0) return 0;
    const dates = logs.map(l => l.date).sort();
    const uniqueDates = Array.from(new Set(dates));
    
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    // If no workouts today or yesterday, streak is broken
    if (!uniqueDates.includes(today) && !uniqueDates.includes(yesterday)) {
      return 0;
    }

    let checkDate = new Date();
    // Start checking from today or yesterday
    if (!uniqueDates.includes(today)) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const checkStr = checkDate.toISOString().split('T')[0];
      if (uniqueDates.includes(checkStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const streak = getActiveStreak();

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col selection:bg-brand-purple/30 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-[#0d1425]/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-brand-purple to-brand-cyan rounded-xl shadow-lg shadow-brand-purple/20">
              <Dumbbell className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent leading-none m-0">
                ApexLift
              </h1>
              <span className="text-xs text-brand-cyan font-semibold tracking-wider uppercase block mt-1">
                Dumbbell Overload Engine
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Dumbbell Configuration Widget */}
            <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5">
              <span className="text-xs text-slate-400 font-medium">My DB Pair:</span>
              <input
                type="number"
                value={defaultDumbbellWeight}
                onChange={(e) => setDefaultDumbbellWeight(Math.max(1, parseFloat(e.target.value) || 0))}
                className="w-12 bg-slate-950 border border-slate-700/60 rounded px-1.5 py-0.5 text-center text-sm text-brand-cyan font-bold focus:outline-none focus:border-brand-cyan"
              />
              <span className="text-xs text-slate-400">kg</span>
            </div>

            {logs.length === 0 && (
              <button
                onClick={handleLoadDemoData}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-xl text-xs font-semibold text-slate-300 transition-all cursor-pointer"
              >
                <Database className="h-3.5 w-3.5" />
                Load Demo Data
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Grid Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form Section */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-card-bg backdrop-blur-md border border-card-border rounded-2xl p-6 shadow-xl relative overflow-hidden transition-all duration-300 hover:border-slate-700/80">
            
            {/* Ambient background glow inside cards */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-center gap-2 mb-6">
              <Plus className="h-5 w-5 text-brand-cyan" />
              <h2 className="text-lg font-bold text-slate-100">Log Exercise Set</h2>
            </div>

            <form onSubmit={handleAddLog} className="flex flex-col gap-4 relative z-10">
              
              {/* Exercise Selector */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wide">Exercise</label>
                  <button
                    type="button"
                    onClick={() => setIsCustom(!isCustom)}
                    className="text-xs text-brand-cyan hover:underline"
                  >
                    {isCustom ? 'Select Default' : '+ Add Custom'}
                  </button>
                </div>

                {isCustom ? (
                  <input
                    type="text"
                    required
                    placeholder="Enter custom exercise..."
                    value={customExercise}
                    onChange={(e) => setCustomExercise(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-cyan"
                  />
                ) : (
                  <select
                    value={exerciseName}
                    onChange={(e) => setExerciseName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-cyan"
                  >
                    {DEFAULT_EXERCISES.map((ex) => (
                      <option key={ex.name} value={ex.name}>
                        {ex.name} ({ex.category})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Date selection */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                  Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-cyan"
                  />
                </div>
              </div>

              {/* Weight, Sets, Reps Row */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    required
                    value={weight}
                    onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-center text-sm font-semibold text-slate-100 focus:outline-none focus:border-brand-cyan"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                    Sets
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={sets}
                    onChange={(e) => setSets(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-center text-sm font-semibold text-slate-100 focus:outline-none focus:border-brand-cyan"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                    Reps
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={reps}
                    onChange={(e) => setReps(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-center text-sm font-semibold text-slate-100 focus:outline-none focus:border-brand-cyan"
                  />
                </div>
              </div>

              {/* Tempo Modifiers */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                  Tempo / Speed
                </label>
                <select
                  value={tempo}
                  onChange={(e) => setTempo(e.target.value as keyof typeof TEMPO_OPTIONS)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-cyan mb-1"
                >
                  {Object.entries(TEMPO_OPTIONS).map(([key, opt]) => (
                    <option key={key} value={key}>
                      {opt.label} (x{opt.multiplier})
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-500 italic block pl-1">
                  {TEMPO_OPTIONS[tempo].description}
                </span>
              </div>

              {/* Rest Time Modifiers */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                  Rest Between Sets
                </label>
                <select
                  value={restTime}
                  onChange={(e) => setRestTime(parseInt(e.target.value) as keyof typeof REST_OPTIONS)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-cyan mb-1"
                >
                  {Object.entries(REST_OPTIONS).map(([key, opt]) => (
                    <option key={key} value={key}>
                      {opt.label} (x{opt.multiplier})
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-500 italic block pl-1">
                  {REST_OPTIONS[restTime as keyof typeof REST_OPTIONS].description}
                </span>
              </div>

              {/* Preview Score Calculation */}
              <div className="mt-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 flex justify-between items-center">
                <div>
                  <span className="text-[11px] text-slate-500 uppercase tracking-wider block font-bold">
                    Est. Overload Score
                  </span>
                  <span className="text-xl font-extrabold text-brand-cyan">
                    {Math.round(weight * reps * sets * TEMPO_OPTIONS[tempo].multiplier * REST_OPTIONS[restTime as keyof typeof REST_OPTIONS].multiplier * 10) / 10}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-slate-500 uppercase tracking-wider block font-bold">
                    Raw Volume
                  </span>
                  <span className="text-sm font-semibold text-slate-300">
                    {weight * reps * sets} kg
                  </span>
                </div>
              </div>

              {/* Log Button */}
              <button
                type="submit"
                className="w-full mt-2 bg-gradient-to-r from-brand-purple to-brand-cyan hover:opacity-90 active:scale-[0.98] text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-brand-purple/20 cursor-pointer text-sm"
              >
                Submit Entry
              </button>
            </form>
          </div>
        </section>

        {/* Right Column: Visualization & History */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Top Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="bg-card-bg border border-card-border rounded-2xl p-5 flex items-center gap-4 transition-all duration-200 hover:border-slate-800">
              <div className="p-3 bg-brand-cyan/10 rounded-xl text-brand-cyan">
                <Target className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Logged Sets</span>
                <span className="text-2xl font-black text-slate-100">{totalWorkouts}</span>
              </div>
            </div>

            <div className="bg-card-bg border border-card-border rounded-2xl p-5 flex items-center gap-4 transition-all duration-200 hover:border-slate-800">
              <div className="p-3 bg-brand-purple/10 rounded-xl text-brand-purple">
                <Flame className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Peak Score</span>
                <span className="text-2xl font-black text-slate-100">
                  {highestOverload > 0 ? highestOverload : '—'}
                </span>
              </div>
            </div>

            <div className="bg-card-bg border border-card-border rounded-2xl p-5 flex items-center gap-4 transition-all duration-200 hover:border-slate-800">
              <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Current Streak</span>
                <span className="text-2xl font-black text-slate-100">
                  {streak} {streak === 1 ? 'day' : 'days'}
                </span>
              </div>
            </div>

          </div>

          {/* Overload Progression Chart */}
          <div>
            <div className="flex items-center justify-between mb-2 px-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                Chart Focus
              </label>
              <select
                value={selectedChartExercise}
                onChange={(e) => setSelectedChartExercise(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-brand-purple"
              >
                {Array.from(new Set(logs.map((l) => l.exerciseName))).length === 0 ? (
                  <option value={DEFAULT_EXERCISES[0].name}>{DEFAULT_EXERCISES[0].name}</option>
                ) : (
                  Array.from(new Set(logs.map((l) => l.exerciseName))).map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))
                )}
              </select>
            </div>
            <ProgressionChart logs={logs} selectedExercise={selectedChartExercise} />
          </div>

          {/* Overload Tips Module */}
          <OverloadTips />

          {/* Log History */}
          <div className="bg-card-bg backdrop-blur-md border border-card-border rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-brand-purple" />
                <h2 className="text-lg font-bold text-slate-100">Overload History</h2>
              </div>
              {logs.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-xs text-rose-400 hover:text-rose-300 font-semibold cursor-pointer transition-colors"
                >
                  Clear History
                </button>
              )}
            </div>

            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 bg-slate-950/40 rounded-xl border border-slate-900 text-center">
                <Dumbbell className="h-8 w-8 text-slate-600 mb-2 rotate-45" />
                <p className="text-sm text-slate-500">No exercises logged yet. Log your first workout above!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] uppercase text-slate-500 tracking-wider font-bold">
                      <th className="py-3 px-2">Date</th>
                      <th className="py-3 px-2">Exercise</th>
                      <th className="py-3 px-2 text-center">Setup</th>
                      <th className="py-3 px-2 text-center">Tempo / Rest</th>
                      <th className="py-3 px-2 text-right">Volume</th>
                      <th className="py-3 px-2 text-right text-brand-cyan">Overload Score</th>
                      <th className="py-3 px-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-sm">
                    {logs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-900/30 transition-colors group">
                        <td className="py-3.5 px-2 text-slate-400 whitespace-nowrap text-xs">
                          {new Date(log.date).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="py-3.5 px-2 font-semibold text-slate-200">
                          {log.exerciseName}
                        </td>
                        <td className="py-3.5 px-2 text-center text-xs text-slate-300">
                          {log.sets} x {log.reps} rep{log.reps > 1 ? 's' : ''} @ {log.weight}kg
                        </td>
                        <td className="py-3.5 px-2 text-center text-xs">
                          <span className="block text-slate-300 capitalize font-medium">{log.tempo}</span>
                          <span className="text-[10px] text-slate-500">rest {log.restTime}s</span>
                        </td>
                        <td className="py-3.5 px-2 text-right text-xs text-slate-400">
                          {log.volume} kg
                        </td>
                        <td className="py-3.5 px-2 text-right font-black text-brand-cyan">
                          {log.overloadScore}
                        </td>
                        <td className="py-3.5 px-2 text-right">
                          <button
                            onClick={() => handleDeleteLog(log.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Delete entry"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
        
      </main>

      {/* Footer info panel */}
      <footer className="border-t border-slate-800 bg-[#070b13] px-6 py-6 text-center text-xs text-slate-500 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-brand-purple" />
            <span>Built using React, TypeScript, and Tailwind CSS v4.</span>
          </div>
          <p>© 2026 ApexLift. Track your intensity, command your progress.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
