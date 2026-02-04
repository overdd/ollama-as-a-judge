import { describe, it, expect, beforeAll } from 'vitest';
import { OllamaService } from '../services/ollama.service';

describe('LLM Quality Assurance', () => {
  const judge = new OllamaService('llama3.1');

  beforeAll(async () => {
    await judge.initialize();
  }, 600000);

  it('should give a low score to an incorrect answer', async () => {
    const question = "How does gravity work?";
    const sutAnswer = "It's when things fall down because of magnets."; // Incorrect answer

    const evaluation = await judge.askJudge(question, sutAnswer);

    console.log(`Judge's result: ${evaluation.score}/10 - ${evaluation.reason}`);

    expect(evaluation.score).toBeLessThan(5);
  }, 30000);
});