import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const geminiService = {
  async recognizeTextFromImage(file: File): Promise<string> {
    try {
      const base64Data = await fileToBase64(file);
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              { text: '请提取图片中的文字和数学公式。如果是数学公式，请使用LaTeX格式，并用$或$$包裹。直接输出提取的内容，不要包含任何额外的解释。' },
              {
                inlineData: {
                  mimeType: file.type,
                  data: base64Data.split(',')[1]
                }
              }
            ]
          }
        ]
      });
      
      return response.text || '';
    } catch (error) {
      console.error('OCR Error:', error);
      throw new Error('图片识别失败，请重试');
    }
  },

  async generateSimilarQuestions(originalQuestion: string) {
    try {
      const prompt = `
你是一个专业的学科教师。请根据以下学生做错的题目，分析其核心知识点，并生成3道“举一反三”的相似题目。

原错题：
${originalQuestion}

要求：
1. 准确判断该题的核心知识点。
2. 生成3道相似题目，覆盖该知识点的不同考察角度或变换形式。
3. 难度应与原题相当或略有提升。
4. 为每道生成的题目提供正确答案和详细解析。
5. 在解析中，必须明确指出该题的“易错点”（例如：本题常见错误是...）。

请严格按照以下JSON格式输出，不要包含任何其他内容（不要使用Markdown代码块包裹，直接输出JSON字符串）：
{
  "knowledgePoint": "核心知识点名称",
  "similarQuestions": [
    {
      "question": "题目内容（数学公式请使用LaTeX，用$或$$包裹）",
      "answer": "正确答案",
      "explanation": "详细解析",
      "commonMistake": "易错点说明"
    }
  ]
}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      const text = response.text || '{}';
      return JSON.parse(text);
    } catch (error) {
      console.error('Generation Error:', error);
      throw new Error('生成相似题目失败，请重试');
    }
  }
};

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}
