# Ollama as a Judge

A TypeScript service that uses Ollama to evaluate and score model answers as a strict examiner. This tool leverages local LLMs to provide unbiased evaluation on a 1-10 scale with detailed reasoning.

## Features

- **Automatic Ollama Setup**: Checks for Ollama installation, starts the server if needed, and downloads the required model
- **Local LLM Evaluation**: Uses local language models for unbiased answer scoring
- **Structured Responses**: Returns evaluation scores and reasoning in JSON format
- **Easy Integration**: Simple service class for integration into your projects

## Prerequisites

Before using this service, you need to install Ollama from [ollama.com/download](https://ollama.com/download).

Ollama provides fast, easy setup of local language models on any system.

## Installation

1. Install Ollama from [ollama.com/download](https://ollama.com/download)
2. Clone this repository:
   ```bash
   git clone <repository-url>
   cd ollama-as-a-judge
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Basic Example

```typescript
import { OllamaService } from './services/ollama.service';

const judge = new OllamaService('llama3.1');

// Initialize the service (checks installation, starts server, downloads model)
await judge.initialize();

// Ask the judge to evaluate an answer
const evaluation = await judge.askJudge(
  'What is the capital of France?',
  'The capital of France is Paris.'
);

console.log(evaluation);
// Output: { score: 10, reason: 'Correct and concise answer.' }
```

## API Documentation

### OllamaService

#### Constructor

```typescript
constructor(model: string = 'llama3.1')
```

- **model**: The name of the Ollama model to use (default: 'llama3.1')

#### Methods

##### `initialize(): Promise<void>`

Performs full initialization:
1. Checks if Ollama is installed
2. Starts the Ollama server if it's not already running
3. Downloads/verifies the specified model

Throws an error if Ollama is not installed or setup fails.

##### `askJudge(question: string, modelAnswer: string): Promise<{score: number, reason: string}>`

Evaluates a model's answer to a question.

**Parameters:**
- `question`: The question being asked
- `modelAnswer`: The model's answer to evaluate

**Returns:** An object containing:
- `score`: Numeric score from 1-10
- `reason`: Detailed justification for the score

**Example:**
```typescript
const result = await judge.askJudge(
  'Explain photosynthesis',
  'Photosynthesis is the process where plants convert light into chemical energy.'
);
console.log(`Score: ${result.score}/10`);
console.log(`Reason: ${result.reason}`);
```

## Running Tests

```bash
npm test
```

## Configuration

The service connects to Ollama on `http://localhost:11434` by default. The port can be modified by changing the `port` property in the service class if needed.