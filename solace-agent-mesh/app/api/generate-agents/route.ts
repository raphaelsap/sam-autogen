import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { DetectedSystem, Priority, Agent } from "@/lib/types";
import { buildAgentsFromContext, buildPromptPreview } from "@/lib/mesh";

export async function POST(req: NextRequest) {
  try {
    const { customerName, systems, priorities } = await req.json();

    if (!customerName || !systems || !priorities) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const openaiApiKey = process.env.OPENAI_API_KEY;

    // Use OpenAI API if key is available and not placeholder
    if (openaiApiKey && openaiApiKey !== "your_openai_api_key_here") {
      try {
        const openai = new OpenAI({
          apiKey: openaiApiKey,
        });

        // Build the prompt using our existing function
        const systemPrompt = buildPromptPreview(
          customerName,
          systems,
          priorities
        );

        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content:
                "Generate the 5 agents as specified. Return ONLY the JSON object, no additional text.",
            },
          ],
          temperature: 0.7,
          response_format: { type: "json_object" },
        });

        const content = completion.choices[0]?.message?.content;

        if (content) {
          const parsed = JSON.parse(content);

          // Transform the response to match our Agent type
          const agents: Agent[] = parsed.agents.map((agent: any) => ({
            id: agent.id,
            displayName: agent.display_name,
            mission: agent.mission,
            systems: agent.systems,
            inboundTopics: agent.inbound_topics,
            outboundTopics: agent.outbound_topics,
            exampleUseCase: agent.example_use_case,
          }));

          return NextResponse.json({ agents });
        }
      } catch (openaiError) {
        console.error("OpenAI API error:", openaiError);
        // Fall through to mock data
      }
    }

    // Fallback to mock data if OpenAI fails or key not configured
    const agents = buildAgentsFromContext(systems, priorities);
    return NextResponse.json({ agents });
  } catch (error) {
    console.error("Error in generate-agents API:", error);
    return NextResponse.json(
      { error: "Failed to generate agents" },
      { status: 500 }
    );
  }
}
