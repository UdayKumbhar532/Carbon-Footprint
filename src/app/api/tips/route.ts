import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { question } = await req.json();

    if (!question) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        answer: '⚠️ Gemini API key not configured. Add GEMINI_API_KEY to your .env.local file to enable AI tips.\n\nFor now, here is a general tip: The most impactful changes you can make are: (1) Reduce meat consumption, (2) Use public transport, and (3) Switch to renewable energy.',
      });
    }

    const prompt = `You are EcoAI, a friendly carbon footprint reduction expert focused on India. 
The user asks: "${question}"

Give a concise, practical, actionable response (2-4 sentences max). 
Include specific numbers where possible (e.g., kg CO2 saved).
Focus on India-specific context (Indian grid emission factor: 0.716 kg CO2/kWh, common Indian commute modes, Indian food habits).
Be encouraging and positive.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 256,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Unable to generate a response.';

    return NextResponse.json({ answer });
  } catch (error) {
    console.error('Tips API error:', error);
    return NextResponse.json(
      { answer: 'Sorry, I could not generate a response right now. Please try again later.' },
      { status: 500 }
    );
  }
}
