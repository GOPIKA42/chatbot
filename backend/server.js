console.log("=== server.js is running ===");

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Load env variables early
dotenv.config();
console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY);


const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Use structured input for Gemini
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: message }] }]
    });

    const aiResponse = result.response.text();

    res.json({ message: aiResponse });
  } catch (error) {
    console.error("Error generating content:", error);
    res.status(500).json({
      error: "An error occurred while processing your request",
      details: error.message || "Unknown error",
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
