export interface SimilarQuestion {
  question: string;
  answer: string;
  explanation: string;
  commonMistake: string;
}

export interface ErrorRecord {
  id: string;
  originalQuestion: string;
  knowledgePoint: string;
  similarQuestions: SimilarQuestion[];
  createdAt: number;
}
