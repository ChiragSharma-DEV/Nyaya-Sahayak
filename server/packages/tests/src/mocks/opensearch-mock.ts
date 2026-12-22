export interface OpenSearchDocument {
  _id: string;
  _source: any;
  _score?: number;
}

export class MockOpenSearchClient {
  private indexes: Map<string, OpenSearchDocument[]> = new Map();

  async index(params: { index: string; id?: string; body: any }): Promise<{ result: string; _id: string }> {
    if (!this.indexes.has(params.index)) {
      this.indexes.set(params.index, []);
    }
    
    const docs = this.indexes.get(params.index)!;
    const id = params.id || this.generateId();
    
    const existingIndex = docs.findIndex(doc => doc._id === id);
    if (existingIndex >= 0) {
      docs[existingIndex] = { _id: id, _source: params.body };
    } else {
      docs.push({ _id: id, _source: params.body });
    }
    
    return { result: 'created', _id: id };
  }

  async search(params: { index: string; body: any }): Promise<{ hits: { hits: OpenSearchDocument[]; total: { value: number } } }> {
    const docs = this.indexes.get(params.index) || [];
    
    // Simple mock search - return all docs with random scores
    const hits = docs.map(doc => ({
      ...doc,
      _score: Math.random(),
    })).sort((a, b) => (b._score || 0) - (a._score || 0));
    
    const size = params.body?.size || 10;
    const from = params.body?.from || 0;
    
    return {
      hits: {
        hits: hits.slice(from, from + size),
        total: { value: docs.length },
      },
    };
  }

  async get(params: { index: string; id: string }): Promise<{ _source: any }> {
    const docs = this.indexes.get(params.index) || [];
    const doc = docs.find(d => d._id === params.id);
    
    if (!doc) {
      throw new Error('Document not found');
    }
    
    return { _source: doc._source };
  }

  async delete(params: { index: string; id: string }): Promise<{ result: string }> {
    const docs = this.indexes.get(params.index);
    if (docs) {
      const index = docs.findIndex(d => d._id === params.id);
      if (index >= 0) {
        docs.splice(index, 1);
      }
    }
    return { result: 'deleted' };
  }

  async bulk(params: { body: any[] }): Promise<{ errors: boolean; items: any[] }> {
    const items: any[] = [];
    
    for (let i = 0; i < params.body.length; i += 2) {
      const action = params.body[i];
      const document = params.body[i + 1];
      
      if (action.index) {
        const result = await this.index({
          index: action.index._index,
          id: action.index._id,
          body: document,
        });
        items.push({ index: { _id: result._id, result: result.result } });
      }
    }
    
    return { errors: false, items };
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }

  clear(): void {
    this.indexes.clear();
  }

  createIndex(indexName: string): void {
    if (!this.indexes.has(indexName)) {
      this.indexes.set(indexName, []);
    }
  }
}
