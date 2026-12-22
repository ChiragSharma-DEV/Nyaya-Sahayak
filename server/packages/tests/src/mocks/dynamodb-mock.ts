export interface DynamoDBItem {
  [key: string]: any;
}

export class MockDynamoDBClient {
  private tables: Map<string, Map<string, DynamoDBItem>> = new Map();

  async putItem(params: { TableName: string; Item: DynamoDBItem }): Promise<{}> {
    if (!this.tables.has(params.TableName)) {
      this.tables.set(params.TableName, new Map());
    }
    
    const table = this.tables.get(params.TableName)!;
    const key = this.generateKey(params.Item);
    table.set(key, { ...params.Item });
    
    return {};
  }

  async getItem(params: { TableName: string; Key: DynamoDBItem }): Promise<{ Item?: DynamoDBItem }> {
    const table = this.tables.get(params.TableName);
    if (!table) {
      return { Item: undefined };
    }
    
    const key = this.generateKey(params.Key);
    const item = table.get(key);
    
    return { Item: item ? { ...item } : undefined };
  }

  async updateItem(params: {
    TableName: string;
    Key: DynamoDBItem;
    UpdateExpression: string;
    ExpressionAttributeValues?: Record<string, any>;
  }): Promise<{}> {
    const table = this.tables.get(params.TableName);
    if (!table) {
      throw new Error('ResourceNotFoundException: Table not found');
    }
    
    const key = this.generateKey(params.Key);
    const item = table.get(key);
    
    if (item && params.ExpressionAttributeValues) {
      Object.assign(item, params.ExpressionAttributeValues);
    }
    
    return {};
  }

  async deleteItem(params: { TableName: string; Key: DynamoDBItem }): Promise<{}> {
    const table = this.tables.get(params.TableName);
    if (table) {
      const key = this.generateKey(params.Key);
      table.delete(key);
    }
    return {};
  }

  async query(params: {
    TableName: string;
    KeyConditionExpression?: string;
    FilterExpression?: string;
    Limit?: number;
  }): Promise<{ Items: DynamoDBItem[] }> {
    const table = this.tables.get(params.TableName);
    if (!table) {
      return { Items: [] };
    }
    
    const items = Array.from(table.values());
    const limit = params.Limit || items.length;
    
    return { Items: items.slice(0, limit) };
  }

  async scan(params: { TableName: string; Limit?: number }): Promise<{ Items: DynamoDBItem[] }> {
    const table = this.tables.get(params.TableName);
    if (!table) {
      return { Items: [] };
    }
    
    const items = Array.from(table.values());
    const limit = params.Limit || items.length;
    
    return { Items: items.slice(0, limit) };
  }

  private generateKey(item: DynamoDBItem): string {
    return JSON.stringify(item);
  }

  clear(): void {
    this.tables.clear();
  }

  createTable(tableName: string): void {
    if (!this.tables.has(tableName)) {
      this.tables.set(tableName, new Map());
    }
  }
}
