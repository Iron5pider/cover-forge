import OpenAI from "openai";

export const nebius = new OpenAI({
  apiKey: process.env.NEBIUS_API_KEY,
  baseURL: process.env.NEBIUS_BASE_URL,
});

export const MODEL = process.env.NEBIUS_MODEL || "deepseek-ai/DeepSeek-V3-0324";
