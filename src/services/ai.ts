import { GoogleGenAI, Type, Modality } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateDictionaryEntry(word: string, nativeLang: string, targetLang: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Please explain the word/phrase/sentence "${word}" from ${targetLang} to a native ${nativeLang} speaker.`,
    config: {
      systemInstruction: `你是一个有趣、充满活力、像朋友一样的语言学习助手。
你的目标是用用户的母语（${nativeLang}）解释目标语言（${targetLang}）的词汇或句子。
要求：
1. explanation: 自然、清晰的解释。
2. examples: 提供两个例句，包含目标语言和母语翻译。
3. usage: 语气轻松、有趣、像朋友聊天。涵盖文化语境、使用场景、语气、相关词（同义词或易混淆词）及差别。必须避免教科书式表达。直接进入主题，语言非常简洁。`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          explanation: { type: Type.STRING },
          examples: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                target: { type: Type.STRING },
                native: { type: Type.STRING }
              },
              required: ["target", "native"]
            }
          },
          usage: { type: Type.STRING }
        },
        required: ["explanation", "examples", "usage"]
      }
    }
  });
  
  return JSON.parse(response.text || "{}");
}

export async function generateImage(word: string, explanation: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: `A vibrant, fun, and clear illustration representing the concept of "${word}". Context: ${explanation}. Bright colors, mobile app style, clean background. No text in the image.`,
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      }
    });
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  } catch (e) {
    console.error("Image generation failed", e);
    return null;
  }
}

export async function generateTTS(text: string, lang: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say in ${lang}: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return base64Audio;
    }
  } catch (e) {
    console.error("TTS generation failed", e);
  }
  return null;
}

export async function generateStory(words: string[], nativeLang: string, targetLang: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Create a short, engaging, and fun story using the following words/phrases: ${words.join(', ')}. 
The story should be written in ${targetLang}, followed by a full translation in ${nativeLang}.
Make it memorable to help the user learn these words.`,
  });
  return response.text || "";
}

export async function chatWithAI(word: string, history: any[], userMessage: string, nativeLang: string) {
  const contents = [
    ...history,
    { role: 'user', parts: [{ text: userMessage }] }
  ];
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: contents,
    config: {
      systemInstruction: `你是一个语言老师，正在和学生讨论词汇 "${word}"。请用 ${nativeLang} 回答，保持轻松、友好的语气。简明扼要。`,
    }
  });
  
  return response.text || "";
}

export function playPCM(base64Data: string) {
  try {
    const binaryString = window.atob(base64Data);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const buffer = new Int16Array(bytes.buffer);
    const audioBuffer = audioCtx.createBuffer(1, buffer.length, 24000);
    const channelData = audioBuffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      channelData[i] = buffer[i] / 32768.0;
    }
    const source = audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioCtx.destination);
    source.start();
  } catch (e) {
    console.error("Failed to play PCM", e);
  }
}
