import FirecrawlApp from "@mendable/firecrawl-js";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { url } = await req.json();

  if (!url || typeof url !== "string") {
    return Response.json({ error: "Invalid URL" }, { status: 400 });
  }

  const firecrawl = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY! });

  try {
    const result = await firecrawl.v1.scrapeUrl(url, { formats: ["markdown"] });
    if (!result.success) {
      return Response.json(
        { error: "Failed to scrape URL" },
        { status: 422 }
      );
    }
    return Response.json({
      content: (result as { markdown?: string }).markdown || "",
      title:
        ((result as { metadata?: { title?: string } }).metadata?.title) ||
        new URL(url).hostname,
    });
  } catch (err) {
    console.error("Firecrawl error:", err);
    return Response.json(
      { error: "Scraping failed. Check the URL and try again." },
      { status: 500 }
    );
  }
}
