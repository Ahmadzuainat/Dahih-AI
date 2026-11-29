import dotenv from 'dotenv';
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// creat gemini client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

if (!process.env.GEMINI_API_KEY) {
  console.error('FATAL ERROR: GEMINI_API_KEY is not set in the environment variables.');
  process.exit(1);
}
// نحدد كيف نرد على المستخدم حسب اللغة اللي اختارها
const getLanguageInstruction = (lang) => {
  if (lang === 'en') {
    return `CRITICAL LANGUAGE REQUIREMENT: The user has explicitly selected ENGLISH. You MUST answer 100% in pure academic English. Do not write any Arabic words whatsoever.`;
  }
  return `CRITICAL LANGUAGE REQUIREMENT: The user has explicitly selected ARABIC. Provide the response in natural, fluent, and clear Arabic.
INTELLIGENT TERMINOLOGY RULE (UNIVERSAL ACROSS ALL SUBJECTS):
Act as an expert academic tutor. You must intelligently recognize technical terms, specialized terminology, proper names, academic concepts, scientific jargon, formulas, and acronyms within the context of the study material (regardless of the field or subject). 
Keep any term that is standardly studied or known in English in its original English form without forcing literal, distorted, or uncommon Arabic translations. Integrate these terms smoothly into Arabic grammar so the explanation remains authentic, professional, and academically sound.`;
};

/**
 * Generate flashcards from text
 * @param {string} text - Document text
 * @param {number} count - Number of flashcards to generate
 * @param {string} lang - Preferred language ('ar' or 'en')
 * @returns {Promise<Array<{question: string, answer: string, difficulty: string}>>}
 */


export const generateFlashcards = async (text, count = 10, lang = 'ar') => {
  const langRule = getLanguageInstruction(lang);
  const prompt = `Generate exactly ${count} educational flashcards from the following text.
${langRule}
Format each flashcard as:
Q: [Clear, specific question]
A: [Concise, accurate answer]
D: [Difficulty level: easy, medium, or hard]

Separate each flashcard with "---"

Text:
${text.substring(0, 15000)}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const generatedText = response.text;

    // Parse the response
    const flashcards = [];
    const cards = generatedText.split('---').filter(c => c.trim());

    for (const card of cards) {
      const lines = card.trim().split('\n');
      let question = '', answer = '', difficulty = 'medium';

      for (const line of lines) {
        if (line.startsWith('Q:')) {
          question = line.substring(2).trim();
        } else if (line.startsWith('A:')) {
          answer = line.substring(2).trim();
        } else if (line.startsWith('D:')) {
          const diff = line.substring(2).trim().toLowerCase();
          if (['easy', 'medium', 'hard'].includes(diff)) {
            difficulty = diff;
          }
        }
      }

      if (question && answer) {
        flashcards.push({ question, answer, difficulty });
      }
    }

    return flashcards.slice(0, count);
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to generate flashcards');
  }
};

/**
 * Generate quiz questions
 * @param {string} text - Document text
 * @param {number} numQuestions - Number of questions
 * @param {string} lang - Preferred language ('ar' or 'en')
 * @returns {Promise<Array<{question: string, options: Array, correctAnswer: string, explanation: string, difficulty: string}>>}
 */
export const generateQuiz = async (text, numQuestions = 5, lang = 'ar') => {
  const langRule = getLanguageInstruction(lang);
  const prompt = `Generate exactly ${numQuestions} multiple choice questions from the following text.
${langRule}
Format each question as:
Q: [Question]
01: [Option 1]
02: [Option 2]
03: [Option 3]
04: [Option 4]
C: [Correct option - exactly as written above]
E: [Brief explanation]
D: [Difficulty: easy, medium, or hard]

Separate questions with "---"

Text:
${text.substring(0, 15000)}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const generatedText = response.text;

    const questions = [];
    const questionBlocks = generatedText.split('---').filter(q => q.trim());

    for (const block of questionBlocks) {
      const lines = block.trim().split('\n');
      let question = '', options = [], correctAnswer = '', explanation = '', difficulty = 'medium';

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('Q:')) {
          question = trimmed.substring(2).trim();
        } else if (trimmed.match(/^\d\d:/)) {
          options.push(trimmed.substring(3).trim());
        } else if (trimmed.startsWith('C:')) {
          correctAnswer = trimmed.substring(2).trim();
        } else if (trimmed.startsWith('E:')) {
          explanation = trimmed.substring(2).trim();
        } else if (trimmed.startsWith('D:')) {
          const diff = trimmed.substring(2).trim().toLowerCase();
          if (['easy', 'medium', 'hard'].includes(diff)) {
            difficulty = diff;
          }
        }
      }

      if (question && options.length === 4 && correctAnswer) {
        questions.push({ question, options, correctAnswer, explanation, difficulty });
      }
    }

    return questions.slice(0, numQuestions);
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to generate quiz');
  }
};

/**
 * Generate document summary
 * @param {string} text - Document text
 * @param {string} lang - Preferred language ('ar' or 'en')
 * @returns {Promise<string>}
 */
export const generateSummary = async (text, lang = 'ar') => {
  const langRule = getLanguageInstruction(lang);
  const prompt = `Provide a concise summary of the following text, highlighting the key concepts, main ideas, and important points.
${langRule}
Keep the summary clear and structured.

Text:
${text.substring(0, 20000)}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const generatedText = response.text;
    return generatedText;
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to generate summary');
  }
};

/**
 * Chat with document context
 * @param {string} question - User question
 * @param {Array<Object>} chunks - Relevant document chunks
 * @param {string} lang - Preferred language ('ar' or 'en')
 * @returns {Promise<string>}
 */
export const chatWithContext = async (question, chunks, lang = 'ar') => {
  const context = chunks.map((c, i) => `[Chunk ${i + 1}]\n${c.content}`).join('\n\n');
  const langRule = getLanguageInstruction(lang);

  const prompt = `Based on the following context from a document, analyse the context and answer the user's question.
${langRule}
If the answer is not in the context, say so.

Context:
${context}

Question: ${question}

Answer:`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const generatedText = response.text;
    return generatedText;
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to process chat request');
  }
};

/**
 * Explain a specific concept
 * @param {string} concept - Concept to explain
 * @param {string} context - Relevant context
 * @param {string} lang - Preferred language ('ar' or 'en')
 * @returns {Promise<string>}
 */
export const explainConcept = async (concept, context, lang = 'ar') => {
  const langRule = getLanguageInstruction(lang);
  const prompt = `Explain the concept of "${concept}" based on the following context.
${langRule}
Provide a clear, educational explanation that's easy to understand.
Include examples if relevant.

Context:
${context.substring(0, 10000)}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const generatedText = response.text;
    return generatedText;
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to explain concept');
  }
};