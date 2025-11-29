import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';

// Read .env.local manually since we are running this with node directly
const envPath = path.join(process.cwd(), '.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');
const apiKeyMatch = envContent.match(/GOOGLE_GENERATIVE_AI_API_KEY=(.*)/);
const apiKey = apiKeyMatch ? apiKeyMatch[1].trim() : null;

if (!apiKey) {
    console.error('Could not find GOOGLE_GENERATIVE_AI_API_KEY in .env.local');
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
    try {
        // For v1beta, we can't easily list models via the SDK in a simple way without using the model manager which might not be exposed in the same way in all versions.
        // Actually, the SDK doesn't have a direct listModels method on the main entry point in older versions, but let's check if we can just try a generation with a known safe model.

        // Let's try to list models if possible, or just test a few common ones.
        console.log('Testing common model names...');

        const modelsToTest = [
            'gemini-1.5-flash',
            'gemini-1.5-flash-001',
            'gemini-1.5-pro',
            'gemini-pro',
            'gemini-1.0-pro'
        ];

        for (const modelName of modelsToTest) {
            console.log(`Testing ${modelName}...`);
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent('Hello');
                const response = await result.response;
                console.log(`SUCCESS: ${modelName} worked! Response: ${response.text()}`);
                return; // Found one that works
            } catch (error) {
                console.log(`FAILED: ${modelName} - ${error.message}`);
            }
        }

        console.log('All common models failed.');

    } catch (error) {
        console.error('Error:', error);
    }
}

listModels();
