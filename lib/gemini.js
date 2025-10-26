import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function analyzeSearchQuery(query, brands) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

  const prompt = `You are an UNBIASED search engine results analyzer.

TASK: Simulate realistic, organic search results for this query: "${query}"

IMPORTANT INSTRUCTIONS:
1. Generate search results based ONLY on realistic market conditions and actual brand prominence in South Africa
2. DO NOT give preferential treatment to any brand
3. DO NOT invent or create fictional companies
4. Base rankings on realistic factors: brand size, market presence, SEO strength, and reputation
5. The brands listed below are ONLY for tracking/detection purposes - they should NOT influence the ranking
6. For EVERY result, extract the company/brand name that PROVIDES the actual service
7. Set "isTracked" to true ONLY if the brand name matches one of the tracked brands below (case-insensitive)

CRITICAL - Brand Identification Rules:
- ONLY include companies that DIRECTLY provide tax consulting services
- DO NOT include platforms, aggregators, job boards, directories, or listing sites as brands
- Examples of what NOT to count as brands:
  * Job boards: Indeed, LinkedIn Jobs, CareerJunction, etc.
  * Directories: Yellow Pages, Yelp, Google Business, etc.
  * Listing sites: HelloPeter, Snupit, etc.
  * Comparison sites: Compare quotes platforms, etc.
  * Government databases: CIPC, SARS, etc.
- If a result is from one of these platforms, set brand to null
- Only extract the brand if it's an actual tax consulting firm/company

BRANDS TO DETECT (not to favor): ${brands.join(", ")}

Simulate the top 50 organic search results as they would REALISTICALLY appear on Google for South African users.
Consider actual major players in the South African tax consulting market (Big Four firms, established local firms, etc).

For each result:
- Determine if the result is from an ACTUAL tax consulting service provider or just a platform/directory
- If it's a platform/directory/job board: set "brand" to null
- If it's an actual service provider: extract the company/brand name
- Check if the brand matches any of the tracked brands (case-insensitive comparison)
- Set "isTracked" accordingly

Return your response in this exact JSON format (no markdown, just pure JSON):
{
  "searchResults": [
    {
      "position": 1,
      "title": "Result Title",
      "snippet": "Brief description",
      "brand": "Company/Brand name from result",
      "isTracked": true/false (true if this brand is in the tracked list)
    },
    {
      "position": 2,
      "title": "Result Title",
      "snippet": "Brief description",
      "brand": "Company/Brand name from result",
      "isTracked": true/false
    },
    ... continue to position 50
  ],
  "brandSummary": {
    "Brand Name": {"position": 1, "visible": true, "mentions": 1},
    "Another Brand": {"position": null, "visible": false, "mentions": 0}
  },
  "insights": "Objective analysis of brand visibility and competitive positioning based on simulated results"
}

CRITICAL: Results must be realistic and unbiased. Rankings should reflect actual market reality, not the tracked brands list.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean the response (remove markdown code blocks if present)
    const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Error analyzing search query:", error);
    throw new Error("Failed to analyze search query");
  }
}
