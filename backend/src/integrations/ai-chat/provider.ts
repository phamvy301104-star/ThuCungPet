export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiChatProvider {
  name: string;
  reply(message: string, history: ChatTurn[]): Promise<{ reply: string; suggestions: string[] }>;
}
