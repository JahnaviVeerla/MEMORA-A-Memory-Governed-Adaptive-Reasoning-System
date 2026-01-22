
import { 
  MemoryPoint, 
  MemoryPattern,
  BehaviorMode, 
  SystemResponse, 
  ReasoningTrace, 
  RawEmotion,
  EmotionBucket
} from '../types';
import { v4 as uuidv4 } from 'uuid';

// Logic Constants
const DECAY_RATE = 0.05; 
const STRENGTH_GUIDED_THRESHOLD = 2.0; 
const STRENGTH_STRUCTURED_THRESHOLD = 3.0;

/**
 * Normalization Layer: Maps fine-grained emotions into coarse emotional buckets
 */
function normalizeEmotion(raw: string): EmotionBucket {
  const e = raw.toLowerCase();
  if (['anxious', 'stressed', 'nervous', 'worried', 'fearful', 'stress'].includes(e)) return 'stress';
  if (['confused', 'puzzled', 'uncertain', 'lost', 'confusion'].includes(e)) return 'confusion';
  if (['overwhelmed', 'burnt out', 'exhausted', 'overload'].includes(e)) return 'overwhelmed';
  if (['happy', 'joyful', 'content', 'excited', 'positive'].includes(e)) return 'positive';
  return 'neutral';
}

/**
 * Normalization Layer: Maps related topics into broader domains
 */
function normalizeTopic(raw: string): string {
  const t = raw.toLowerCase();
  if (['work', 'productivity', 'task', 'job', 'assignment', 'deadline', 'meeting'].includes(t)) return 'productivity';
  if (['exam', 'study', 'test', 'quiz', 'academics', 'learning', 'homework'].includes(t)) return 'education';
  if (['relationship', 'friend', 'family', 'social', 'partner', 'colleague'].includes(t)) return 'social';
  if (['health', 'sleep', 'exercise', 'diet', 'wellness', 'mental'].includes(t)) return 'wellbeing';
  return t; // Default to raw if no domain bucket matches
}

class MockQdrant {
  private patterns: MemoryPattern[] = [];
  private memories: MemoryPoint[] = [];

  constructor() {
    const savedPatterns = localStorage.getItem('memora_patterns_v4');
    const savedMemories = localStorage.getItem('memora_memories_v4');
    if (savedPatterns) this.patterns = JSON.parse(savedPatterns);
    if (savedMemories) this.memories = JSON.parse(savedMemories);
  }

  private save() {
    localStorage.setItem('memora_patterns_v4', JSON.stringify(this.patterns));
    localStorage.setItem('memora_memories_v4', JSON.stringify(this.memories));
  }

  async findPatternByKey(key: string): Promise<MemoryPattern | null> {
    return this.patterns.find(p => p.pattern_key === key) || null;
  }

  async upsertPattern(pattern: MemoryPattern) {
    const index = this.patterns.findIndex(p => p.id === pattern.id);
    if (index >= 0) {
      this.patterns[index] = pattern;
    } else {
      this.patterns.push(pattern);
    }
    this.save();
  }

  async storeMemory(memory: MemoryPoint) {
    this.memories.push(memory);
    this.save();
  }

  getPatterns() { return this.patterns; }
}

const qdrant = new MockQdrant();

export function calculateDecay(pattern: MemoryPattern): number {
  const last = new Date(pattern.last_seen);
  const now = new Date();
  const daysPassed = Math.floor((now.getTime() - last.getTime()) / (1000 * 3600 * 24));
  
  if (daysPassed <= 0) return pattern.strength;
  
  const effective = pattern.strength * Math.exp(-DECAY_RATE * daysPassed);
  return Math.max(1.0, parseFloat(effective.toFixed(2)));
}

