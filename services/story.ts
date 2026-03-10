import functions from "@react-native-firebase/functions";

export interface StoryResult {
  story: string;
  translation: string;
}

const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ?? "";
const USE_CLOUD_FUNCTIONS = true;

export async function generateStory(
  words: string[],
  translatedWords: string[],
  languageName: string,
): Promise<StoryResult> {
  if (USE_CLOUD_FUNCTIONS) {
    try {
      console.log("[Story] Using Cloud Function...");
      const callable = functions().httpsCallable("generateStory");
      const result = await callable({ words, translatedWords, languageName });
      return result.data as StoryResult;
    } catch (e: any) {
      console.warn("[Story] Cloud function failed, falling back:", e.message);
    }
  }

  if (!ANTHROPIC_API_KEY || ANTHROPIC_API_KEY === "your_anthropic_api_key_here") {
    return getMockStory();
  }

  const wordPairs = words
    .map((w, i) => `${w} (${translatedWords[i]})`)
    .join(", ");

  let response: Response;
  try {
    console.log("[Story] Sending request to Anthropic API...");
    console.log("[Story] Words:", wordPairs, "Language:", languageName);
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
            content: `Write a short, fun story (3-4 sentences) in ${languageName} that naturally uses these words: ${wordPairs}. The story should be simple enough for a language learner to follow. Return ONLY a valid JSON object (no markdown, no code fences) with two fields: "story" (the story in ${languageName}) and "translation" (the English translation of the story). Example: {"story": "...", "translation": "..."}`,
          },
        ],
      }),
    });
    console.log("[Story] Response status:", response.status);
  } catch (err: any) {
    console.error("[Story] Network fetch failed:", err.message);
    console.error("[Story] Error type:", err.constructor?.name);
    console.error("[Story] Full error:", JSON.stringify(err, Object.getOwnPropertyNames(err)));
    throw err;
  }

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("[Story] API error body:", errorBody);
    throw new Error(`Story API error: ${response.status} - ${errorBody}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text ?? "{}";

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse story response");
  }

  return JSON.parse(jsonMatch[0]) as StoryResult;
}

function getMockStory(): StoryResult {
  const stories = [
    {
      story: "Ce matin, j'ai ouvert mon ordinateur portable et j'ai pris mon cahier pour travailler. Mais d'abord, une tasse de cafe!",
      translation: "This morning, I opened my laptop and grabbed my notebook to work. But first, a cup of coffee!",
    },
    {
      story: "J'ai tire la chaise vers la table et allume la lampe. C'etait le moment parfait pour lire.",
      translation: "I pulled the chair to the table and turned on the lamp. It was the perfect time to read.",
    },
    {
      story: "J'ai mange une pomme et une banane, puis j'ai rempli ma bouteille d'eau pour la promenade.",
      translation: "I ate an apple and a banana, then filled my water bottle for the walk.",
    },
  ];
  return stories[Math.floor(Math.random() * stories.length)];
}
