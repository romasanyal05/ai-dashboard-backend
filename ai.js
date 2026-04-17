const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));
const API_KEY = "AIzaSyApRqUi6osv3pY6JZgwz3XNAtLEBr47jNs";

async function processQuery(query) {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Convert this query into JSON only.
Query: ${query}

Examples:
Top 3 products -> {"operation":"top","metric":"sales","limit":3}
Average sales -> {"operation":"average","metric":"sales"}
`,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    console.log("AI RAW:", text);

    const match = text.match(/\{.*\}/s);
    if (!match) return {};

    return JSON.parse(match[0]);

  } catch (error) {
    console.error("AI ERROR:", error.message);
    return {};
  }
}

module.exports = { processQuery };