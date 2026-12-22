import { DocumentChunk } from '../types';

export interface TextChunk {
  chunkId: string;
  text: string;
  pageNumber: number;
  startOffset: number;
  endOffset: number;
}

export function chunkText(
  text: string,
  documentId: string,
  pageNumber: number = 1,
  chunkSize: number = 1000,
  overlap: number = 200
): DocumentChunk[] {
  const chunks: DocumentChunk[] = [];
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  
  let currentChunk = '';
  let startOffset = 0;
  let chunkIndex = 0;

  for (const sentence of sentences) {
    if (currentChunk.length + sentence.length > chunkSize && currentChunk.length > 0) {
      chunks.push({
        chunkId: `${documentId}-${pageNumber}-${chunkIndex}`,
        documentId,
        text: currentChunk.trim(),
        pageNumber,
        startOffset,
        endOffset: startOffset + currentChunk.length,
      });

      const overlapText = currentChunk.slice(-overlap);
      currentChunk = overlapText + sentence;
      startOffset += currentChunk.length - overlapText.length - sentence.length;
      chunkIndex++;
    } else {
      currentChunk += sentence;
    }
  }

  if (currentChunk.trim().length > 0) {
    chunks.push({
      chunkId: `${documentId}-${pageNumber}-${chunkIndex}`,
      documentId,
      text: currentChunk.trim(),
      pageNumber,
      startOffset,
      endOffset: startOffset + currentChunk.length,
    });
  }

  return chunks;
}

export function preserveContext(chunks: DocumentChunk[], contextWindow: number = 2): DocumentChunk[] {
  return chunks.map((chunk, index) => {
    const prevChunks = chunks.slice(Math.max(0, index - contextWindow), index);
    const nextChunks = chunks.slice(index + 1, Math.min(chunks.length, index + contextWindow + 1));
    
    const contextBefore = prevChunks.map(c => c.text).join(' ').slice(-100);
    const contextAfter = nextChunks.map(c => c.text).join(' ').slice(0, 100);
    
    return {
      ...chunk,
      text: `${contextBefore} ${chunk.text} ${contextAfter}`.trim(),
    };
  });
}
