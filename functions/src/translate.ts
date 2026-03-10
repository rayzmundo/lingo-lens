import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";

const googleTranslateApiKey = defineSecret("GOOGLE_TRANSLATE_API_KEY");

export const translateWords = onCall(
  { secrets: [googleTranslateApiKey], timeoutSeconds: 30 },
  async (request) => {
    const { words, targetLang } = request.data;
    if (!Array.isArray(words) || !targetLang) {
      throw new HttpsError(
        "invalid-argument",
        "words and targetLang are required"
      );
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
      throw new HttpsError(
        "internal",
        `Translation API error: ${response.status}`
      );
    }

    const data = await response.json();
    const translations = data.data.translations;

    return words.map((word: string, i: number) => ({
      original: word,
      translated: translations[i].translatedText,
    }));
  }
);
