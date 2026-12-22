import { Contradiction, Statement } from '@nyaya/shared';

export interface FactualClaim {
  text: string;
  type: 'timestamp' | 'location' | 'description' | 'identity' | 'sequence';
  value: string;
  context: string;
  pageNumber: number;
  documentId: string;
}

export interface ContradictionCandidate {
  statement1: Statement;
  statement2: Statement;
  type: 'timestamp' | 'location' | 'description' | 'identity' | 'sequence';
  confidence: number;
}

export function extractFactualClaims(text: string, documentId: string, pageNumber: number): FactualClaim[] {
  const claims: FactualClaim[] = [];

  // Extract timestamps (e.g., "10:00 AM", "2:00 PM", "15:30")
  const timeRegex = /\b(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?|\d{2}:\d{2})\b/g;
  let match;
  while ((match = timeRegex.exec(text)) !== null) {
    claims.push({
      text: match[0],
      type: 'timestamp',
      value: match[0],
      context: text.substring(Math.max(0, match.index - 50), Math.min(text.length, match.index + 50)),
      pageNumber,
      documentId,
    });
  }

  // Extract locations (simple pattern matching)
  const locationKeywords = ['at', 'in', 'near', 'outside', 'inside'];
  locationKeywords.forEach(keyword => {
    const regex = new RegExp(`${keyword}\\s+([A-Z][a-zA-Z\\s]{2,30})`, 'g');
    while ((match = regex.exec(text)) !== null) {
      claims.push({
        text: match[1],
        type: 'location',
        value: match[1],
        context: text.substring(Math.max(0, match.index - 50), Math.min(text.length, match.index + 50)),
        pageNumber,
        documentId,
      });
    }
  });

  return claims;
}

export function compareStatements(
  claims1: FactualClaim[],
  claims2: FactualClaim[]
): ContradictionCandidate[] {
  const candidates: ContradictionCandidate[] = [];

  for (const claim1 of claims1) {
    for (const claim2 of claims2) {
      if (claim1.type === claim2.type && claim1.value !== claim2.value) {
        const confidence = calculateConfidence(claim1, claim2);
        
        if (confidence > 0.5) {
          candidates.push({
            statement1: {
              text: claim1.text,
              documentId: claim1.documentId,
              pageNumber: claim1.pageNumber,
              context: claim1.context,
            },
            statement2: {
              text: claim2.text,
              documentId: claim2.documentId,
              pageNumber: claim2.pageNumber,
              context: claim2.context,
            },
            type: claim1.type,
            confidence,
          });
        }
      }
    }
  }

  return candidates;
}

function calculateConfidence(claim1: FactualClaim, claim2: FactualClaim): number {
  // Simple confidence calculation based on context similarity
  const contextSimilarity = calculateSimilarity(claim1.context, claim2.context);
  return contextSimilarity > 0.3 ? 0.8 : 0.6;
}

function calculateSimilarity(text1: string, text2: string): number {
  const words1 = text1.toLowerCase().split(/\s+/);
  const words2 = text2.toLowerCase().split(/\s+/);
  const commonWords = words1.filter(word => words2.includes(word));
  return commonWords.length / Math.max(words1.length, words2.length);
}

export function categorizeSeverity(
  contradiction: ContradictionCandidate
): 'critical' | 'moderate' | 'minor' {
  if (contradiction.type === 'timestamp' || contradiction.type === 'identity') {
    return contradiction.confidence > 0.8 ? 'critical' : 'moderate';
  }
  if (contradiction.type === 'location') {
    return contradiction.confidence > 0.8 ? 'moderate' : 'minor';
  }
  return 'minor';
}
