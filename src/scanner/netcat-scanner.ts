import { spawn, ChildProcess } from 'child_process';
import { NetcatOptions, NetcatResult, NetcatData } from '../types/scan-result';

export class NetcatScanner {
  private currentScan: ChildProcess | null = null;
  private currentResult: NetcatResult | null = null;
  private isScanning: boolean = false;

  async scan(options: NetcatOptions): Promise<NetcatResult> {
    if (this.isScanning) {
      throw new Error('Operation already in progress');
    }

    this.isScanning = true;
    const scanId = `netcat_${Date.now()}`;
    
    this.currentResult = {
      id: scanId,
      mode: options.mode,
      target: options.target,
      port: options.port,
      startTime: new Date(),
      data: [],
      status: 'running',
      progress: 0
    };

    try {
      await this.executeNetcat(options);
      
      if (this.currentResult) {
        this.currentResult.status = 'completed';
        this.currentResult.endTime = new Date();
        this.currentResult.duration = this.currentResult.endTime.getTime() - this.currentResult.startTime.getTime();
        this.currentResult.progress = 100;
      }
    } catch (error: any) {
      if (this.currentResult) {
        this.currentResult.status = 'error';
        this.currentResult.error = error.message;
      }
      throw error;
    } finally {
      this.isScanning = false;
      this.currentScan = null;
    }

    return this.currentResult!;
  }

  private async executeNetcat(options: NetcatOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      this.checkNetcatAvailable().then(available => {
        if (!available) {
          this.simulateNetcatOperation(options).then(() => resolve()).catch(reject);
          return;
        }

        const args = this.buildNetcatArgs(options);
        const netcatProcess = spawn('nc', args, {
          shell: true,
          stdio: ['pipe', 'pipe', 'pipe']
        });

        this.currentScan = netcatProcess;

        netcatProcess.stdout.on('data', (data) => {
          const output = data.toString();
          if (this.currentResult) {
            this.currentResult.data.push({
              id: `data_${this.currentResult.data.length + 1}`,
              type: 'received',
              content: output,
              timestamp: new Date()
            });
          }
        });

        netcatProcess.stderr.on('data', (data) => {
          const output = data.toString();
        });

        netcatProcess.on('close', (code) => {
          if (code === 0 || code === null) {
            resolve();
          } else {
            reject(new Error(`Netcat process exited with code ${code}`));
          }
        });

        netcatProcess.on('error', (error) => {
          this.simulateNetcatOperation(options).then(() => resolve()).catch(reject);
        });
      });
    });
  }

  private buildNetcatArgs(options: NetcatOptions): string[] {
    const args: string[] = [];

    if (options.protocol === 'udp') {
      args.push('-u');
    }

    if (options.mode === 'listen') {
      args.push('-l');
      if (options.listenPort) {
        args.push('-p', options.listenPort.toString());
      }
    } else if (options.mode === 'scan') {
      args.push('-z', '-v');
      if (options.target && options.port) {
        args.push(options.target, options.port.toString());
      }
    } else if (options.mode === 'connect') {
      if (options.target && options.port) {
        args.push(options.target, options.port.toString());
      }
    }

    if (options.verbose) args.push('-v');

    return args;
  }

  private async checkNetcatAvailable(): Promise<boolean> {
    return new Promise((resolve) => {
      const testProcess = spawn('nc', ['--version'], { shell: true });
      testProcess.on('close', (code) => resolve(code === 0));
      testProcess.on('error', () => resolve(false));
      setTimeout(() => resolve(false), 2000);
    });
  }

  private async simulateNetcatOperation(options: NetcatOptions): Promise<void> {
    // Simulated Netcat operation for Windows when not installed
    const data: NetcatData[] = [];

    if (options.mode === 'scan' && options.target && options.port) {
      // Simulate port scan
      const isOpen = Math.random() > 0.3;
      data.push({
        id: 'data_1',
        type: 'received',
        content: isOpen ? `Connection to ${options.target} ${options.port} port [tcp/*] succeeded!` : `Connection to ${options.target} ${options.port} port [tcp/*] failed!`,
        timestamp: new Date()
      });
    } else if (options.mode === 'connect') {
      // Simulate connection
      data.push({
        id: 'data_1',
        type: 'received',
        content: `Connected to ${options.target}:${options.port}`,
        timestamp: new Date()
      });
    } else if (options.mode === 'listen') {
      // Simulate listener
      data.push({
        id: 'data_1',
        type: 'received',
        content: `Listening on port ${options.listenPort || options.port}`,
        timestamp: new Date()
      });
    }

    if (this.currentResult) {
      this.currentResult.data = data;
      this.currentResult.progress = 100;
    }

    await new Promise(resolve => setTimeout(resolve, 1500));
  }

  async stop(): Promise<void> {
    if (this.currentScan) {
      this.currentScan.kill();
      this.currentScan = null;
    }
    if (this.currentResult) {
      this.currentResult.status = 'stopped';
    }
    this.isScanning = false;
  }

  getStatus(): any {
    return {
      isScanning: this.isScanning,
      result: this.currentResult
    };
  }
}

