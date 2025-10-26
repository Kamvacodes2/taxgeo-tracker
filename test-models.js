// test-models.js - Quick script to test different model names
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI("AIzaSyDSKQuJgZJM13f3PnvpEqZjOxVXDx80OYA");

async function testModel(modelName) {
  try {
    console.log(`\nTrying model: ${modelName}`);
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent("Say hello");
    const response = await result.response;
    console.log(`✓ ${modelName} works!`);
    return true;
  } catch (error) {
    console.log(`✗ ${modelName} failed: ${error.message.split('\n')[0]}`);
    return false;
  }
}

async function testAllModels() {
  const modelsToTry = [
    "gemini-1.5-flash-8b",
    "gemini-2.0-flash-exp",
    "gemini-exp-1206",
  ];

  console.log("Testing available models with your API key...");

  for (const modelName of modelsToTry) {
    await testModel(modelName);
  }
}

testAllModels();
