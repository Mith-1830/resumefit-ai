/**
 * Groq API utility functions for ResumeFit AI.
 */

export function getStoredApiKey() {
  return localStorage.getItem('gemini_api_key') || '';
}

export function setStoredApiKey(key) {
  if (key) {
    localStorage.setItem('gemini_api_key', key.trim());
  } else {
    localStorage.removeItem('gemini_api_key');
  }
}

/**
 * Call the Groq API with a custom prompt using the llama-3.3-70b-versatile model.
 * Uses the client's API key stored in localStorage under 'gemini_api_key'.
 */
export async function callGroqAPI(prompt) {
  const apiKey = getStoredApiKey();
  if (!apiKey) {
    throw new Error('API key is missing. Please set your Groq API key in the settings.');
  }

  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7
    })
  });

  if (!response.ok) {
    let errorMessage = `HTTP Error ${response.status}`;
    try {
      const errJson = await response.json();
      errorMessage = errJson.error?.message || errorMessage;
    } catch (e) {
      // Ignore JSON parse error of the response
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  const responseText = data.choices?.[0]?.message?.content;
  
  if (!responseText) {
    throw new Error('No content returned from Groq API. Check your model inputs.');
  }

  return responseText;
}

/**
 * Robust JSON text extraction helper.
 * Strips markdown code block fences and extracts standard JSON objects.
 */
export function extractAndParseJSON(text) {
  // Strip potential code block markers
  let cleaned = text.trim();
  
  // Replace leading/trailing markdown code fences
  cleaned = cleaned.replace(/^```json\s*/i, '');
  cleaned = cleaned.replace(/^```\s*/, '');
  cleaned = cleaned.replace(/\s*```$/, '');
  
  // Find boundaries of outer JSON block if there is extra text
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    console.error('Failed to parse Groq response as JSON. Raw output was:', text);
    throw new Error('The AI returned a response that could not be parsed as structured JSON. Please try again.');
  }
}
