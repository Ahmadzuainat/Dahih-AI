import Document from '../models/documentModel.js';
import Flashcard from '../models/flashcardsModel.js';
import Quiz from '../models/quizModel.js';
import ChatHistory from '../models/chatHistoryModel.js';
import * as geminiService from '../utils/geminiService.js'; // Import the Gemini service functions like generateFlashcards, generateQuiz, generateSummary, chatWithContext, explainConcept
import { findRelevantChunks } from '../utils/textChunker.js';


export const generateFlashcards = async (req, res, next) => {
  try {
    const { documentId, count = 10, lang = 'ar' } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId',
        statusCode: 400
      });
    }
      // ابحث عن وثيقة واحدة تحقق الشروط اللي داخل
    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'ready'
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found or not ready',
        statusCode: 404
      });
    }

    // Generate flashcards using Gemini
    const cards = await geminiService.generateFlashcards(
      document.extractedText,
      parseInt(count),
      lang
    );

    // Save to database
    const flashcardSet = await Flashcard.create({
      userId: req.user._id,
      documentId: document._id,
      cards: cards.map(card => ({
        question: card.question,
        answer: card.answer,
        difficulty: card.difficulty,
        reviewCount: 0,
        isStarred: false
      }))
    });

    res.status(201).json({
      success: true,
      count: flashcardSet.cards.length,
      data: flashcardSet
    });

  } catch (error) {
    next(error);
  }
};


export const generateQuiz = async (req, res, next) => {
  try {
    const { documentId, numQuestions = 5, title, lang = 'ar' } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId',
        statusCode: 400
      });
    }
   
    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'ready'
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found or not ready',
        statusCode: 404
      });
    }

    // Generate quiz using Gemini
    const questions = await geminiService.generateQuiz(
      document.extractedText,
      parseInt(numQuestions),
      lang
    );

    // Save to database
    const quiz = await Quiz.create({
      userId: req.user._id,
      documentId: document._id,
      title: title || `${document.title} - Quiz`,
      questions: questions,
      totalQuestions: questions.length,
      userAnswers: [],
      score: 0
    });

    res.status(201).json({
      success: true,
      data: quiz,
      message: 'Quiz generated successfully'
    });
  } catch (error) {
    next(error);
  }
};


export const generateSummary = async (req, res, next) => {
  try {
    const { documentId, lang = 'ar' } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId',
        statusCode: 400
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'ready'
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found or not ready',
        statusCode: 404
      });
    }

    // Generate summary using Gemini
    const summary = await geminiService.generateSummary(document.extractedText, lang);

    res.status(200).json({
      success: true,
      data: {
        documentId: document._id,
        title: document.title,
        summary
      },
      message: 'Summary generated successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const chat = async (req, res, next) => {
  try {
    // question = the question of user like what is the main idea of this document
    const { documentId, question, lang = 'ar' } = req.body;

    if (!documentId || !question) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId and question',
        statusCode: 400
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'ready'
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found or not ready',
        statusCode: 404
      });
    }

    // Find relevant chunks (fallback to first chunks if no keyword match found, e.g. cross-language query)
    //findRelevantChunks = نحدد أي أجزاء من الـPDF إلها علاقة بالسؤال.
    let relevantChunks = findRelevantChunks(document.chunks, question, 4);
    if (!relevantChunks || relevantChunks.length === 0) {
      relevantChunks = (document.chunks || []).slice(0, 4);
    }
    const chunkIndices = relevantChunks.map(c => c.chunkIndex);

    // Get or create chat history
    let chatHistory = await ChatHistory.findOne({
      userId: req.user._id,
      documentId: document._id
    });

    if (!chatHistory) {
      chatHistory = await ChatHistory.create({
        userId: req.user._id,
        documentId: document._id,
        messages: []
      });
    }

    // Generate response using Gemini
    const answer = await geminiService.chatWithContext(question, relevantChunks, lang);

    // Save conversation
    chatHistory.messages.push(
      {
        role: 'user',
        content: question,
        timestamp: new Date(),
        relevantChunks: []
      },
      {
        role: 'assistant',
        content: answer,
        timestamp: new Date(),
        relevantChunks: chunkIndices
      }
    );

    await chatHistory.save();

    res.status(200).json({
      success: true,
      data: {
        question,
        answer,
        relevantChunks: chunkIndices,
        chatHistoryId: chatHistory._id
      },
      message: 'Response generated successfully'
    });
  } catch (error) {
    next(error);
  }
};


export const explainConcept = async (req, res, next) => {
  try {
    const { documentId, concept, lang = 'ar' } = req.body;

    if (!documentId || !concept) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId and concept',
        statusCode: 400
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'ready'
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found or not ready',
        statusCode: 404
      });
    }

    // Find relevant chunks for the concept (fallback to first chunks if no keyword match)
    let relevantChunks = findRelevantChunks(document.chunks, concept, 4);
    if (!relevantChunks || relevantChunks.length === 0) {
      relevantChunks = (document.chunks || []).slice(0, 4);
    }
    const context = relevantChunks.map(c => c.content).join('\n\n');

    // Generate explanation using Gemini
    const explanation = await geminiService.explainConcept(concept, context, lang);

    res.status(200).json({
      success: true,
      data: {
        concept,
        explanation,
        relevantChunks: relevantChunks.map(c => c.chunkIndex)
      },
      message: 'Explanation generated successfully'
    });
  } catch (error) {
    next(error);
  }
};


export const getChatHistory = async (req, res, next) => {
  try {
    const { documentId } = req.params;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId',
        statusCode: 400
      });
    }

    const chatHistory = await ChatHistory.findOne({
      userId: req.user._id,
      documentId: documentId
    }).select('messages'); // Only retrieve the messages array

    if (!chatHistory) {
      return res.status(200).json({
        success: true,
        data: [], // Return an empty array if no chat history found
        message: 'No chat history found for this document'
      });
    }

    res.status(200).json({
      success: true,
      data: chatHistory.messages,
      message: 'Chat history retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};