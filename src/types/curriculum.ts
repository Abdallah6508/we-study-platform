export type TrackId = "networks" | "programming" | "telecom";
export type SubjectTrackScope = "common" | TrackId;

export interface CodeSnippet {
  label: string;
  language: string;
  code: string;
  noteAr?: string;
  noteEn?: string;
}

export interface ComparisonTable {
  headers: string[];
  rows: string[][];
}

export interface LessonSection {
  id: string;
  heading: string;
  headingEn?: string;
  pageRef: number;
  explanationAr: string;
  explanationEn?: string;
  englishSummary?: string;
  keyPoints?: string[];
  keyPointsEn?: string[];
  codeOrCommands?: CodeSnippet[];
  table?: ComparisonTable;
  tableEn?: ComparisonTable;
  notebookMarkdownEn?: string;
  notebookMarkdownAr?: string;
}

export interface KeyTerm {
  term: string;
  definitionAr: string;
  definitionEn?: string;
  pageRef: number;
}

export interface LessonData {
  id: string;
  lessonNumber: number;
  titleEn: string;
  titleAr: string;
  startPage: number;
  endPage: number;
  objectivesAr: string[];
  objectivesEn?: string[];
  overviewAr: string;
  overviewEn?: string;
  sections: LessonSection[];
  keyTerms: KeyTerm[];
  videoFile: string;
  notebookLmPrompt: string;
  hasVideo?: boolean;
}

export type QuestionType = "mcq" | "tf" | "complete" | "match" | "short";

export interface MatchPair {
  left: string;
  right: string;
}

export interface QuestionItem {
  id: string;
  unit: number;
  lessonId: string;
  tpkCode?: string;
  type: QuestionType;
  promptEn: string;
  promptArHint?: string;
  options?: string[];
  matchPairs?: MatchPair[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanationAr: string;
  explanationEn?: string;
  pageRef?: number;
  sourceFlag?: string;
}

export interface UnitData {
  id: string;
  unitNumber: number;
  term: 1 | 2;
  titleEn: string;
  titleAr: string;
  descriptionAr: string;
  guidePdfUrl: string;
  qbPdfUrl?: string | null;
  totalPages: number;
  lessons: LessonData[];
  questions: QuestionItem[];
}

export interface SubjectMeta {
  id: string;
  nameAr: string;
  nameEn: string;
  gradeAr: string;
  schoolAr: string;
  descriptionAr: string;
  accentColor: string;
  icon: string;
  track: SubjectTrackScope;
  language?: "bilingual_en" | "ar";
  order?: number;
}

export interface SubjectSummary extends SubjectMeta {
  unitCount: number;
  lessonCount: number;
  questionCount: number;
  videoCount: number;
}

export interface SearchCorpusPage {
  subjectId: string;
  unit: number;
  unitTitle: string;
  lesson: number | null;
  lessonTitle: string | null;
  sourceType: "guide" | "question_bank";
  page: number;
  text: string;
}
