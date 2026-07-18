import type { ExerciseDefinition } from './types';

export const TEMPO_OPTIONS = {
  normal: {
    label: 'Normal (1-0-1)',
    multiplier: 1.0,
    description: '1s lowering, 1s lift. Standard tempo.',
  },
  'slow-eccentric': {
    label: 'Slow Eccentric (3-0-1)',
    multiplier: 1.25,
    description: '3s lowering, 1s lift. Maximizes muscle damage.',
  },
  paused: {
    label: 'Paused (2-2-1)',
    multiplier: 1.35,
    description: '2s lowering, 2s pause at the stretch, 1s lift. Removes momentum.',
  },
  'super-slow': {
    label: 'Super Slow (4-2-2)',
    multiplier: 1.55,
    description: '4s lowering, 2s pause, 2s lift. Extreme time under tension.',
  },
} as const;

export const REST_OPTIONS = {
  180: {
    label: '180s (3m)',
    multiplier: 0.9,
    description: 'Full strength recovery. Best for raw power.',
  },
  120: {
    label: '120s (2m)',
    multiplier: 1.0,
    description: 'Standard hypertrophy rest. Good balance.',
  },
  90: {
    label: '90s (1.5m)',
    multiplier: 1.1,
    description: 'Elevated heart rate, higher metabolic fatigue.',
  },
  60: {
    label: '60s (1m)',
    multiplier: 1.25,
    description: 'Accumulates deep muscle fatigue. Very challenging.',
  },
  45: {
    label: '45s',
    multiplier: 1.4,
    description: 'Hyper-focused density. Massive metabolic pump.',
  },
} as const;

export const DEFAULT_EXERCISES: ExerciseDefinition[] = [
  // Arms
  { name: 'Bicep Curl', targetMuscle: 'Biceps', category: 'Arms' },
  { name: 'Hammer Curl', targetMuscle: 'Biceps / Brachialis', category: 'Arms' },
  { name: 'Overhead Tricep Extension', targetMuscle: 'Triceps', category: 'Arms' },
  { name: 'Tricep Kickback', targetMuscle: 'Triceps', category: 'Arms' },
  // Chest
  { name: 'Dumbbell Floor Press', targetMuscle: 'Chest / Triceps', category: 'Chest' },
  { name: 'Dumbbell Flye', targetMuscle: 'Chest', category: 'Chest' },
  // Legs
  { name: 'Goblet Squat', targetMuscle: 'Quads / Glutes', category: 'Legs' },
  { name: 'Dumbbell Lunge', targetMuscle: 'Quads / Glutes / Hamstrings', category: 'Legs' },
  { name: 'Romanian Deadlift (RDL)', targetMuscle: 'Hamstrings / Glutes', category: 'Legs' },
  // Back
  { name: 'Single-Arm Dumbbell Row', targetMuscle: 'Lats / Upper Back', category: 'Back' },
  { name: 'Dumbbell Pullover', targetMuscle: 'Lats / Chest', category: 'Back' },
  // Shoulders
  { name: 'Overhead Shoulder Press', targetMuscle: 'Deltoids', category: 'Shoulders' },
  { name: 'Lateral Raise', targetMuscle: 'Side Deltoids', category: 'Shoulders' },
  { name: 'Rear Delt Fly', targetMuscle: 'Rear Deltoids', category: 'Shoulders' },
];
