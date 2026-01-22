
export enum BehaviorMode {
  REFLECTIVE = 'REFLECTIVE',
  GUIDED = 'GUIDED',
  STRUCTURED = 'STRUCTURED'
}

// Normalized emotion buckets
export type EmotionBucket = 'stress' | 'confusion' | 'overwhelmed' | 'neutral' | 'positive';
// Raw emotions returned by AI
export type RawEmotion = 'anxious' | 'confused' | 'overwhelmed' | 'neutral' | 'happy' | 'stressed' | 'nervous';

export interface MemoryPayload {
  text: string;
  emotion: RawEmotion;
  topic: string;
  timestamp: string;
}

export interface MemoryPattern {
  id: string;
  pattern_key: string; // Generated from normalized topic + normalized emotion
  label: string; 
  vector: number[]; 
  emotion: EmotionBucket; // Normalized bucket
  topic: string; // Normalized domain
  strength: number; 
  last_seen: string; 
  member_count: number; 
}

export interface MemoryPoint {
  id: string;
  vector: number[];
  payload: MemoryPayload;
  pattern_id: string; 
}

export interface ReasoningTrace {
  selected_pattern_key: string;
  pattern_strength: number;
  last_seen: string;
  behavior_mode: BehaviorMode;
  explanation: string;
}

export interface SystemResponse {
  mode: BehaviorMode;
  suggestions: string[];
  reasoning: ReasoningTrace;
  parsed_features: {
    emotion: RawEmotion;
    topic: string;
    summary: string;
  };
}
