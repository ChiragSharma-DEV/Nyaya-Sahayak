export interface Precedent {
    id: string;
    title: string;
    court: string;
    date: string;
    summary: string;
    relevanceScore?: number;
    url?: string;
}

export const MOCK_PRECEDENTS: Precedent[] = [
    {
        id: 'prec-1',
        title: 'State of Maharashtra vs. XYZ (2020)',
        court: 'Supreme Court of India',
        date: '2020-05-12',
        summary: 'The court held that in cases involving economic offences, the gravity of the offence must be considered while granting bail. However, bail should not be denied solely as a punitive measure when the investigation is complete.',
        relevanceScore: 0.95
    },
    {
        id: 'prec-2',
        title: 'ABC Corporation Ltd vs. PQR Pvt Ltd (2018)',
        court: 'Delhi High Court',
        date: '2018-11-20',
        summary: 'A definitive ruling on the recovery of dues under commercial contracts. The court emphasized the need for a valid and serving legal notice prior to the initiation of recovery proceedings.',
        relevanceScore: 0.88,
        url: 'https://example-cases.in/abc-corp-v-pqr'
    },
    {
        id: 'prec-3',
        title: 'Ramesh Kumar vs. State of UP (2021)',
        court: 'Allahabad High Court',
        date: '2021-02-15',
        summary: 'The court ruled that inordinate delay in concluding trials amounts to a violation of Article 21, establishing grounds for regular bail even in serious offenses.',
        relevanceScore: 0.92
    },
    {
        id: 'prec-4',
        title: 'Sita Devi vs. Ram Parshad (1998)',
        court: 'Supreme Court of India',
        date: '1998-08-05',
        summary: 'Landmark judgment concerning affidavit veracity. The court laid down strict guidelines for affirming facts and personal knowledge in sworn affidavits.',
        relevanceScore: 0.75
    }
];
