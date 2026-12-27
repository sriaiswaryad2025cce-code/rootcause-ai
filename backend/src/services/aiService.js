
import Groq from 'groq-sdk';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const groq = env.GROQ_API_KEY
  ? new Groq({ apiKey: env.GROQ_API_KEY })
  : null;

export async function analyzeLogs(entries) {
  if (!groq) {
    throw new AppError('Groq API key is not configured', 503);
  }

  if (!Array.isArray(entries) || entries.length === 0) {
    throw new AppError('No log entries available for analysis', 400);
  }

  // Limit input size to control token usage
  const selectedEntries = entries.slice(0, 100);

  const logText = selectedEntries
    .map((entry) =>
      `[Line ${entry.lineNumber}] [${entry.level}] ${entry.message}`
    )
    .join('\n')
    .slice(0, 12000);

  const prompt = `
Analyze the following application logs.

Identify:
1. Main problem in the logs.
2. Possible root cause.
3. Severity level.
4. Related error patterns.
5. Recommended debugging solutions.

Return ONLY valid JSON in this structure:

{
  "summary": "Short explanation",
  "rootCause": "Possible root cause",
  "severity": "low, medium, high, or critical",
  "relatedErrors": [
    "Related error 1"
  ],
  "recommendations": [
    "Recommended solution 1"
  ],
  "confidence": 0
}

Confidence must be a number between 0 and 100.

If the evidence is insufficient, clearly mention
that the root cause is uncertain.

Do not invent information that is not supported
by the logs.

APPLICATION LOGS:
${logText}
`;

  try {
    const completion = await groq.chat.completions.create({
      model: env.GROQ_MODEL,
      messages: [
        {
          role: 'system',
          content:
            'You are an experienced software debugging and system reliability engineer. Analyze logs carefully and return valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.2,
      response_format: { type: 'json_object' },
    });

    const response = completion.choices[0]?.message?.content;

    if (!response) {
      throw new Error('Empty response from Groq');
    }

    return JSON.parse(response);
  } catch (error) {
    console.error('Groq AI analysis failed:', error.message);

    if (error instanceof SyntaxError) {
      throw new AppError('AI returned an invalid analysis format', 502);
    }

    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError('Unable to analyze logs using AI', 502);
  }
}
