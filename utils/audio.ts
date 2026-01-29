// --- Audio Decoding Utilities for raw PCM data from Gemini API ---

/**
 * Decodes a base64 string into a Uint8Array.
 * This is necessary because the audio data from the API is base64 encoded.
 */
export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Decodes raw PCM audio data into an AudioBuffer that can be played by the Web Audio API.
 * The browser's native `decodeAudioData` does not work with raw PCM streams.
 * @param data The raw audio data as a Uint8Array.
 * @param ctx The AudioContext instance.
 * @param sampleRate The sample rate of the audio (e.g., 24000 for Gemini TTS).
 * @param numChannels The number of audio channels (typically 1 for mono).
 * @returns A Promise that resolves to an AudioBuffer.
 */
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  // The raw data is 16-bit PCM, so we create an Int16Array view on the buffer.
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  
  // Create an empty AudioBuffer with the correct dimensions.
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  // Fill the buffer with the audio data, converting 16-bit integer samples to 32-bit float samples (-1.0 to 1.0).
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      // Normalize the 16-bit sample to the float range.
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
