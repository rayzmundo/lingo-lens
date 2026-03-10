"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateStory = void 0;
const https_1 = require("firebase-functions/v2/https");
const params_1 = require("firebase-functions/params");
const anthropicApiKey = (0, params_1.defineSecret)("ANTHROPIC_API_KEY");
exports.generateStory = (0, https_1.onCall)({ secrets: [anthropicApiKey], memory: "256MiB", timeoutSeconds: 60 }, async (request) => {
    const { words, translatedWords, languageName } = request.data;
    if (!Array.isArray(words) || !Array.isArray(translatedWords) || !languageName) {
        throw new https_1.HttpsError("invalid-argument", "words, translatedWords, and languageName are required");
    }
    const wordPairs = words
        .map((w, i) => `${w} (${translatedWords[i]})`)
        .join(", ");
    const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": anthropicApiKey.value(),
            "anthropic-version": "2023-06-01",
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
    if (!response.ok) {
        const errorBody = await response.text();
        console.error("Story API error:", response.status, errorBody);
        throw new https_1.HttpsError("internal", `Story API error: ${response.status}`);
    }
    const data = await response.json();
    const text = data.content?.[0]?.text ?? "{}";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
        throw new https_1.HttpsError("internal", "Failed to parse story response");
    }
    return JSON.parse(jsonMatch[0]);
});
//# sourceMappingURL=story.js.map