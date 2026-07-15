export interface NetcatResult {
  id: string;
  mode: 'connect' | 'listen' | 'scan' | 'proxy';
  target?: string;
  port?: number;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  data: NetcatData[];
  status: 'running' | 'completed' | 'stopped' | 'error';
  progress: number;
  error?: string;
}

export interface NetcatData {
  id: string;
  type: 'sent' | 'received';
  content: string;
  timestamp: Date;
}

export interface NetcatOptions {
  mode: 'connect' | 'listen' | 'scan' | 'proxy';
  target?: string;
  port?: number;
  listenPort?: number;
  protocol?: 'tcp' | 'udp';
  verbose?: boolean;
  keepOpen?: boolean;
}

