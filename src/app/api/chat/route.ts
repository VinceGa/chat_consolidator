import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: Request) {
    try {
        const { prompt, modelId } = await req.json();

        if (!prompt || !modelId) {
            return NextResponse.json(
                { error: 'Prompt and modelId are required' },
                { status: 400 }
            );
        }

        let content = '';

        switch (modelId) {
            case 'gpt': {
                const openai = new OpenAI({
                    apiKey: process.env.OPENAI_API_KEY,
                });
                const completion = await openai.chat.completions.create({
                    messages: [{ role: 'user', content: prompt }],
                    model: 'gpt-4o',
                });
                content = completion.choices[0]?.message?.content || '';
                break;
            }

            case 'gemini': {
                const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || '');
                const model = genAI.getGenerativeModel({ model: 'gemini-3-pro-preview' });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                content = response.text();
                break;
            }

            case 'claude': {
                const anthropic = new Anthropic({
                    apiKey: process.env.ANTHROPIC_API_KEY,
                });
                const message = await anthropic.messages.create({
                    model: 'claude-3-5-sonnet-20240620',
                    max_tokens: 1024,
                    messages: [{ role: 'user', content: prompt }],
                });
                // Handle ContentBlock[]
                if (message.content[0].type === 'text') {
                    content = message.content[0].text;
                } else {
                    content = 'Received non-text response';
                }
                break;
            }

            case 'deepseek': {
                const deepseek = new OpenAI({
                    baseURL: 'https://api.deepseek.com',
                    apiKey: process.env.DEEPSEEK_API_KEY,
                });
                const completion = await deepseek.chat.completions.create({
                    messages: [{ role: 'user', content: prompt }],
                    model: 'deepseek-chat',
                });
                content = completion.choices[0]?.message?.content || '';
                break;
            }

            default:
                return NextResponse.json(
                    { error: 'Invalid model ID' },
                    { status: 400 }
                );
        }

        return NextResponse.json({ content });
    } catch (error: any) {
        console.error(`Error processing ${req.url}:`, error);
        return NextResponse.json(
            { error: error.message || 'Internal Server Error' },
            { status: 500 }
        );
    }
}
