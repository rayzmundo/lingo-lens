"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.identifyObjects = void 0;
const https_1 = require("firebase-functions/v2/https");
const params_1 = require("firebase-functions/params");
const anthropicApiKey = (0, params_1.defineSecret)("ANTHROPIC_API_KEY");
exports.identifyObjects = (0, https_1.onCall)({ secrets: [anthropicApiKey], memory: "256MiB", timeoutSeconds: 60 }, async (request) => {
    const { base64Image } = request.data;
    if (!base64Image || typeof base64Image !== "string") {
        throw new https_1.HttpsError("invalid-argument", "base64Image is required");
    }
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
                    content: [
                        {
                            type: "image",
                            source: {
                                type: "base64",
                                media_type: "image/jpeg",
                                data: base64Image,
                            },
                        },
                        {
                            type: "text",
                            text: 'Identify the main objects visible in this image. Return ONLY a valid JSON array (no markdown, no code fences) with up to 6 objects. Each object should have: "name" (single English word or short phrase), "category" (e.g. furniture, food, animal, clothing, electronics, nature), "description" (one short sentence), "x" (horizontal center of the object as a fraction 0.0=left to 1.0=right), and "y" (vertical center as a fraction 0.0=top to 1.0=bottom). Example: [{"name": "coffee mug", "category": "kitchenware", "description": "A ceramic mug for hot beverages.", "x": 0.4, "y": 0.6}]',
                        },
                    ],
                },
            ],
        }),
    });
    if (!response.ok) {
        const errorBody = await response.text();
        console.error("Vision API error:", response.status, errorBody);
        throw new https_1.HttpsError("internal", `Vision API error: ${response.status}`);
    }
    const data = await response.json();
    const text = data.content?.[0]?.text ?? "[]";
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
});
//# sourceMappingURL=vision.js.map