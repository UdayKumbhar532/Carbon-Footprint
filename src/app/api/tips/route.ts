import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const question = typeof body?.question === 'string' ? body.question.trim() : '';

    // Input validation: question must be a non-empty string up to 500 chars
    if (!question) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }
    if (question.length > 500) {
      return NextResponse.json({ error: 'Question must be under 500 characters' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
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

    // Use AbortSignal to enforce a 10s network timeout on the upstream API call
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10_000);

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
        signal: controller.signal,
      }
    );
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Unable to generate a response.';

    // Prevent browser/CDN from caching API responses
    return NextResponse.json({ answer }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    const isTimeout = error instanceof Error && error.name === 'AbortError';
    console.error('Tips API error:', error);
    return NextResponse.json(
      { answer: isTimeout
          ? 'The AI took too long to respond. Please try again.'
          : 'Sorry, I could not generate a response right now. Please try again later.' },
      { status: 500 }
    );
  }
}
