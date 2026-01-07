
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Audio context and nodes
let inputAudioContext: AudioContext | null = null;
let outputAudioContext: AudioContext | null = null;
let inputNode: GainNode | null = null;
let outputNode: GainNode | null = null;
let nextStartTime = 0;
let sources = new Set<AudioBufferSourceNode>();
let stream: MediaStream | null = null;
let sessionPromise: Promise<any> | null = null;
let cleanupFn: (() => void) | null = null;

// Helper to create PCM blob
function createBlob(data: Float32Array) {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  
  // Custom encoding to avoid external lib dependency for demo
  let binary = '';
  const bytes = new Uint8Array(int16.buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64Data = btoa(binary);

  return {
    data: base64Data,
    mimeType: 'audio/pcm;rate=16000',
  };
}

// Decode base64 audio
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const startLiveSession = async (
  onTranscript: (text: string, isUser: boolean) => void,
  onStatusChange: (status: 'connected' | 'disconnected' | 'error') => void
) => {
  try {
    inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    
    inputNode = inputAudioContext.createGain();
    outputNode = outputAudioContext.createGain();
    outputNode.connect(outputAudioContext.destination);

    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    sessionPromise = ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: () => {
          onStatusChange('connected');
          if (!inputAudioContext || !stream) return;
          
          const source = inputAudioContext.createMediaStreamSource(stream);
          const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
          
          scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
            const pcmBlob = createBlob(inputData);
            sessionPromise?.then((session) => {
               session.sendRealtimeInput({ media: pcmBlob });
            });
          };
          
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputAudioContext.destination);
          
          cleanupFn = () => {
            source.disconnect();
            scriptProcessor.disconnect();
          };
        },
        onmessage: async (message: LiveServerMessage) => {
          // Handle transcripts
          if (message.serverContent?.outputTranscription) {
             onTranscript(message.serverContent.outputTranscription.text, false);
          } else if (message.serverContent?.inputTranscription) {
             onTranscript(message.serverContent.inputTranscription.text, true);
          }

          // Handle audio output
          const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          if (base64Audio && outputAudioContext && outputNode) {
            nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
            const audioBuffer = await decodeAudioData(
              decode(base64Audio),
              outputAudioContext,
              24000,
              1
            );
            const source = outputAudioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outputNode);
            source.addEventListener('ended', () => {
              sources.delete(source);
            });
            source.start(nextStartTime);
            nextStartTime += audioBuffer.duration;
            sources.add(source);
          }
          
          // Handle interruptions
           const interrupted = message.serverContent?.interrupted;
           if (interrupted) {
             sources.forEach(s => s.stop());
             sources.clear();
             nextStartTime = 0;
           }
        },
        onclose: () => {
          onStatusChange('disconnected');
        },
        onerror: (e) => {
          console.error("Live API Error", e);
          onStatusChange('error');
        }
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
        },
        // Enable Google Search for real-time answers (e.g. "What is Yandell Truckaway's DOT status?")
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are an intelligent, proactive on-the-road assistant for NorCalCARBMobile.com. You have access to Google Search to find real-time info about businesses, DOT numbers, and SAFER status. Use it to verify client details. Keep answers concise as the user might be driving.",
        inputAudioTranscription: {},
        outputAudioTranscription: {},
      }
    });

  } catch (error) {
    console.error("Failed to start live session", error);
    onStatusChange('error');
  }
};

export const stopLiveSession = async () => {
  if (cleanupFn) cleanupFn();
  if (stream) stream.getTracks().forEach(track => track.stop());
  if (inputAudioContext) await inputAudioContext.close();
  if (outputAudioContext) await outputAudioContext.close();
  
  sources.forEach(s => s.stop());
  sources.clear();
  
  if (sessionPromise) {
      sessionPromise.then(s => {
          if(typeof s.close === 'function') s.close();
      });
  }

  inputAudioContext = null;
  outputAudioContext = null;
  stream = null;
  cleanupFn = null;
  sessionPromise = null;
};
