const { GoogleGenerativeAI } = require('@google/generative-ai');
const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const embeddingModel = client.getGenerativeModel({ model: "embedding-001" });

module.exports = {
  async embed(text) {
    const result = await embeddingModel.embedContent(text);
    return result.embedding.values;
  }
};