export function getBehaviorPolicy(emotion: EmotionBucket, mode: BehaviorMode, strength: number): string[] {
  // Logic: No advice for new patterns (strength < 2)
  if (strength < STRENGTH_GUIDED_THRESHOLD) {
    return []; 
  }

  const policies: Record<EmotionBucket, Partial<Record<BehaviorMode, string[]>>> = {
    stress: {
      [BehaviorMode.GUIDED]: [
        "Break current tasks into 15-minute segments.",
        "Consider a 5-minute grounding or breathing exercise."
      ],
      [BehaviorMode.STRUCTURED]: [
        "Initiating Stress Recovery Plan: Work 25m, Rest 5m.",
        "Resource Freeze: Do not check notifications for 1 hour."
      ]
    },
    confusion: {
      [BehaviorMode.GUIDED]: [
        "Review the last successful step you took.",
        "Sketch a simple diagram of the problem logic."
      ],
      [BehaviorMode.STRUCTURED]: [
        "Full Step-by-Step Logic Audit: Document each assumption.",
        "Consult exactly one authoritative source for clarification."
      ]
    },
    overwhelmed: {
      [BehaviorMode.GUIDED]: [
        "Identify and pick exactly two priority tasks.",
        "Delegate or defer all non-critical communication."
      ],
      [BehaviorMode.STRUCTURED]: [
        "System Task Freeze: No new additions for the next 24 hours.",
        "Strict Single-Tasking: Close all unnecessary tabs and focus."
      ]
    },
    positive: {
      [BehaviorMode.GUIDED]: ["Carry this momentum into your next major challenge."],
      [BehaviorMode.STRUCTURED]: ["Log your success criteria to replicate this state later."]
    },
    neutral: {
      [BehaviorMode.GUIDED]: ["Use this calm period to organize upcoming goals."],
      [BehaviorMode.STRUCTURED]: ["Review long-term patterns to maintain balance."]
    }
  };

  return policies[emotion]?.[mode] || [];
}

export async function processExperience(
  text: string, 
  emotion: RawEmotion, 
  topic: string, 
  vector: number[],
  summary: string
): Promise<SystemResponse> {
  // 1. Normalization Layer
  const normEmotion = normalizeEmotion(emotion);
  const normTopic = normalizeTopic(topic);
  const patternKey = `${normTopic}:${normEmotion}`;
  
  // 2. Consolidation Check: Find by Normalized Pattern Key
  const existingPattern = await qdrant.findPatternByKey(patternKey);

  let activePattern: MemoryPattern;
  let traceExplanation = "";

  if (existingPattern) {
    const effectiveStrength = calculateDecay(existingPattern);
    const newStrength = effectiveStrength + 1.0;
    
    // Centroid update (moving average of semantic vector)
    const newVector = existingPattern.vector.map((v, i) => (v * 0.8) + (vector[i] * 0.2));

    activePattern = {
      ...existingPattern,
      vector: newVector,
      strength: newStrength,
      last_seen: new Date().toISOString(),
      member_count: existingPattern.member_count + 1
    };
    
    await qdrant.upsertPattern(activePattern);
    traceExplanation = `Normalized experience consolidated into existing pattern domain "${normTopic}" with emotional bucket "${normEmotion}".`;
  } else {
    activePattern = {
      id: uuidv4(),
      pattern_key: patternKey,
      label: `${normTopic.charAt(0).toUpperCase() + normTopic.slice(1)} ${normEmotion.charAt(0).toUpperCase() + normEmotion.slice(1)}`,
      vector,
      emotion: normEmotion,
      topic: normTopic,
      strength: 1.0,
      last_seen: new Date().toISOString(),
      member_count: 1
    };
    
    await qdrant.upsertPattern(activePattern);
    traceExplanation = `No existing normalized pattern found for key "${patternKey}". Initialized new domain abstraction.`;
  }

  // 3. Log Raw Memory Trace
  await qdrant.storeMemory({
    id: uuidv4(),
    vector,
    pattern_id: activePattern.id,
    payload: { text, emotion, topic, timestamp: new Date().toISOString() }
  });

  // 4. Controller Logic: Use Pattern Strength
  let finalMode = BehaviorMode.REFLECTIVE;
  const strength = activePattern.strength;

  if (strength >= STRENGTH_STRUCTURED_THRESHOLD) {
    finalMode = BehaviorMode.STRUCTURED;
  } else if (strength >= STRENGTH_GUIDED_THRESHOLD) {
    finalMode = BehaviorMode.GUIDED;
  }

  const reasoning: ReasoningTrace = {
    selected_pattern_key: activePattern.pattern_key,
    pattern_strength: strength,
    last_seen: activePattern.last_seen,
    behavior_mode: finalMode,
    explanation: `${traceExplanation} Current domain stability is ${strength.toFixed(1)}.`
  };

  return {
    mode: finalMode,
    suggestions: getBehaviorPolicy(normEmotion, finalMode, strength),
    reasoning,
    parsed_features: { emotion, topic, summary }
  };
}

export function getAllPatterns() {
  return qdrant.getPatterns();
}
