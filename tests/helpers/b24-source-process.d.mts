export interface SourceProcessResult {
  pid: number;
  signal?: 'SIGKILL';
  point?: string;
  phase?: string;
  events?: number;
  artifact?: string | null;
}
export function sourceProcess(db: D1Database, directory: string,
  action: 'initialize' | 'cycle' | 'recover' | 'capture' | 'append' | 'resume', point?: string): Promise<SourceProcessResult>;
export function damageCapture(directory: string, name: string): Promise<void>;
