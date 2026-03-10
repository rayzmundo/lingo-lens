"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.translateWords = void 0;
const https_1 = require("firebase-functions/v2/https");
const params_1 = require("firebase-functions/params");
const googleTranslateApiKey = (0, params_1.defineSecret)("GOOGLE_TRANSLATE_API_KEY");
exports.translateWords = (0, https_1.onCall)({ secrets: [googleTranslateApiKey], timeoutSeconds: 30 }, async (request) => {
    const { words, targetLang } = request.data;
    if (!Array.isArray(words) || !targetLang) {
        throw new https_1.HttpsError("invalid-argument", "words and targetLang are required");
    }
    const url = `https://translation.googleapis.com/language/translate/v2?key=${googleTranslateApiKey.value()}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            q: words,
            target: targetLang,
            source: "en",
            format: "text",
        }),
    });
    if (!response.ok) {
        const errorBody = await response.text();
        console.error("Translation API error:", response.status, errorBody);
        throw new https_1.HttpsError("internal", `Translation API error: ${response.status}`);
    }
    const data = await response.json();
    const translations = data.data.translations;
    return words.map((word, i) => ({
        original: word,
        translated: translations[i].translatedText,
    }));
});
//# sourceMappingURL=translate.js.map