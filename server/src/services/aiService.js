import HttpError from '../utils/HttpError.js';

const prompts = {
  describe: (title, notes) =>
    `You are a productivity assistant. Write a clear task description (2-4 sentences) covering the goal and what "done" looks like.\nTask title: ${title}\nExisting notes: ${notes || 'none'}\nReply ONLY as JSON: {"description": "..."}`,
  breakdown: (title, notes) =>
    `Break this task into 4-8 small, ordered, actionable steps. Each step starts with a verb and is under 100 characters.\nTask title: ${title}\nExisting notes: ${notes || 'none'}\nReply ONLY as JSON: {"steps": ["...", "..."]}`,
};

// Mock AI: used automatically when GEMINI_API_KEY is not set. Deterministic template output.
function mock(mode, title) {
  if (mode === 'describe') {
    return {
      description: `Complete "${title}". Define the expected outcome, gather what you need, work through it in focused sessions, and review the result before marking it done.`,
    };
  }
  return {
    steps: [
      `Define what "${title}" should achieve`,
      'List the resources and information needed',
      'Split the work into small milestones',
      'Complete the first milestone and check progress',
      'Finish the remaining milestones',
      'Review the result and mark the task done',
    ],
  };
}

async function callGemini(prompt) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  let res;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.6 },
      }),
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new HttpError(504, 'The AI service timed out. Please try again.');
  }
  if (!res.ok) {
    console.error('Gemini error', res.status, await res.text());
    throw new HttpError(502, res.status === 429 ? 'AI rate limit reached. Try again shortly.' : 'The AI service is currently unavailable.');
  }
  const data = await res.json();
  try {
    return JSON.parse(data.candidates[0].content.parts[0].text);
  } catch {
    throw new HttpError(502, 'The AI returned an unreadable response.');
  }
}

export async function suggest({ mode, title, description }) {
  if (!process.env.GEMINI_API_KEY) return { source: 'mock', ...mock(mode, title) };

  const out = await callGemini(prompts[mode](title, description));
  if (mode === 'describe') {
    if (typeof out.description !== 'string' || !out.description.trim())
      throw new HttpError(502, 'The AI returned an unexpected response.');
    return { source: 'gemini', description: out.description.trim().slice(0, 2000) };
  }
  const steps = (Array.isArray(out.steps) ? out.steps : [])
    .filter((s) => typeof s === 'string' && s.trim())
    .map((s) => s.trim().slice(0, 200))
    .slice(0, 10);
  if (!steps.length) throw new HttpError(502, 'The AI returned an unexpected response.');
  return { source: 'gemini', steps };
}
