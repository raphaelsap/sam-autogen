import { NextRequest, NextResponse } from "next/server";
import { mockResearch, buildAgentsFromContext } from "@/lib/mesh";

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
        // Step 1: Research customer systems and priorities
        const researchResponse = await fetch(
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

        if (!researchResponse.ok) {
          throw new Error("Research API call failed");
        }

        const researchData = await researchResponse.json();
        const researchContent = researchData.choices[0]?.message?.content;

        if (!researchContent) {
          throw new Error("No research content received");
        }

        // Parse research results
        const researchJsonMatch = researchContent.match(/\{[\s\S]*\}/);
        if (!researchJsonMatch) {
          throw new Error("Could not parse research JSON");
        }

        const researchParsed = JSON.parse(researchJsonMatch[0]);
        const systems = researchParsed.systems || [];
        const priorities = researchParsed.priorities || [];

        // Step 2: Design agents using Perplexity
        const agentDesignResponse = await fetch(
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
                    "You are a Solace Agent Mesh architect. Design intelligent agents that communicate through Solace Event Mesh using Agent-to-Agent (A2A) messaging patterns. Each agent should handle specific I/O types (messages, video, audio, documents, images, data) and integrate with enterprise systems.",
                },
                {
                  role: "user",
                  content: `Design exactly 5 intelligent agents for ${customerName} that will collaborate through Solace Event Mesh.

CUSTOMER CONTEXT:
Systems: ${systems.map((s: any) => s.name).join(", ")}
Priorities: ${priorities.map((p: any) => p.label).join(", ")}

REQUIREMENTS:
1. Each agent must have a clear mission aligned with the customer's priorities
2. Agents should integrate with the detected systems
3. Define event-driven topics for pub/sub messaging
4. Specify input/output types: messages, video, audio, documents, images, data
5. At least one agent should handle IoT/camera data if applicable
6. At least one agent should handle notifications/workflows

Return ONLY a JSON object with this structure:
{
  "agents": [
    {
      "id": "kebab-case-id",
      "display_name": "Agent Name",
      "mission": "Clear purpose statement",
      "systems": ["System 1", "System 2"],
      "inbound_topics": ["topic/pattern/1", "topic/pattern/2"],
      "outbound_topics": ["topic/pattern/3"],
      "example_use_case": "1-2 sentence example",
      "input_types": ["messages", "data"],
      "output_types": ["messages", "documents"]
    }
  ]
}

Make agents specific to ${customerName}'s needs. Use realistic topic patterns like:
- erp/sap/order/created
- crm/salesforce/opportunity/update
- iot/camera/zone/loading-bay
- mesh/alerts/sales/stockout-risk`,
                },
              ],
              temperature: 0.3,
              max_tokens: 3000,
            }),
          }
        );

        if (!agentDesignResponse.ok) {
          throw new Error("Agent design API call failed");
        }

        const agentData = await agentDesignResponse.json();
        const agentContent = agentData.choices[0]?.message?.content;

        if (!agentContent) {
          throw new Error("No agent content received");
        }

        // Parse agent design results
        const agentJsonMatch = agentContent.match(/\{[\s\S]*\}/);
        if (!agentJsonMatch) {
          throw new Error("Could not parse agent JSON");
        }

        const agentParsed = JSON.parse(agentJsonMatch[0]);
        const agents = agentParsed.agents || [];

        // Transform to match our Agent type
        const transformedAgents = agents.map((agent: any) => ({
          id: agent.id,
          displayName: agent.display_name,
          mission: agent.mission,
          systems: agent.systems,
          inboundTopics: agent.inbound_topics,
          outboundTopics: agent.outbound_topics,
          exampleUseCase: agent.example_use_case,
          inputTypes: agent.input_types || ["messages", "data"],
          outputTypes: agent.output_types || ["messages", "data"],
        }));

        return NextResponse.json({
          systems,
          priorities,
          agents: transformedAgents,
        });
      } catch (perplexityError) {
        console.error("Perplexity API error:", perplexityError);
        // Fall through to mock data
      }
    }

    // Fallback to mock data if Perplexity fails or key not configured
    const { systems, priorities } = mockResearch(customerName);
    const agents = buildAgentsFromContext(systems, priorities);

    return NextResponse.json({ systems, priorities, agents });
  } catch (error) {
    console.error("Error in research-and-design API:", error);
    return NextResponse.json(
      { error: "Failed to research and design agents" },
      { status: 500 }
    );
  }
}
