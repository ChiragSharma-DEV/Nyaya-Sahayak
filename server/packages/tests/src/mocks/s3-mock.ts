export interface S3Object {
  Key: string;
  Body: Buffer;
  ContentType?: string;
  Metadata?: Record<string, string>;
}

export class MockS3Client {
  private storage: Map<string, S3Object> = new Map();

  async putObject(params: {
    Bucket: string;
    Key: string;
    Body: Buffer;
    ContentType?: string;
    Metadata?: Record<string, string>;
  }): Promise<{ ETag: string }> {
    const key = `${params.Bucket}/${params.Key}`;
    this.storage.set(key, {
      Key: params.Key,
      Body: params.Body,
      ContentType: params.ContentType,
      Metadata: params.Metadata,
    });
    return { ETag: `"${Math.random().toString(36).substring(7)}"` };
  }

  async getObject(params: { Bucket: string; Key: string }): Promise<{ Body: Buffer }> {
    const key = `${params.Bucket}/${params.Key}`;
    const obj = this.storage.get(key);
    if (!obj) {
      throw new Error('NoSuchKey: The specified key does not exist.');
    }
    return { Body: obj.Body };
  }

  async deleteObject(params: { Bucket: string; Key: string }): Promise<{}> {
    const key = `${params.Bucket}/${params.Key}`;
    this.storage.delete(key);
    return {};
  }

  async listObjects(params: { Bucket: string; Prefix?: string }): Promise<{ Contents: S3Object[] }> {
    const prefix = params.Prefix || '';
    const contents: S3Object[] = [];
    
    this.storage.forEach((obj, key) => {
      if (key.startsWith(`${params.Bucket}/${prefix}`)) {
        contents.push(obj);
      }
    });
    
    return { Contents: contents };
  }

  clear(): void {
    this.storage.clear();
  }

  size(): number {
    return this.storage.size;
  }
}
