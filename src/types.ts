export interface Example {
  target: string;
  native: string;
}

export interface DictionaryEntry {
  word: string;
  explanation: string;
  examples: Example[];
  usage: string;
  imageUrl?: string;
}

export interface NotebookItem extends DictionaryEntry {
  id: string;
  timestamp: number;
}

export const LANGUAGES = [
  "中文", "英语", "西班牙语", "法语", "日语", 
  "韩语", "俄语", "德语", "葡萄牙语", "阿拉伯语"
];
