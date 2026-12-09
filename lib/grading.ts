export interface Part1Question {
  id: string;
  question: string;
  options: [string, string, string, string];
  answer: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
}

export interface Part2Question {
  id: string;
  question: string;
  statements: [string, string, string, string];
  answers: [boolean, boolean, boolean, boolean];
  explanation?: string;
}

export interface Part3Question {
  id: string;
  question: string;
  answer: string;
  explanation?: string;
}

export interface ExamQuestions {
  part1: Part1Question[];
  part2: Part2Question[];
  part3: Part3Question[];
}

export interface StudentAnswers {
  part1?: Record<string, string>;
  part2?: Record<string, (boolean | null)[]>;
  part3?: Record<string, string>;
}

export function scorePart2Item(correctCount: number): number {
  switch (correctCount) {
    case 1:
      return 0.1;
    case 2:
      return 0.25;
    case 3:
      return 0.5;
    case 4:
      return 1.0;
    default:
      return 0;
  }
}

function normalizeShortAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/,/g, '.');
}

export function gradeExam(questions: ExamQuestions, answers: StudentAnswers) {
  let totalScore = 0;

  const part1Details = (questions.part1 || []).map((q) => {
    const userAns = answers.part1?.[q.id] || '';
    const isCorrect = userAns.toUpperCase() === q.answer.toUpperCase();
    const earned = isCorrect ? 0.25 : 0;
    totalScore += earned;
    return {
      id: q.id,
      question: q.question,
      options: q.options,
      userAnswer: userAns,
      correctAnswer: q.answer,
      isCorrect,
      earned,
      explanation: q.explanation || '',
    };
  });

  const part2Details = (questions.part2 || []).map((q) => {
    const userArr = answers.part2?.[q.id] || [null, null, null, null];
    let correctCount = 0;
    const subResults = q.answers.map((correctBool, idx) => {
      const userBool = userArr[idx];
      const match = userBool === correctBool;
      if (match) correctCount++;
      return {
        label: ['a', 'b', 'c', 'd'][idx],
        text: q.statements[idx],
        userAnswer: userBool,
        correctAnswer: correctBool,
        isCorrect: match,
      };
    });
    const earned = scorePart2Item(correctCount);
    totalScore += earned;
    return {
      id: q.id,
      question: q.question,
      correctCount,
      earned,
      subResults,
      explanation: q.explanation || '',
    };
  });

  const part3Details = (questions.part3 || []).map((q) => {
    const userRaw = answers.part3?.[q.id] || '';
    const userNorm = normalizeShortAnswer(userRaw);
    const validAnswers = q.answer.split('|').map(normalizeShortAnswer);
    const isCorrect = userNorm !== '' && validAnswers.includes(userNorm);
    const earned = isCorrect ? 0.5 : 0;
    totalScore += earned;
    return {
      id: q.id,
      question: q.question,
      userAnswer: userRaw,
      correctAnswer: q.answer.split('|')[0],
      isCorrect,
      earned,
      explanation: q.explanation || '',
    };
  });

  const roundedScore = Math.round(totalScore * 100) / 100;

  return {
    score: roundedScore,
    details: {
      part1: part1Details,
      part2: part2Details,
      part3: part3Details,
    },
  };
}

export function sanitizeExamForStudent(questions: ExamQuestions) {
  return {
    part1: (questions.part1 || []).map(({ id, question, options }) => ({
      id,
      question,
      options,
    })),
    part2: (questions.part2 || []).map(({ id, question, statements }) => ({
      id,
      question,
      statements,
    })),
    part3: (questions.part3 || []).map(({ id, question }) => ({
      id,
      question,
    })),
  };
}
