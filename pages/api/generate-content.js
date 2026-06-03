import Anthropic from '@anthropic-ai/sdk';
import { generateLimit } from '@/lib/rateLimit';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const CATEGORY_TOPICS = {
  Medical:  'medical and healthcare (symptoms, diagnoses, prescriptions, anatomy, hospital procedures)',
  Legal:    'legal and law (contracts, court proceedings, rights, legislation, legal advice)',
  Business: 'business and finance (meetings, reports, markets, corporate communication, negotiations)',
  General:  'everyday life (weather, food, travel, hobbies, conversations, directions)',
  News:     'current affairs and news (politics, environment, technology, world events, sports)',
};

function buildPrompt(taskType, count, language, category) {
  const topic = CATEGORY_TOPICS[category] || CATEGORY_TOPICS.Medical;
  const lang = language || 'English';

  switch (taskType) {
    case 'voice':
      return `Generate exactly ${count} paragraphs for a voice recording task.
Topic domain: ${topic}.
Language: Write ALL content in ${lang}.
Rules: Each paragraph must contain exactly 5 to 8 sentences. Each paragraph covers a distinct subtopic. Sentences should be clear, natural to read aloud, and varied in structure. No paragraph should repeat another.
Respond with ONLY a valid JSON array of strings where each element is one full paragraph — no explanation, no markdown.
Example: ["First paragraph with five to eight sentences here. Second sentence continues the topic. More detail follows. Another point is made. Final sentence wraps it up.", "Second paragraph about a different subtopic..."]`;

    case 'reading':
      return `Generate exactly ${count} reading paragraphs for a read-aloud task.
Topic domain: ${topic}.
Language: Write ALL content in ${lang}.
Rules: Each paragraph must contain 5 to 10 sentences. Each paragraph should cover a distinct subtopic within the domain. Sentences should flow naturally when read aloud. Vary sentence length for natural rhythm.
Respond with ONLY a valid JSON array of strings where each element is one full paragraph — no explanation, no markdown.
Example: ["Paragraph one with multiple sentences here. It continues with more detail. And more.", "Paragraph two starts here about a different subtopic."]`;

    case 'text': {
      return `Generate exactly ${count} English paragraphs for a translation writing task.
Topic domain: ${topic}.
Rules: Each paragraph must have exactly 5 to 8 sentences. Each paragraph covers a distinct subtopic. Use clear, natural language that is appropriate for translation practice. Vary the complexity and style across paragraphs.
Respond with ONLY a valid JSON array of strings where each element is one full English paragraph — no explanation, no markdown.
Example: ["First paragraph with five to eight sentences on a subtopic. Second sentence here. Third continues. Fourth adds detail. Fifth wraps up.", "Second paragraph on a different angle of the topic..."]`;
    }

    case 'video':
      return `Generate exactly ${count} paragraphs for a lip-sync video recording task.
Topic domain: ${topic}.
Language: Write ALL content in ${lang}.
Rules: Each paragraph must contain exactly 5 to 8 sentences. Each paragraph covers a distinct subtopic within the domain. Sentences must be natural, confident, and easy to lip-sync while looking at a camera. Vary sentence length for natural rhythm. No tongue twisters or overly complex words.
Respond with ONLY a valid JSON array of strings where each element is one full paragraph — no explanation, no markdown.
Example: ["Welcome to today's session. I will be reading aloud for the EchoData platform. Each sentence should be spoken clearly and naturally. Please ensure your face is well lit. Thank you for participating in this recording task.", "Second paragraph about a different subtopic..."]`;

    default:
      return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!generateLimit(req, res)) return;

  const { taskType, count, language = 'English', category = 'Medical' } = req.body;

  const prompt = buildPrompt(taskType, count, language, category);
  if (!prompt) return res.status(400).json({ error: 'Invalid taskType' });

  const defaults = { voice: 20, reading: 4, text: 10, video: 3 };
  const finalCount = count || defaults[taskType] || 5;

  // Re-build prompt with finalCount in case count wasn't passed
  const finalPrompt = buildPrompt(taskType, finalCount, language, category);

  try {
    const message = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 3000,
      messages: [{ role: 'user', content: finalPrompt }],
    });

    let raw = message.content[0].text.trim();
    raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const parsed = JSON.parse(raw);
    res.status(200).json({ content: parsed });
  } catch (err) {
    console.error('generate-content error:', err.message);
    res.status(500).json({ error: err.message || 'Failed to generate content' });
  }
}
