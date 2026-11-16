import { NotAvailableError } from './api';
export type Mission = { title: string; description: string; action: string; progress: number; target: number; completed: boolean };
export type InvestigationProgress = { points: number; rank: string; nextRank: string; pointsToNextRank: number; badges: string[]; missions: Mission[] };

export async function getInvestigationProgress(): Promise<InvestigationProgress> {
  throw new NotAvailableError('A progressão do leitor');
}
export async function examineEvidence(_articleId: string, _index: number): Promise<void> {
  throw new NotAvailableError('Examinar evidências');
}
