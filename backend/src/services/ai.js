import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function generateSummary(parsedData, filename) {
  const { tableText, stats, rowCount, columns } = parsedData;

  const statsText = Object.entries(stats)
    .map(([col, s]) => `${col}: total=${s.sum}, avg=${s.avg}, min=${s.min}, max=${s.max}`)
    .join("\n");

  const prompt = `You are a senior business analyst preparing a report for executive leadership.

Analyze the following sales data and write a professional executive brief with exactly 4 paragraphs:
1. **Overview** — total revenue, units sold, date range covered.
2. **Top Performers** — best regions, categories, or products by revenue/units.
3. **Concerns** — underperforming areas, cancellations, anomalies, or risks.
4. **Recommendations** — 2 to 3 clear actionable next steps.

Be concise, data-driven, and professional. Use specific numbers.

--- FILE INFO ---
Filename: ${filename}
Total Rows: ${rowCount}
Columns: ${columns.join(", ")}

--- COMPUTED STATS ---
${statsText}

--- RAW DATA ---
${tableText}
`;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
    });
    return completion.choices[0].message.content;
  } catch (err) {
    throw new Error(`AI generation failed: ${err.message}`);
  }
}