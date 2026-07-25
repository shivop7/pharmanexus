export async function callGeminiApi(
  payload: any,
  apiKey: string
): Promise<any> {
  const models = ["gemini-2.0-flash", "gemini-1.5-flash"];
  let lastError: Error | null = null;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        return await res.json();
      }

      const errData = await res.json().catch(() => ({}));
      lastError = new Error(errData.error?.message || `API error (${res.status}) for ${model}`);
    } catch (err: any) {
      lastError = err;
    }
  }

  throw lastError || new Error("Failed to contact Gemini API");
}
