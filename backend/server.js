console.log("=== server.js is running ===");

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const memoryService = require("./memoryService"); // <-- add this

dotenv.config();
console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY);

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post("/api/chat", async (req, res) => {
  try {
    const { message, userId = "default-user" } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Retrieve memories first (no change here)
    const memories = await memoryService.retrieveMemory(userId, message, 5);

    // Build prompt using memories
    const prompt = `
You are a friendly assistant.
Relevant past facts about the user:
${memories.join("\n")}

Current conversation:
User: ${message}
Assistant:
`;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Generate content with the prompt
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const aiResponse = result.response.text();

    // Store the message for memory
    await memoryService.storeMemory(userId, message);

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
