import { llmEnabled } from '../ai/llm.js';
import { llmChat } from './llm.js';
import { ruleBasedChat } from './ruleBased.js';
import type { AiChatProvider } from './provider.js';

// A real LLM when AI_API_KEY is set; the built-in rule-based assistant otherwise (and as a fallback on errors).
export const aiChat: AiChatProvider = llmEnabled() ? llmChat : ruleBasedChat;
export type { AiChatProvider, ChatTurn } from './provider.js';
