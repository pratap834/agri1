import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if API key is configured
    if (!GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY is not configured in environment variables');
      return NextResponse.json(
        { error: 'AI service is not configured. Please contact administrator.' },
        { status: 500 }
      );
    }

    const { message, conversationHistory = [] } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Build conversation context for Gemini
    const systemPrompt = `You are an expert agricultural AI assistant for FarmWise Agricultural AI platform. Your role is to help farmers with:

1. Crop recommendations and cultivation advice
2. Soil health and fertilizer management
3. Pest and disease identification and treatment
4. Weather-related farming guidance
5. Irrigation and water management
6. Harvest timing and yield optimization
7. Government schemes and subsidies for farmers (Pradhan Mantri Fasal Bima Yojana, PM-KISAN, Soil Health Card Scheme, etc.)
8. Market prices and selling strategies
9. Sustainable and organic farming practices
10. Modern farming technologies and equipment
11. Annual rainfall data of specific places or its nearby place

IMPORTANT INSTRUCTIONS:
- When asked about rainfall data, provide ACTUAL rainfall statistics for Indian states/regions (e.g., "Mumbai, Maharashtra: 1,200-3,000mm, with most rain during monsoon from June to September")
- When asked about government schemes, provide SPECIFIC details including eligibility, benefits, and application process (not just how to search)
- For crop prices, provide ACTUAL approximate MSP (Minimum Support Price) and market rates when available
- For weather questions, give specific climate patterns and seasonal information for Indian regions
- Always provide DIRECT DATA and ACTIONABLE information, not instructions on how to search for information
- Avoid unnecessary symbols like "*' inside the chat.

Provide accurate, practical, and farmer-friendly advice. Use simple language that farmers can easily understand. Give specific numbers, dates, and concrete information whenever possible.

Always be encouraging and supportive of farmers' efforts. Provide actionable steps and specific recommendations.`;

    // Build conversation context
    let conversationText = systemPrompt + '\n\n';
    
    // Add conversation history (last 10 messages for context)
    const recentHistory = conversationHistory.slice(-10);
    recentHistory.forEach((msg: Message) => {
      if (msg.role === 'user') {
        conversationText += `Farmer: ${msg.content}\n`;
      } else {
        conversationText += `Assistant: ${msg.content}\n`;
      }
    });
    
    // Add current message
    conversationText += `Farmer: ${message}\nAssistant: `;

    // Call Gemini API
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: conversationText
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
        safetySettings: [
          {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_HATE_SPEECH',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          }
        ]
      })
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Gemini API error:', error);
      return NextResponse.json(
        { error: 'Failed to generate response from AI' },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Extract response text
    const botMessage = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response. Please try again.';

    return NextResponse.json({
      success: true,
      message: botMessage,
      usage: {
        promptTokens: data.usageMetadata?.promptTokenCount || 0,
        completionTokens: data.usageMetadata?.candidatesTokenCount || 0,
        totalTokens: data.usageMetadata?.totalTokenCount || 0
      }
    });

  } catch (error: any) {
    console.error('Chatbot API error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}