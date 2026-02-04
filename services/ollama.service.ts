import { spawn, execSync } from 'node:child_process';
import { Ollama } from 'ollama';

export class OllamaService {
  private model: string;
  private port: string = '11434';
  private ollama: Ollama;

  constructor(model: string = 'llama3.1') {
    this.model = model;
    this.ollama = new Ollama({ host: `http://localhost:${this.port}` });
  }

  async initialize() {
    console.log('🚀 Starting Ollama initialization...');

    // 1. Check if ollama is installed in the system
    try {
      execSync('ollama --version', { stdio: 'ignore' });
    } catch {
      throw new Error('Critical error: "ollama" command not found. Install it from ollama.com');
    }

    // 2. Check if server is running, start it if not
    const isRunning = await this.isServerRunning();
    if (!isRunning) {
      await this.startServer();
    } else {
      console.log('✅ Ollama server is already running.');
    }

    // 3. Ensure the model is downloaded
    console.log(`📦 Checking model ${this.model}...`);
    await this.ollama.pull({ model: this.model });
    console.log('✅ Model is ready.');
  }

  private async isServerRunning(): Promise<boolean> {
    try {
      const response = await fetch(`http://localhost:${this.port}/api/tags`);
      return response.ok;
    } catch {
      return false;
    }
  }

  private async startServer(): Promise<void> {
    console.log('🔌 Server is sleeping. Starting Ollama serve...');
    
    // Start the process detached from the main thread
    const server = spawn('ollama', ['serve'], {
      detached: true,
      stdio: 'ignore'
    });

    // Detach the server so Node.js doesn't wait for it to finish
    server.unref();

    for (let i = 0; i < 10; i++) {
      if (await this.isServerRunning()) {
        console.log('✅ Server started successfully.');
        return;
      }
      await new Promise(res => setTimeout(res, 1000));
    }
    
    throw new Error('Failed to start Ollama server within 10 seconds.');
  }


  async askJudge(question: string, modelAnswer: string) {
    const prompt = `
      Act as a strict examiner.
      Question: "${question}"
      Model answer: "${modelAnswer}"
      
      Rate the answer on a scale from 1 to 10 and provide justification.
      Return JSON: {"score": number, "reason": "string"}
    `;

    const response = await this.ollama.chat({
      model: this.model,
      messages: [{ role: 'user', content: prompt }],
      format: 'json',
      options: { temperature: 0 }
    });

    return JSON.parse(response.message.content);
  }

async evaluate(criteria: string, input: string, output: string) {
  const prompt = `
    You are a specialized QA Auditor.
    Critique the following output based ONLY on these criteria: ${criteria}
    
    User Input: "${input}"
    Model Output: "${output}"

    Score the answer on a scale from 1 to 10.
    Return strictly JSON: {"score": number, "passed": boolean, "reason": "string"}
  `;

  const response = await this.ollama.chat({
    model: this.model,
    messages: [{ role: 'user', content: prompt }],
    format: 'json',
    options: { temperature: 0 }
  });

  return JSON.parse(response.message.content);
}
}