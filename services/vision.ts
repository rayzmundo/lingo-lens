import functions from "@react-native-firebase/functions";

export interface IdentifiedObject {
  name: string;
  category: string;
  description: string;
  x?: number; // horizontal center, 0.0 (left) to 1.0 (right)
  y?: number; // vertical center, 0.0 (top) to 1.0 (bottom)
}

const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ?? "";
const USE_CLOUD_FUNCTIONS = true;

export async function identifyObjects(
  base64Image: string
): Promise<IdentifiedObject[]> {
  // Strip data URI prefix if present
  const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");

  if (USE_CLOUD_FUNCTIONS) {
    try {
      console.log("[Vision] Using Cloud Function...");
      const callable = functions().httpsCallable("identifyObjects");
      const result = await callable({ base64Image: cleanBase64 });
      return result.data as IdentifiedObject[];
    } catch (e: any) {
      console.warn("[Vision] Cloud function failed, falling back:", e.message);
    }
  }

  if (!ANTHROPIC_API_KEY || ANTHROPIC_API_KEY === "your_anthropic_api_key_here") {
    return getMockObjects();
  }

  let response: Response;
  try {
    console.log("[Vision] Sending request to Anthropic API...");
    console.log("[Vision] Image base64 length:", cleanBase64.length);
    response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-5-20250929",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/jpeg",
                  data: cleanBase64,
                },
              },
              {
                type: "text",
                text: `Identify the main objects visible in this image. Return ONLY a valid JSON array (no markdown, no code fences) with up to 6 objects. Each object should have: "name" (single English word or short phrase), "category" (e.g. furniture, food, animal, clothing, electronics, nature), "description" (one short sentence), "x" (horizontal center of the object as a fraction 0.0=left to 1.0=right), and "y" (vertical center as a fraction 0.0=top to 1.0=bottom). Example: [{"name": "coffee mug", "category": "kitchenware", "description": "A ceramic mug for hot beverages.", "x": 0.4, "y": 0.6}]`,
              },
            ],
          },
        ],
      }),
    });
    console.log("[Vision] Response status:", response.status);
  } catch (err: any) {
    console.error("[Vision] Network fetch failed:", err.message);
    console.error("[Vision] Error type:", err.constructor?.name);
    console.error("[Vision] Full error:", JSON.stringify(err, Object.getOwnPropertyNames(err)));
    throw err;
  }

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("[Vision] API error body:", errorBody);
    throw new Error(`Vision API error: ${response.status} - ${errorBody}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text ?? "[]";

  // Parse JSON from the response, handling potential markdown fences
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) return [];

  return JSON.parse(jsonMatch[0]) as IdentifiedObject[];
}

function getMockObjects(): IdentifiedObject[] {
  const mockSets = [
    [
      { name: "laptop", category: "electronics", description: "A portable computer.", x: 0.3, y: 0.4 },
      { name: "coffee mug", category: "kitchenware", description: "A ceramic mug for hot drinks.", x: 0.7, y: 0.6 },
      { name: "notebook", category: "stationery", description: "A paper notebook for writing.", x: 0.5, y: 0.75 },
    ],
    [
      { name: "chair", category: "furniture", description: "A wooden chair for sitting.", x: 0.25, y: 0.6 },
      { name: "table", category: "furniture", description: "A flat surface for placing items.", x: 0.6, y: 0.5 },
      { name: "lamp", category: "electronics", description: "A desk lamp for lighting.", x: 0.8, y: 0.3 },
    ],
    [
      { name: "apple", category: "food", description: "A red fruit.", x: 0.3, y: 0.5 },
      { name: "banana", category: "food", description: "A yellow tropical fruit.", x: 0.6, y: 0.45 },
      { name: "water bottle", category: "kitchenware", description: "A container for drinking water.", x: 0.8, y: 0.35 },
    ],
  ];
  return mockSets[Math.floor(Math.random() * mockSets.length)];
}
