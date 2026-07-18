export interface WorkoutLog {
  id: string;
  date: string;
  exerciseName: string;
  weight: number; // in kg
  sets: number;
  reps: number;
  tempo: 'normal' | 'slow-eccentric' | 'paused' | 'super-slow';
  restTime: number; // in seconds (180, 120, 90, 60, 45)
  volume: number;
  overloadScore: number;
}

export interface ExerciseDefinition {
  name: string;
  targetMuscle: string;
  category: 'Arms' | 'Chest' | 'Legs' | 'Back' | 'Shoulders' | 'Core';
}
