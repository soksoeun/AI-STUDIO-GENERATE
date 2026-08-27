import { GoogleGenAI } from "@google/genai";
import fs from "fs";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function generate() {
  console.log("Generating logo...");
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: "A minimalist, modern, and sleek logo for an application named 'AI Studio'. The logo should reflect technology, creativity, and analysis. It should use a vibrant gradient of indigo and violet, with clean geometric shapes or a stylized brain/sparkle motif. White background, high resolution, vector art style, flat design, no text.",
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      const base64Data = part.inlineData.data;
      fs.writeFileSync('public/logo.png', Buffer.from(base64Data, 'base64'));
      console.log("Logo generated and saved to public/logo.png");
      return;
    }
  }
  console.log("No image generated.");
}

generate().catch(console.error);
