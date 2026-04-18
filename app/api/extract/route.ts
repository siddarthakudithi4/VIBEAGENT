import { SchemaType } from "@google/generative-ai";
import {
  getGeminiClient,
  GEMINI_MODEL,
  parseJsonFromMarkdown,
} from "@/lib/gemini";

export const runtime = "nodejs";

const QUICK_CREATE_PROMPTS: Record<string, string> = {
  pricing: `Create a comprehensive pricing strategy document in markdown for this app. Include sections for: pricing model options (freemium, subscription, one-time, usage-based), recommended pricing tiers with feature breakdowns, competitor pricing analysis suggestions, and pricing psychology tips. Make it specific to the app described in the PRD.`,
  market: `Create a thorough market validation document in markdown for this app. Include sections for: target market size estimation, problem validation framework, key metrics to track, customer discovery questions, early adopter identification, and go-to-market timing signals. Make it specific to the app described in the PRD.`,
  persona: `Create a detailed customer persona document in markdown for this app. Include 2-3 distinct user personas, each with: demographics, goals and motivations, pain points, current solutions they use, how they would use this app, and key messages that would resonate with them. Make it specific to the app described in the PRD.`,
};

const STACK_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    builder: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
    frontend: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
    backend: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
    database: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
    authentication: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
    apis: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
  },
  required: ["builder", "frontend", "backend", "database", "authentication", "apis"],
};

const FEATURES_SCHEMA = {
  type: SchemaType.ARRAY,
  items: {
    type: SchemaType.OBJECT,
    properties: {
      name: { type: SchemaType.STRING },
      description: { type: SchemaType.STRING },
      status: { type: SchemaType.STRING },
    },
    required: ["name", "description", "status"],
  },
};

export async function POST(req: Request) {
  const body = await req.json();
  const { type, prdContent, appName } = body;

  const genAI = getGeminiClient();

  if (type === "stack") {
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: {
        responseMimeType: "application/json",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        responseSchema: STACK_SCHEMA as any,
      },
    });
    const result = await model.generateContent(
      `Extract the tech stack from this PRD. Return JSON with these keys: builder, frontend, backend, database, authentication, apis. Each value should be an array of strings. Use an empty array if a category isn't mentioned.

PRD:
${prdContent}`
    );
    try {
      const stack = parseJsonFromMarkdown(result.response.text()) as Record<string, string[]>;
      return Response.json({ stack });
    } catch {
      return Response.json({ error: "Failed to parse stack" }, { status: 422 });
    }
  }

  if (type === "features") {
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: {
        responseMimeType: "application/json",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        responseSchema: FEATURES_SCHEMA as any,
      },
    });
    const result = await model.generateContent(
      `Extract features from this PRD as a JSON array. Each item should have: name (string), description (1-2 sentences), status (use "planned" for all).

PRD:
${prdContent}`
    );
    try {
      const features = parseJsonFromMarkdown(result.response.text()) as Array<{
        name: string;
        description: string;
        status: string;
      }>;
      return Response.json({ features });
    } catch {
      return Response.json({ error: "Failed to parse features" }, { status: 422 });
    }
  }

  if (type === "feature_ideas") {
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: {
        responseMimeType: "application/json",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        responseSchema: FEATURES_SCHEMA as any,
      },
    });
    const result = await model.generateContent(
      `Generate 5 creative feature ideas for this app called "${appName}". Return a JSON array of exactly 5 items. Each item should have: name (string), description (2-3 sentences explaining the feature and its value), status ("planned").

PRD context:
${prdContent || "No PRD yet - base ideas on the app name."}`
    );
    try {
      const ideas = parseJsonFromMarkdown(result.response.text()) as Array<{
        name: string;
        description: string;
        status: string;
      }>;
      return Response.json({ ideas });
    } catch {
      return Response.json({ error: "Failed to parse ideas" }, { status: 422 });
    }
  }

  if (type === "pricing" || type === "market" || type === "persona") {
    const prompt = QUICK_CREATE_PROMPTS[type];
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent(
      `${prompt}

App name: ${appName}

PRD:
${prdContent || "No PRD yet - base on the app name."}`
    );
    const content = result.response.text();
    const titles: Record<string, string> = {
      pricing: "Pricing Strategy",
      market: "Market Validation",
      persona: "Customer Persona",
    };
    return Response.json({ content, title: titles[type] });
  }

  return Response.json({ error: "Unknown extraction type" }, { status: 400 });
}
