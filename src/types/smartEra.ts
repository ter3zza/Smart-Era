export type TrackId = 'fizmat' | 'himbio';
export type SubjectId = 'algebra' | 'geometry' | 'physics' | 'chemistry' | 'biology';
export type EloCategory = 'general' | 'math' | 'physics';
export type MatchMode = 'blitz' | 'full';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  themeMode: ThemeMode;
  glassEnabled: boolean;
  customAccent: string;
  soundEnabled: boolean;
}

export interface QuestProgressItem {
  progress: number;
  claimed: boolean;
}

export interface QuestState {
  dailyDateKey: string;
  daily: Record<string, QuestProgressItem>;
  weekly: Record<string, QuestProgressItem>;
  consecutiveCorrectPractice: number;
}

export interface SavedPracticeItem {
  id: string;
  topicId: string;
  topicTitle: string;
  grade: '8' | '9' | '10' | '11';
  prompt: string;
  acceptedAnswers: string[];
  formatHint: string;
  solutionSteps: string[];
  xpReward: number;
  isOlympiad?: boolean;
  wrongCount?: number;
  savedAtMs: number;
}

export interface UserPrivate {
  uid: string;
  staticId?: number;
  email: string;
  coins: number;
  xp: number;
  level: number;
  usernameSlotLimit: number; // 1..100
  ownedUsernames: string[];
  purchasedItemIds: string[];
  solvedTopicIds: string[];
  solvedPracticeIds: string[];
  mistakeBank?: SavedPracticeItem[];
  favoriteBank?: SavedPracticeItem[];
  streakDays?: string[];
  currentStreak?: number;
  longestStreak?: number;
  claimedSeasonIds?: string[];
  questState: QuestState;
  settings: AppSettings;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicProfile {
  uid: string;
  staticId?: number;
  isPublic: boolean;
  activeUsername: string;
  ownedUsernames: string[];
  displayName: string;
  trackId: TrackId;
  eloGeneral: number;
  eloMath: number;
  eloPhysics: number;
  peakElo: number;
  peakCategory: EloCategory;
  winStreak: number;
  maxWinStreak: number;
  wins: number;
  losses: number;
  topicsCompleted: number;
  xp: number;
  level: number;
  avatarId: string;
  customAvatarUrl?: string;
  nameStyleId?: string;
  frameId: string;
  bannerId: string;
  titleId: string;
  badgeId: string;
  isDemoBot?: boolean;
  updatedAt?: unknown;
}

export interface EloBreakdown {
  baseDelta: number;
  accuracyBonus: number;
  speedBonus: number;
  mercyAdjustment: number;
  mercyApplied: boolean;
  summary: string;
}

export interface MatchRecord {
  id: string;
  ownerUid: string;
  isPublic: boolean;
  mode: MatchMode;
  category: EloCategory;
  opponentName: string;
  opponentUsername: string;
  opponentElo: number;
  playerScore: number;
  opponentScore: number;
  accuracy: number;
  avgTimeSec: number;
  won: boolean;
  eloBefore: number;
  eloAfter: number;
  eloDelta: number;
  coinsEarned: number;
  xpEarned: number;
  breakdown: EloBreakdown;
  createdAtMs: number;
}

export type DiagramType =
  | 'parabola_roots'
  | 'trig_circle'
  | 'right_triangle_altitude'
  | 'circle_inscribed_angle'
  | 'trapezoid_circle'
  | 'tangent_secant'
  | 'circle_incircle_right'
  | 'pyramid_section'
  | 'tetrahedron_cube'
  | 'kinematics_graph'
  | 'inclined_plane'
  | 'horizontal_friction'
  | 'dc_circuit'
  | 'dc_circuit_mixed'
  | 'dc_circuit_parallel'
  | 'capacitor_circuit'
  | 'wheatstone_bridge'
  | 'resistor_triangle'
  | 'resistor_square'
  | 'resistor_cube'
  | 'pulley_system'
  | 'convex_lens'
  | 'diffraction_grating'
  | 'projectile_motion'
  | 'heat_calorimetry'
  | 'circular_motion';

export interface WorkedExample {
  title: string;
  problemLatex: string;
  steps: {
    explanation: string;
    formulaLatex?: string;
  }[];
  commonMistake: string;
  answerLatex: string;
  isOlympiad?: boolean;
}

export interface PracticeQuestion {
  id: string;
  prompt: string;
  diagram?: DiagramType;
  diagramParams?: Record<string, string | number>;
  acceptedAnswers: string[];
  formatHint: string;
  solutionSteps: string[];
  xpReward: number;
  isOlympiad?: boolean;
}

export interface TheoryBlock {
  heading: string;
  text: string;
  formulasLatex: string[];
  nuances?: string[];
  miniExample?: string;
}

export interface LearningTopic {
  id: string;
  trackId: TrackId;
  subject: SubjectId;
  grade: '8' | '9' | '10' | '11';
  title: string;
  subtitle: string;
  diagram?: DiagramType;
  diagramParams?: Record<string, string | number>;
  isOlympiad?: boolean;
  theoryBlocks: TheoryBlock[];
  examples: WorkedExample[];
  practice: PracticeQuestion[];
}

export interface BlitzQuestion {
  id: string;
  category: 'math' | 'physics';
  subjectLabel: string;
  grade: string;
  difficulty: 1 | 2 | 3;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  isOlympiad?: boolean;
}

export interface FullProblem {
  id: string;
  category: 'math' | 'physics';
  subjectLabel: string;
  grade: string;
  difficulty: 1 | 2 | 3;
  timeLimitSec: number; // 300..900 (5..15 min)
  title: string;
  prompt: string;
  diagram?: DiagramType;
  diagramParams?: Record<string, string | number>;
  acceptedAnswers: string[];
  formatHint: string;
  solutionSummary: string;
  isOlympiad?: boolean;
}

export type ShopCategory = 'nameStyle' | 'frame' | 'banner' | 'title' | 'badge';
export type ShopRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface ShopItem {
  id: string;
  category: ShopCategory;
  name: string;
  description: string;
  price: number;
  rarity: ShopRarity;
  previewValue: string;
  gradientCss?: string;
  accentHex?: string;
  fontClass?: string;
  animated?: boolean;
  seasonExclusive?: boolean;
}

export interface SeasonWinnerEntry {
  uid: string;
  rank: number;
  displayName: string;
  activeUsername: string;
  peakElo: number;
  wins: number;
}

export interface SeasonResult {
  seasonId: string;
  seasonNumber: number;
  isPublic: boolean;
  startMs: number;
  endMs: number;
  winners: SeasonWinnerEntry[];
  sealedByUid: string;
  createdAtMs?: number;
}

export interface QuestDefinition {
  id: string;
  type: 'daily' | 'weekly';
  title: string;
  description: string;
  target: number;
  xpReward: number;
  coinReward: number;
  metric:
    | 'practice_solved'
    | 'physics_topics'
    | 'algebra_topics'
    | 'blitz_played'
    | 'practice_streak'
    | 'full_wins'
    | 'reach_elo_1200';
}

export interface DuelQuestionItem {
  id: string;
  kind: 'blitz' | 'full';
  subjectLabel: string;
  title?: string;
  prompt: string;
  options?: string[];
  correctIndex?: number;
  acceptedAnswers?: string[];
  formatHint?: string;
  explanation: string;
  isOlympiad?: boolean;
}

export interface DuelRoom {
  roomCode: string;
  hostUid: string;
  hostName: string;
  hostUsername: string;
  hostElo: number;
  hostAvatarUrl: string;
  hostFrameId: string;
  guestUid: string;
  guestName: string;
  guestUsername: string;
  guestElo: number;
  guestAvatarUrl: string;
  guestFrameId: string;
  mode: MatchMode;
  category: EloCategory;
  status: 'waiting' | 'active' | 'finished' | 'cancelled';
  questions: DuelQuestionItem[];
  hostProgress: number;
  guestProgress: number;
  hostScore: number;
  guestScore: number;
  hostAccuracy: number;
  guestAccuracy: number;
  hostAvgTimeSec: number;
  guestAvgTimeSec: number;
  hostFinished: boolean;
  guestFinished: boolean;
  createdAtMs?: number;
}

export type NavSection =
  | 'profile'
  | 'learning'
  | 'arena'
  | 'leaderboard'
  | 'shop'
  | 'search'
  | 'settings';
