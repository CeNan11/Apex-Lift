import React, { useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import type { ChartOptions } from 'chart.js';
import type { WorkoutLog } from '../types';
import { TrendingUp, Award, Activity } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ProgressionChartProps {
  logs: WorkoutLog[];
  selectedExercise: string;
}

export const ProgressionChart: React.FC<ProgressionChartProps> = ({ logs, selectedExercise }) => {
  const [metric, setMetric] = useState<'both' | 'score' | 'volume'>('both');

  // Filter logs for the selected exercise, and sort by date ascending
  const exerciseLogs = logs
    .filter((log) => log.exerciseName === selectedExercise)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (exerciseLogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-900/40 rounded-2xl border border-slate-800/80 h-72 text-center">
        <Activity className="h-10 w-10 text-slate-500 mb-3 animate-pulse" />
        <h3 className="text-slate-300 font-semibold text-lg">No Data Available</h3>
        <p className="text-slate-500 text-sm max-w-xs mt-1">
          Log some workouts for <span className="text-brand-purple font-medium">{selectedExercise}</span> to visualize your progressive overload.
        </p>
      </div>
    );
  }

  // Formatting dates for the x-axis (labels)
  const labels = exerciseLogs.map((log) => {
    const d = new Date(log.date);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  });

  const overloadScores = exerciseLogs.map((log) => log.overloadScore);
  const rawVolumes = exerciseLogs.map((log) => log.volume);

  const data = {
    labels,
    datasets: [
      ...(metric === 'both' || metric === 'score'
        ? [
            {
              label: 'Overload Score (Intensity)',
              data: overloadScores,
              borderColor: '#8b5cf6', // Violet 500
              backgroundColor: 'rgba(139, 92, 246, 0.1)',
              borderWidth: 3,
              pointBackgroundColor: '#8b5cf6',
              pointHoverRadius: 8,
              pointRadius: 5,
              tension: 0.35,
              fill: true,
              yAxisID: 'yScore',
            },
          ]
        : []),
      ...(metric === 'both' || metric === 'volume'
        ? [
            {
              label: 'Raw Volume (kg)',
              data: rawVolumes,
              borderColor: '#06b6d4', // Cyan 500
              backgroundColor: 'rgba(6, 182, 212, 0.05)',
              borderWidth: 2,
              borderDash: [5, 5],
              pointBackgroundColor: '#06b6d4',
              pointHoverRadius: 7,
              pointRadius: 4,
              tension: 0.3,
              fill: true,
              yAxisID: 'yVolume',
            },
          ]
        : []),
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#e2e8f0',
          font: {
            family: 'Plus Jakarta Sans',
            weight: 500,
          },
        },
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#f1f5f9',
        bodyColor: '#f1f5f9',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        titleFont: {
          family: 'Plus Jakarta Sans',
          weight: 600,
        },
        bodyFont: {
          family: 'Plus Jakarta Sans',
        },
        callbacks: {
          afterBody: (context) => {
            const index = context[0].dataIndex;
            const log = exerciseLogs[index];
            return `\nWorkout: ${log.sets} sets x ${log.reps} reps @ ${log.weight}kg\nTempo: ${log.tempo}\nRest: ${log.restTime}s`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.03)',
        },
        ticks: {
          color: '#94a3b8',
          font: {
            family: 'Plus Jakarta Sans',
          },
        },
      },
      yScore: {
        type: 'linear',
        display: metric === 'both' || metric === 'score',
        position: 'left',
        title: {
          display: true,
          text: 'Overload Intensity Score',
          color: '#8b5cf6',
          font: {
            weight: 600,
            family: 'Plus Jakarta Sans',
          },
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#c084fc',
        },
      },
      yVolume: {
        type: 'linear',
        display: metric === 'both' || metric === 'volume',
        position: 'right',
        title: {
          display: true,
          text: 'Raw Volume (kg)',
          color: '#06b6d4',
          font: {
            weight: 600,
            family: 'Plus Jakarta Sans',
          },
        },
        grid: {
          drawOnChartArea: false, // only want grid lines for the main axis
        },
        ticks: {
          color: '#22d3ee',
        },
      },
    },
  };

  // Calculate percentage improvement if we have at least 2 logs
  const getImprovement = () => {
    if (exerciseLogs.length < 2) return null;
    const first = exerciseLogs[0].overloadScore;
    const last = exerciseLogs[exerciseLogs.length - 1].overloadScore;
    const pct = ((last - first) / first) * 100;
    return {
      pct: pct.toFixed(1),
      isPositive: pct >= 0,
    };
  };

  const improvement = getImprovement();

  return (
    <div className="bg-card-bg backdrop-blur-md border border-card-border rounded-2xl p-6 shadow-xl relative overflow-hidden transition-all duration-300 hover:border-slate-700/80">
      {/* Background glow lines */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-purple/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-100">{selectedExercise} Progression</h2>
            {improvement && (
              <span
                className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-xs font-semibold ${
                  improvement.isPositive
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}
              >
                <TrendingUp className={`h-3.5 w-3.5 ${!improvement.isPositive && 'rotate-180'}`} />
                {improvement.isPositive ? '+' : ''}
                {improvement.pct}%
              </span>
            )}
          </div>
          <p className="text-slate-400 text-sm mt-0.5">
            Visualizing raw volume vs. your density/intensity overload score.
          </p>
        </div>

        {/* View toggle */}
        <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-800/80 self-start md:self-auto">
          <button
            onClick={() => setMetric('both')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              metric === 'both'
                ? 'bg-brand-purple text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Metrics
          </button>
          <button
            onClick={() => setMetric('score')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              metric === 'score'
                ? 'bg-brand-purple text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Overload Score
          </button>
          <button
            onClick={() => setMetric('volume')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              metric === 'volume'
                ? 'bg-brand-purple text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Volume
          </button>
        </div>
      </div>

      <div className="h-80 w-full relative z-10">
        <Line data={data} options={options} />
      </div>

      {improvement && improvement.isPositive && parseFloat(improvement.pct) > 0 && (
        <div className="mt-4 flex items-start gap-2.5 bg-brand-purple/10 border border-brand-purple/20 rounded-xl p-3.5 relative z-10">
          <Award className="h-5 w-5 text-brand-purple shrink-0 mt-0.5" />
          <p className="text-sm text-slate-300 leading-snug">
            Awesome progress! By manipulating rep tempos and resting intervals, your lifting output density is{' '}
            <span className="text-brand-purple font-bold">{improvement.pct}% higher</span> than when you started. 
            Keep overloading!
          </p>
        </div>
      )}
    </div>
  );
};
