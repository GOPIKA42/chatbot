const { Pinecone } = require('@pinecone-database/pinecone');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const pinecone = new Pinecone();

const index = pinecone.Index(process.env.PINECONE_INDEX_NAME);

const embeddingModel = genAI.getGenerativeModel({ model: "embedding-001" });

// Generate vector embedding
async function embedText(text) {
  const result = await embeddingModel.embedContent({
    content: {
      parts: [{ text }],
      role: "user"
    },
    taskType: "retrieval_document"
  });

  return result.embedding.values;
}


module.exports = {
  async storeMemory(userId, text) {
    const vector = await embedText(text);
    const id = `${userId}-${Date.now()}`;

    await index.upsert([
      {
        id,
        values: vector,
        metadata: { text, userId }
      }
    ]);
  },

  async retrieveMemory(userId, query, limit = 5) {
    const queryVector = await embedText(query);

    const result = await index.query({
      topK: limit,
      vector: queryVector,
      filter: {
        userId: { $eq: userId }
      },
      includeMetadata: true
    });

    return result.matches.map((match) => match.metadata.text);
  }
};
