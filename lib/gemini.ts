import { GoogleGenAI } from '@google/genai';
import { sql } from './db';

const DEFAULT_MODEL = 'gemini-3.8-flash';

export async function getGeminiClient(teacherId?: string) {
  let apiKey = process.env.GEMINI_API_KEY || '';

  if (teacherId) {
    const rows = await sql`SELECT gemini_api_key FROM teachers WHERE id = ${teacherId} LIMIT 1`;
    if (rows[0]?.gemini_api_key) {
      apiKey = rows[0].gemini_api_key;
    }
  }

  if (!apiKey) {
    throw new Error('Chưa cấu hình khóa Gemini API. Vui lòng nhập khóa trong trang Cài đặt.');
  }

  return {
    ai: new GoogleGenAI({ apiKey }),
    model: DEFAULT_MODEL,
  };
}

export const EXAM_JSON_SCHEMA_PROMPT = `
Bạn là chuyên gia ra đề thi Toán THPT lớp 12 theo cấu trúc mới của Bộ GD&ĐT Việt Nam.
Hãy trả về DUY NHẤT một chuỗi JSON hợp lệ (không bọc trong markdown \`\`\`json) theo đúng cấu trúc sau:
{
  "part1": [
    {
      "id": "p1_1",
      "question": "Nội dung câu hỏi dùng LaTeX dạng $...$ hoặc $$...$$",
      "options": ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
      "answer": "A",
      "explanation": "Lời giải chi tiết dùng LaTeX"
    }
  ],
  "part2": [
    {
      "id": "p2_1",
      "question": "Nội dung dẫn câu Đúng/Sai dùng LaTeX",
      "statements": ["Mệnh đề a", "Mệnh đề b", "Mệnh đề c", "Mệnh đề d"],
      "answers": [true, false, true, false],
      "explanation": "Giải thích chi tiết từng ý a, b, c, d"
    }
  ],
  "part3": [
    {
      "id": "p3_1",
      "question": "Nội dung câu hỏi trả lời ngắn dùng LaTeX",
      "answer": "12.5",
      "explanation": "Lời giải chi tiết"
    }
  ]
}
Lưu ý: Mọi công thức toán học đều viết chuẩn LaTeX đặt trong dấu $...$ (ví dụ: $\\int_0^1 x^2 dx = \\frac{1}{3}$). Escape đầy đủ dấu gạch chéo ngược trong JSON.
`;
