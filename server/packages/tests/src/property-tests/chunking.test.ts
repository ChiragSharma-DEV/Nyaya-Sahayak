import * as fc from 'fast-check';
import { chunkText, preserveContext } from '@nyaya/shared';

describe('Text Chunking Properties', () => {
  test('Property: Chunks maintain order', () => {
    fc.assert(
      fc.property(fc.lorem({ maxCount: 1000 }), fc.uuid(), (text, docId) => {
        const chunks = chunkText(text, docId);
        
        for (let i = 1; i < chunks.length; i++) {
          expect(chunks[i].startOffset).toBeGreaterThanOrEqual(chunks[i - 1].startOffset);
        }
      })
    );
  });

  test('Property: All chunks belong to same document', () => {
    fc.assert(
      fc.property(fc.lorem({ maxCount: 1000 }), fc.uuid(), (text, docId) => {
        const chunks = chunkText(text, docId);
        
        chunks.forEach(chunk => {
          expect(chunk.documentId).toBe(docId);
        });
      })
    );
  });

  test('Property: Chunk text is not empty', () => {
    fc.assert(
      fc.property(fc.lorem({ maxCount: 1000 }), fc.uuid(), (text, docId) => {
        if (text.trim().length === 0) return true;
        
        const chunks = chunkText(text, docId);
        
        chunks.forEach(chunk => {
          expect(chunk.text.trim().length).toBeGreaterThan(0);
        });
      })
    );
  });

  test('Property: Chunk IDs are unique', () => {
    fc.assert(
      fc.property(fc.lorem({ maxCount: 1000 }), fc.uuid(), (text, docId) => {
        const chunks = chunkText(text, docId);
        const ids = chunks.map(c => c.chunkId);
        const uniqueIds = new Set(ids);
        
        expect(uniqueIds.size).toBe(ids.length);
      })
    );
  });

  test('Property: End offset is greater than start offset', () => {
    fc.assert(
      fc.property(fc.lorem({ maxCount: 1000 }), fc.uuid(), (text, docId) => {
        const chunks = chunkText(text, docId);
        
        chunks.forEach(chunk => {
          expect(chunk.endOffset).toBeGreaterThanOrEqual(chunk.startOffset);
        });
      })
    );
  });
});
