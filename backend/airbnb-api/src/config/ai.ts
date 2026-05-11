import { ChatGroq } from '@langchain/groq';

const groqApiKey = process.env.GROQ_API_KEY || 'missing-groq-api-key';

export const model = new ChatGroq({
  model: 'llama3-8b-8192',
  temperature: 0.7,
  apiKey: groqApiKey
});

export const extractionModel = new ChatGroq({
  model: 'llama3-8b-8192',
  temperature: 0,
  apiKey: groqApiKey
});
