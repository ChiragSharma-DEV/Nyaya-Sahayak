import { LegalDocument, CitationMetadata } from '@nyaya/shared';

export function formatCitation(document: LegalDocument): string {
  // Format: Case Name, Citation, Court, Date
  const dateParts = document.date.split('-');
  const formattedDate = `${dateParts[2]}-${getMonthName(parseInt(dateParts[1]))}-${dateParts[0]}`;
  
  return `${document.title}, ${document.citation}, ${document.court}, ${formattedDate}`;
}

function getMonthName(month: number): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[month - 1] || 'Jan';
}

export function extractCitationMetadata(citation: string): CitationMetadata | null {
  // Parse citation format: "AIR 2023 SC 1234" or "2023 SCC 5 123"
  const airPattern = /AIR\s+(\d{4})\s+([A-Z]+)\s+(\d+)/i;
  const sccPattern = /(\d{4})\s+SCC\s+(\d+)\s+(\d+)/i;
  
  let match = citation.match(airPattern);
  if (match) {
    return {
      caseName: 'Unknown',
      citation: citation,
      court: expandCourtCode(match[2]),
      date: `${match[1]}-01-01`,
    };
  }
  
  match = citation.match(sccPattern);
  if (match) {
    return {
      caseName: 'Unknown',
      citation: citation,
      court: 'Supreme Court',
      date: `${match[1]}-01-01`,
    };
  }
  
  return null;
}

function expandCourtCode(code: string): string {
  const courts: { [key: string]: string } = {
    'SC': 'Supreme Court',
    'HC': 'High Court',
    'Del': 'Delhi High Court',
    'Bom': 'Bombay High Court',
    'Cal': 'Calcutta High Court',
    'Mad': 'Madras High Court',
  };
  return courts[code] || code;
}

export function verifyCitationFormat(citation: string): boolean {
  const airPattern = /AIR\s+\d{4}\s+[A-Z]+\s+\d+/i;
  const sccPattern = /\d{4}\s+SCC\s+\d+\s+\d+/i;
  const crpcPattern = /Section\s+\d+\s+CrPC/i;
  const ipcPattern = /Section\s+\d+\s+IPC/i;
  
  return airPattern.test(citation) || 
         sccPattern.test(citation) || 
         crpcPattern.test(citation) || 
         ipcPattern.test(citation);
}

export function generateBluebookCitation(document: LegalDocument): string {
  // Simplified Bluebook format for Indian cases
  return `${document.title}, ${document.citation} (${document.court} ${document.date.split('-')[0]})`;
}
