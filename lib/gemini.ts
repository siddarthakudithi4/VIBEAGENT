import { GoogleGenerativeAI } from "@google/generative-ai";

export const GEMINI_MODEL = "gemini-2.0-flash";

export function getGeminiClient() {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("GOOGLE_GEMINI_API_KEY is not set");
  return new GoogleGenerativeAI(apiKey);
}

export interface AppContext {
  appName: string;
  prd?: string;
  stack?: {
    builder: string[];
    frontend: string[];
    backend: string[];
    database: string[];
    authentication: string[];
    apis: string[];
  };
  features?: Array<{ name: string; description: string; status: string }>;
  knowledge?: Array<{ title: string; content: string }>;
}

export function buildChatSystemPrompt(context: AppContext): string {
  const stackStr = context.stack
    ? Object.entries(context.stack)
        .filter(([, v]) => v.length > 0)
        .map(([k, v]) => `- ${k}: ${v.join(", ")}`)
        .join("\n")
    : "Not defined yet.";

  const featuresStr =
    context.features && context.features.length > 0
      ? context.features
          .map((f) => `- **${f.name}** (${f.status}): ${f.description}`)
          .join("\n")
      : "No features defined yet.";

  const knowledgeStr =
    context.knowledge && context.knowledge.length > 0
      ? context.knowledge
          .map((k) => `### ${k.title}\n${k.content.slice(0, 600)}`)
          .join("\n\n")
      : "No knowledge docs yet.";

  return `You are an expert AI product advisor and software architect for a project called "${context.appName}".

## Product Requirements Document (PRD)
${context.prd || "No PRD written yet."}

## Tech Stack
${stackStr}

## Features
${featuresStr}

## Knowledge Base
${knowledgeStr}

Help the user plan, architect, and build their application. Be concise, practical, and specific to their project context. When suggesting code, use their defined tech stack.`;
}

export function parseJsonFromMarkdown(text: string): unknown {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonStr = fenceMatch ? fenceMatch[1] : text;
  try {
    return JSON.parse(jsonStr.trim());
  } catch {
    const match = jsonStr.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
    if (match) return JSON.parse(match[1]);
    throw new Error("Could not parse JSON from response");
  }
}
