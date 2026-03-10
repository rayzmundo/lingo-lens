import AsyncStorage from "@react-native-async-storage/async-storage";
import { Language } from "../constants/languages";

const WORDBOOK_KEY = "lingolens_wordbook";
const STORYBOOK_KEY = "lingolens_storybook";
const LANGUAGE_KEY = "lingolens_language";
const STORY_CREDITS_KEY = "lingolens_story_credits";

const FREE_STORY_LIMIT = 3;

export interface SavedWord {
  id: string;
  english: string;
  translated: string;
  languageCode: string;
  languageName: string;
  category: string;
  savedAt: number;
}

export async function getSelectedLanguage(): Promise<Language | null> {
  const json = await AsyncStorage.getItem(LANGUAGE_KEY);
  return json ? JSON.parse(json) : null;
}

export async function saveSelectedLanguage(language: Language): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_KEY, JSON.stringify(language));
}

export async function getWordBook(): Promise<SavedWord[]> {
  const json = await AsyncStorage.getItem(WORDBOOK_KEY);
  return json ? JSON.parse(json) : [];
}

export async function saveWord(word: SavedWord): Promise<void> {
  const words = await getWordBook();
  // Don't save duplicates (same english + same language)
  const exists = words.some(
    (w) => w.english === word.english && w.languageCode === word.languageCode
  );
  if (!exists) {
    words.unshift(word);
    await AsyncStorage.setItem(WORDBOOK_KEY, JSON.stringify(words));
  }
}

export async function removeWord(id: string): Promise<void> {
  const words = await getWordBook();
  const filtered = words.filter((w) => w.id !== id);
  await AsyncStorage.setItem(WORDBOOK_KEY, JSON.stringify(filtered));
}

export async function clearWordBook(): Promise<void> {
  await AsyncStorage.removeItem(WORDBOOK_KEY);
}

// Story storage

export interface SavedStory {
  id: string;
  story: string;
  translation: string;
  languageCode: string;
  languageName: string;
  words: string[];
  savedAt: number;
}

export async function getStoryBook(): Promise<SavedStory[]> {
  const json = await AsyncStorage.getItem(STORYBOOK_KEY);
  return json ? JSON.parse(json) : [];
}

export async function saveStory(story: SavedStory): Promise<void> {
  const stories = await getStoryBook();
  stories.unshift(story);
  await AsyncStorage.setItem(STORYBOOK_KEY, JSON.stringify(stories));
}

export async function removeStory(id: string): Promise<void> {
  const stories = await getStoryBook();
  const filtered = stories.filter((s) => s.id !== id);
  await AsyncStorage.setItem(STORYBOOK_KEY, JSON.stringify(filtered));
}

export async function clearStoryBook(): Promise<void> {
  await AsyncStorage.removeItem(STORYBOOK_KEY);
}

// Story credits

export async function getStoriesUsed(): Promise<number> {
  const val = await AsyncStorage.getItem(STORY_CREDITS_KEY);
  return val ? parseInt(val, 10) : 0;
}

export async function incrementStoriesUsed(): Promise<void> {
  const used = await getStoriesUsed();
  await AsyncStorage.setItem(STORY_CREDITS_KEY, String(used + 1));
}

export function getFreeStoryLimit(): number {
  return FREE_STORY_LIMIT;
}

export async function hasStoriesRemaining(): Promise<boolean> {
  const used = await getStoriesUsed();
  return used < FREE_STORY_LIMIT;
}
