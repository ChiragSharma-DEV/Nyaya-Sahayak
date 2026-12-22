import * as fc from 'fast-check';
import { DocumentMetadata, DocumentChunk, ContradictionReport, SearchQuery } from '@nyaya/shared';

export const documentMetadataArb = fc.record({
  documentId: fc.uuid(),
  fileName: fc.string({ minLength: 1, maxLength: 255 }).map(s => s + '.pdf'),
  fileType: fc.constantFrom('pdf', 'image', 'docx') as fc.Arbitrary<'pdf' | 'image' | 'docx'>,
  fileSize: fc.integer({ min: 1, max: 100 * 1024 * 1024 }),
  uploadedBy: fc.uuid(),
  uploadedAt: fc.date().map(d => d.toISOString()),
  s3Key: fc.string({ minLength: 10, maxLength: 100 }),
  status: fc.constantFrom('pending', 'processing', 'completed', 'failed') as fc.Arbitrary<'pending' | 'processing' | 'completed' | 'failed'>,
  pageCount: fc.option(fc.integer({ min: 1, max: 1000 })),
});

export const textChunkArb = fc.record({
  chunkId: fc.uuid(),
  documentId: fc.uuid(),
  text: fc.lorem({ maxCount: 100 }),
  pageNumber: fc.integer({ min: 1, max: 100 }),
  startOffset: fc.integer({ min: 0, max: 10000 }),
  endOffset: fc.integer({ min: 0, max: 10000 }),
});

export const searchQueryArb = fc.record({
  query: fc.string({ minLength: 3, maxLength: 200 }),
  limit: fc.option(fc.integer({ min: 1, max: 100 })),
  offset: fc.option(fc.integer({ min: 0, max: 1000 })),
});

export const emailArb = fc.emailAddress();

export const fileNameArb = fc.oneof(
  fc.constant('.pdf'),
  fc.constant('.jpg'),
  fc.constant('.jpeg'),
  fc.constant('.png'),
  fc.constant('.docx')
).map(ext => `document${ext}`);
