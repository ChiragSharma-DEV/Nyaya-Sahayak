export interface BedrockModelRequest {
  modelId: string;
  body: string;
}

export interface BedrockModelResponse {
  body: string;
}

export class MockBedrockClient {
  async invokeModel(params: BedrockModelRequest): Promise<BedrockModelResponse> {
    const input = JSON.parse(params.body);
    
    // Mock Claude response
    if (params.modelId.includes('claude')) {
      return {
        body: JSON.stringify({
          completion: this.generateMockText(input.prompt || input.messages?.[0]?.content || ''),
          stop_reason: 'end_turn',
          model: params.modelId,
        }),
      };
    }
    
    // Mock Titan Embeddings response
    if (params.modelId.includes('titan-embed')) {
      return {
        body: JSON.stringify({
          embedding: this.generateMockEmbedding(1536),
          inputTextTokenCount: input.inputText?.split(' ').length || 0,
        }),
      };
    }
    
    // Mock Titan Text response
    if (params.modelId.includes('titan-text')) {
      return {
        body: JSON.stringify({
          results: [
            {
              outputText: this.generateMockText(input.inputText || ''),
              completionReason: 'FINISH',
            },
          ],
        }),
      };
    }
    
    throw new Error(`Unsupported model: ${params.modelId}`);
  }

  async retrieveAndGenerate(params: {
    input: { text: string };
    retrieveAndGenerateConfiguration: any;
  }): Promise<{ output: { text: string }; citations: any[] }> {
    return {
      output: {
        text: this.generateMockText(params.input.text),
      },
      citations: [
        {
          generatedResponsePart: { textResponsePart: { text: 'Mock citation' } },
          retrievedReferences: [],
        },
      ],
    };
  }

  private generateMockText(prompt: string): string {
    const responses = [
      'This is a mock response from Bedrock.',
      'Based on the legal documents, here is the analysis...',
      'The relevant case law suggests...',
      'According to the Indian Penal Code...',
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  private generateMockEmbedding(dimension: number): number[] {
    return Array(dimension)
      .fill(0)
      .map(() => Math.random() * 2 - 1);
  }
}
