const memoryService = require('./services/memoryService');

app.post('/api/chat', async (req, res) => {
  const { message, userId = "default-user" } = req.body;

  try {
    // 🔹 Retrieve relevant memories
    const memories = await memoryService.retrieveMemory(userId, message, 5);

    // 🔹 Construct prompt with memory
    const prompt = `
    You are a friendly assistant.
    Relevant past facts about the user:
    ${memories.join('\n')}

    Current conversation:
    User: ${message}
    Assistant:
    `;

    // 🔹 Call Gemini
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    const result = await model.generateContent(prompt);

    const reply = result.response.text();

    // 🔹 Store the new user input as memory
    await memoryService.storeMemory(userId, message);

    res.json({ message: reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error generating response." });
  }
});
