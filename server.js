// Optional AI backend. Keep OPENAI_API_KEY on the server; never place it in app.js.
const express = require("express");
const path = require("path");
const app = express();
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname)));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/chat", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    if (!message || message.length > 2000) {
      return res.status(400).json({ error: "請輸入 1–2000 字的問題。" });
    }
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "AI 尚未設定。" });
    }
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6",
        instructions: `你是「記憶小島」的失智症衛教助手。請使用繁體中文、同理且清楚地回答一般衛教問題。
你可以解釋失智症、照顧溝通、居家安全、認知刺激與一般復能原則。
你不是醫師，不可診斷、判讀個人量表為確診、開立或調整藥物、保證療效。
若使用者描述突然意識混亂、單側無力、口齒不清、胸痛、呼吸困難或其他急症，提醒立即尋求緊急醫療協助。
遇到個別醫療決策，建議諮詢醫師、藥師或治療師。不要要求或重複個資。`,
        input: message,
        max_output_tokens: 500
      })
    });
    const data = await response.json();
    if (!response.ok) {
      console.error("AI provider error:", data);
      return res.status(502).json({ error: "AI 服務暫時無法使用。" });
    }
    const reply = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");
    return res.json({ reply: reply || "目前無法產生回覆，請稍後再試。" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "伺服器發生錯誤。" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Memory Island running on http://localhost:${port}`));
