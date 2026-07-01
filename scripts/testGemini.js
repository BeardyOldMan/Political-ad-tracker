require('dotenv').config({ path: '.env.local' });
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function test() {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Hello world! Reply with JSON {"status": "ok"}',
      config: {
        responseMimeType: 'application/json',
      }
    });
    console.log(response.text);
  } catch (err) {
    console.error(err);
  }
}

test();
