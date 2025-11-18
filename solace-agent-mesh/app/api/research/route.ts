import { NextRequest, NextResponse } from "next/server";
import { mockResearch } from "@/lib/mesh";
import { DetectedSystem, Priority } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { customerName } = await req.json();

    if (!customerName || typeof customerName !== "string") {
      return NextResponse.json(
        { error: "Customer name is required" },
        { status: 400 }
      );
    }

    const perplexityApiKey = process.env.PERPLEXITY_API_KEY;

    // Use Perplexity API if key is available and not placeholder
    if (
      perplexityApiKey &&
      perplexityApiKey !== "your_perplexity_api_key_here"
    ) {
      try {
        const response = await fetch(
          "https://api.perplexity.ai/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${perplexityApiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "sonar-pro",
              messages: [
                {
                  role: "system",
                  content:
                    "You are an expert technology research analyst. Research companies thoroughly using web search to identify their actual technology stack, business challenges, and strategic priorities. Provide accurate, up-to-date information based on recent news, press releases, and public information.",
                },
                {
                  role: "user",
                  content: `Research ${customerName} in detail and provide:

1. ENTERPRISE SYSTEMS: Identify their actual technology stack including:
   - ERP systems (SAP, Oracle, Microsoft Dynamics, etc.)
   - CRM platforms (Salesforce, Microsoft Dynamics 365, HubSpot, etc.)
   - IoT/Edge computing infrastructure
   - Data platforms (Snowflake, Databricks, cloud data warehouses)
   - Support/ITSM systems (ServiceNow, Jira Service Management, etc.)
   - Any other critical enterprise systems

2. BUSINESS PRIORITIES: Identify their top 3 current business priorities based on:
   - Recent press releases and announcements
   - Digital transformation initiatives
   - Operational efficiency goals
   - Customer experience improvements
   - Supply chain optimization
   - Sustainability initiatives
   - Innovation programs

Return ONLY a JSON object with this exact structure:
{
  "systems": [
    {"id": "kebab-case-id", "name": "Full System Name", "category": "ERP|CRM|IoT|Data|Support|Other"}
  ],
  "priorities": [
    {"id": "kebab-case-id", "label": "Short Priority Label", "description": "Detailed 2-3 sentence description of this priority for ${customerName}, including specific context and goals"}
  ]
}

Be specific and accurate. Use real information about ${customerName}.`,
                },
              ],
              temperature: 0.2,
              max_tokens: 2000,
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const content = data.choices[0]?.message?.content;

          if (content) {
            // Try to parse JSON from the response
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              return NextResponse.json({
                systems: parsed.systems || [],
                priorities: parsed.priorities || [],
              });
            }
          }
        }
      } catch (perplexityError) {
        console.error("Perplexity API error:", perplexityError);
        // Fall through to mock data
      }
    }

    // Fallback to mock data if Perplexity fails or key not configured
    const { systems, priorities } = mockResearch(customerName);
    return NextResponse.json({ systems, priorities });
  } catch (error) {
    console.error("Error in research API:", error);
    return NextResponse.json(
      { error: "Failed to research customer" },
      { status: 500 }
    );
  }
}
