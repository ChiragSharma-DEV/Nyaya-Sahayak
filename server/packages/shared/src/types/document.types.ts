export interface DocumentMetadata {
  documentId: string;
  fileName: string;
  fileType: 'pdf' | 'image' | 'docx';
  fileSize: number;
  uploadedBy: string;
  uploadedAt: string;
  s3Key: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  pageCount?: number;
}

export interface ExtractedText {
  documentId: string;
  fullText: string;
  pages: PageContent[];
  extractedAt: string;
}

export interface PageContent {
  pageNumber: number;
  text: string;
  tables?: TableData[];
  forms?: FormData[];
}

export interface TableData {
  rows: string[][];
  headers?: string[];
}

export interface FormData {
  key: string;
  value: string;
}

export interface DocumentChunk {
  chunkId: string;
  documentId: string;
  text: string;
  pageNumber: number;
  startOffset: number;
  endOffset: number;
  embedding?: number[];
}
