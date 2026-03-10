export interface Language {
  code: string;
  name: string;
  flag: string;
  speechLang: string; // BCP-47 tag for expo-speech
}

export const LANGUAGES: Language[] = [
  { code: "fr", name: "French", flag: "\u{1F1EB}\u{1F1F7}", speechLang: "fr-FR" },
  { code: "es", name: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", speechLang: "es-ES" },
  { code: "de", name: "German", flag: "\u{1F1E9}\u{1F1EA}", speechLang: "de-DE" },
  { code: "it", name: "Italian", flag: "\u{1F1EE}\u{1F1F9}", speechLang: "it-IT" },
  { code: "pt", name: "Portuguese", flag: "\u{1F1E7}\u{1F1F7}", speechLang: "pt-BR" },
  { code: "ja", name: "Japanese", flag: "\u{1F1EF}\u{1F1F5}", speechLang: "ja-JP" },
  { code: "ko", name: "Korean", flag: "\u{1F1F0}\u{1F1F7}", speechLang: "ko-KR" },
  { code: "zh", name: "Mandarin", flag: "\u{1F1E8}\u{1F1F3}", speechLang: "zh-CN" },
  { code: "ar", name: "Arabic", flag: "\u{1F1F8}\u{1F1E6}", speechLang: "ar-SA" },
  { code: "hi", name: "Hindi", flag: "\u{1F1EE}\u{1F1F3}", speechLang: "hi-IN" },
];

export const DEFAULT_LANGUAGE = LANGUAGES[0]; // French
