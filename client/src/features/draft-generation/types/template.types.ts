export interface TemplateField {
    id: string;
    label: string;
    type: 'text' | 'textarea' | 'date' | 'select' | 'number';
    required: boolean;
    options?: string[]; // For select fields
    placeholder?: string;
}

export interface DocumentTemplate {
    id: string;
    name: string;
    description: string;
    category: 'Criminal' | 'Civil' | 'Family' | 'Corporate' | 'General';
    icon?: string;
    requiredFields: TemplateField[];
    previewText?: string;
}

// Pre-defined templates for the MVP
export const AVAILABLE_TEMPLATES: DocumentTemplate[] = [
    {
        id: 'bail-application',
        name: 'Bail Application',
        description: 'Application for regular bail under CrPC/BNSS.',
        category: 'Criminal',
        icon: 'Gavel',
        previewText: 'IN THE COURT OF [COURT_NAME]\nBail Application No. [NUMBER]\n\nApplicant: [APPLICANT_NAME]\nRespondent: [RESPONDENT_NAME]',
        requiredFields: [
            { id: 'courtName', label: 'Court Name', type: 'text', required: true },
            { id: 'applicantName', label: 'Applicant Name', type: 'text', required: true },
            { id: 'firNumber', label: 'FIR Number', type: 'text', required: true },
            { id: 'policeStation', label: 'Police Station', type: 'text', required: true },
            { id: 'offences', label: 'Offences/Sections', type: 'text', required: true }
        ]
    },
    {
        id: 'writ-petition',
        name: 'Writ Petition',
        description: 'Writ Petition under Article 226 or 32 of the Constitution.',
        category: 'Civil',
        icon: 'Article',
        previewText: 'IN THE HIGH COURT OF [STATE]\nWrit Petition No. [NUMBER]\n\nPetitioner: [PETITIONER_NAME]\nRespondent: [RESPONDENT_NAME]',
        requiredFields: [
            { id: 'courtName', label: 'High Court Name', type: 'text', required: true },
            { id: 'petitionerName', label: 'Petitioner Name', type: 'text', required: true },
            { id: 'respondentName', label: 'Respondent Name', type: 'text', required: true },
            { id: 'reliefSought', label: 'Relief Sought', type: 'textarea', required: true }
        ]
    },
    {
        id: 'legal-notice',
        name: 'Legal Notice',
        description: 'Formal legal notice for recovery of dues or breach of contract.',
        category: 'Civil',
        icon: 'Assignment',
        previewText: 'Registered A.D.\n\nTo,\n[RECIPIENT_NAME]\n[ADDRESS]\n\nSubject: Legal Notice for [SUBJECT_MATTER]',
        requiredFields: [
            { id: 'recipientName', label: 'Recipient Name', type: 'text', required: true },
            { id: 'recipientAddress', label: 'Recipient Address', type: 'textarea', required: true },
            { id: 'clientName', label: 'Client Name', type: 'text', required: true },
            { id: 'subjectMatter', label: 'Subject Matter', type: 'text', required: true },
            { id: 'noticeDetails', label: 'Details of Claim/Breach', type: 'textarea', required: true }
        ]
    },
    {
        id: 'affidavit',
        name: 'General Affidavit',
        description: 'A sworn statement of facts for general legal purposes.',
        category: 'General',
        icon: 'HistoryEdu',
        previewText: 'AFFIDAVIT\n\nI, [NAME], aged about [AGE] years, resident of [ADDRESS], do hereby solemnly affirm and declare as under...',
        requiredFields: [
            { id: 'deponentName', label: 'Deponent Name', type: 'text', required: true },
            { id: 'deponentAge', label: 'Age', type: 'number', required: true },
            { id: 'deponentAddress', label: 'Address', type: 'textarea', required: true },
            { id: 'statementOfFacts', label: 'Statement of Facts', type: 'textarea', required: true }
        ]
    }
];
