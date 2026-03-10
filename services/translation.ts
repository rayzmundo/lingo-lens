import functions from "@react-native-firebase/functions";

export interface TranslationResult {
  original: string;
  translated: string;
}

const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_TRANSLATE_API_KEY ?? "";
const USE_CLOUD_FUNCTIONS = true;

export async function translateWords(
  words: string[],
  targetLang: string
): Promise<TranslationResult[]> {
  if (USE_CLOUD_FUNCTIONS) {
    try {
      console.log("[Translation] Using Cloud Function...");
      const callable = functions().httpsCallable("translateWords");
      const result = await callable({ words, targetLang });
      return result.data as TranslationResult[];
    } catch (e: any) {
      console.warn("[Translation] Cloud function failed, falling back:", e.message);
    }
  }

  if (!GOOGLE_API_KEY || GOOGLE_API_KEY === "your_google_translate_api_key_here") {
    return getMockTranslations(words, targetLang);
  }

  const url = `https://translation.googleapis.com/language/translate/v2?key=${GOOGLE_API_KEY}`;

  let response: Response;
  try {
    console.log("[Translation] Sending request to Google Translate API...");
    console.log("[Translation] Words:", words, "Target:", targetLang);
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: words,
        target: targetLang,
        source: "en",
        format: "text",
      }),
    });
    console.log("[Translation] Response status:", response.status);
  } catch (err: any) {
    console.error("[Translation] Network fetch failed:", err.message);
    console.error("[Translation] Error type:", err.constructor?.name);
    console.error("[Translation] Full error:", JSON.stringify(err, Object.getOwnPropertyNames(err)));
    throw err;
  }

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("[Translation] API error body:", errorBody);
    throw new Error(`Translation API error: ${response.status} - ${errorBody}`);
  }

  const data = await response.json();
  const translations = data.data.translations;

  return words.map((word, i) => ({
    original: word,
    translated: translations[i].translatedText,
  }));
}

// Mock translations for demo mode
const MOCK_TRANSLATIONS: Record<string, Record<string, string>> = {
  fr: {
    laptop: "ordinateur portable", "coffee mug": "tasse \u00e0 caf\u00e9", notebook: "cahier",
    chair: "chaise", table: "table", lamp: "lampe",
    apple: "pomme", banana: "banane", "water bottle": "bouteille d'eau",
    phone: "t\u00e9l\u00e9phone", book: "livre", pen: "stylo",
    dog: "chien", cat: "chat", tree: "arbre",
  },
  es: {
    laptop: "port\u00e1til", "coffee mug": "taza de caf\u00e9", notebook: "cuaderno",
    chair: "silla", table: "mesa", lamp: "l\u00e1mpara",
    apple: "manzana", banana: "pl\u00e1tano", "water bottle": "botella de agua",
    phone: "tel\u00e9fono", book: "libro", pen: "bol\u00edgrafo",
    dog: "perro", cat: "gato", tree: "\u00e1rbol",
  },
  de: {
    laptop: "Laptop", "coffee mug": "Kaffeetasse", notebook: "Notizbuch",
    chair: "Stuhl", table: "Tisch", lamp: "Lampe",
    apple: "Apfel", banana: "Banane", "water bottle": "Wasserflasche",
    phone: "Telefon", book: "Buch", pen: "Stift",
    dog: "Hund", cat: "Katze", tree: "Baum",
  },
  it: {
    laptop: "portatile", "coffee mug": "tazza da caff\u00e8", notebook: "quaderno",
    chair: "sedia", table: "tavolo", lamp: "lampada",
    apple: "mela", banana: "banana", "water bottle": "bottiglia d'acqua",
  },
  pt: {
    laptop: "notebook", "coffee mug": "caneca de caf\u00e9", notebook: "caderno",
    chair: "cadeira", table: "mesa", lamp: "l\u00e2mpada",
    apple: "ma\u00e7\u00e3", banana: "banana", "water bottle": "garrafa de \u00e1gua",
  },
  ja: {
    laptop: "\u30CE\u30FC\u30C8\u30D1\u30BD\u30B3\u30F3", "coffee mug": "\u30B3\u30FC\u30D2\u30FC\u30AB\u30C3\u30D7", notebook: "\u30CE\u30FC\u30C8",
    chair: "\u6905\u5B50", table: "\u30C6\u30FC\u30D6\u30EB", lamp: "\u30E9\u30F3\u30D7",
    apple: "\u308A\u3093\u3054", banana: "\u30D0\u30CA\u30CA", "water bottle": "\u6C34\u7B52",
  },
  ko: {
    laptop: "\uB178\uD2B8\uBD81", "coffee mug": "\uCEE4\uD53C\uC794", notebook: "\uACF5\uCC45",
    chair: "\uC758\uC790", table: "\uD14C\uC774\uBE14", lamp: "\uB7A8\uD504",
    apple: "\uC0AC\uACFC", banana: "\uBC14\uB098\uB098", "water bottle": "\uBB3C\uBCD1",
  },
  zh: {
    laptop: "\u7B14\u8BB0\u672C\u7535\u8111", "coffee mug": "\u5496\u5561\u676F", notebook: "\u7B14\u8BB0\u672C",
    chair: "\u6905\u5B50", table: "\u684C\u5B50", lamp: "\u53F0\u706F",
    apple: "\u82F9\u679C", banana: "\u9999\u8549", "water bottle": "\u6C34\u74F6",
  },
  ar: {
    laptop: "\u062D\u0627\u0633\u0648\u0628 \u0645\u062D\u0645\u0648\u0644", "coffee mug": "\u0643\u0648\u0628 \u0642\u0647\u0648\u0629", notebook: "\u062F\u0641\u062A\u0631",
    chair: "\u0643\u0631\u0633\u064A", table: "\u0637\u0627\u0648\u0644\u0629", lamp: "\u0645\u0635\u0628\u0627\u062D",
    apple: "\u062A\u0641\u0627\u062D\u0629", banana: "\u0645\u0648\u0632", "water bottle": "\u0632\u062C\u0627\u062C\u0629 \u0645\u0627\u0621",
  },
  hi: {
    laptop: "\u0932\u0948\u092A\u0932\u0949\u092A", "coffee mug": "\u0915\u0949\u092B\u093C\u0940 \u0915\u092A", notebook: "\u0928\u094B\u091F\u092C\u0941\u0915",
    chair: "\u0915\u0941\u0930\u094D\u0938\u0940", table: "\u092E\u0947\u091C\u093C", lamp: "\u0926\u0940\u092A\u0915",
    apple: "\u0938\u0947\u092C", banana: "\u0915\u0947\u0932\u093E", "water bottle": "\u092A\u093E\u0928\u0940 \u0915\u0940 \u092C\u094B\u0924\u0932",
  },
};

function getMockTranslations(
  words: string[],
  targetLang: string
): TranslationResult[] {
  const langDict = MOCK_TRANSLATIONS[targetLang] ?? {};
  return words.map((word) => ({
    original: word,
    translated: langDict[word.toLowerCase()] ?? `[${word}]`,
  }));
}
