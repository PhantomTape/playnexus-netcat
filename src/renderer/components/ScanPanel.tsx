import React, { useState } from 'react';
import './ScanPanel.css';

interface ScanPanelProps {
  onScanStart: (options: any) => void;
  onScanStop: () => void;
  isScanning: boolean;
  progress: number;
}

export const ScanPanel: React.FC<ScanPanelProps> = ({ onScanStart, onScanStop, isScanning, progress }) => {
  const [mode, setMode] = useState<'connect' | 'listen' | 'scan' | 'proxy'>('connect');
  const [target, setTarget] = useState('192.168.1.1');
  const [port, setPort] = useState(80);
  const [listenPort, setListenPort] = useState(4444);
  const [protocol, setProtocol] = useState<'tcp' | 'udp'>('tcp');
  const [keepOpen, setKeepOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isScanning) {
      onScanStop();
    } else {
      onScanStart({
        mode,
        target: mode !== 'listen' ? target : undefined,
        port: mode !== 'listen' ? port : undefined,
        listenPort: mode === 'listen' ? listenPort : undefined,
        protocol,
        keepOpen
      });
    }
  };

  return (
    <div className="scan-panel glass-panel">
      <h2 className="panel-title">Netcat Configuration</h2>
      <form onSubmit={handleSubmit} className="scan-form">
        <div className="form-group">
          <label className="form-label">Mode</label>
          <select value={mode} onChange={(e) => setMode(e.target.value as 'connect' | 'listen' | 'scan' | 'proxy')} className="glass-input neon-input" disabled={isScanning}>
            <option value="connect">Connect</option>
            <option value="listen">Listen</option>
            <option value="scan">Port Scan</option>
            <option value="proxy">Proxy</option>
          </select>
        </div>
        {mode !== 'listen' && (
          <div className="form-group">
            <label className="form-label">Target IP</label>
            <input type="text" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="192.168.1.1" className="glass-input neon-input" disabled={isScanning} />
          </div>
        )}
        {mode === 'listen' ? (
          <div className="form-group">
            <label className="form-label">Listen Port</label>
            <input type="number" min="1" max="65535" value={listenPort} onChange={(e) => setListenPort(parseInt(e.target.value) || 4444)} className="glass-input neon-input" disabled={isScanning} />
          </div>
        ) : (
          <div className="form-group">
            <label className="form-label">Port</label>
            <input type="number" min="1" max="65535" value={port} onChange={(e) => setPort(parseInt(e.target.value) || 80)} className="glass-input neon-input" disabled={isScanning} />
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Protocol</label>
          <select value={protocol} onChange={(e) => setProtocol(e.target.value as 'tcp' | 'udp')} className="glass-input neon-input" disabled={isScanning}>
            <option value="tcp">TCP</option>
            <option value="udp">UDP</option>
          </select>
        </div>
        {mode === 'connect' && (
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input type="checkbox" checked={keepOpen} onChange={(e) => setKeepOpen(e.target.checked)} disabled={isScanning} className="neon-checkbox" />
              <span>Keep Connection Open</span>
            </label>
          </div>
        )}
        {isScanning && (
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-text">{progress}%</span>
          </div>
        )}
        <button type="submit" className={`scan-button neon-button ${isScanning ? 'pulsing' : ''}`}>
          {isScanning ? 'Stop' : mode === 'connect' ? 'Connect' : mode === 'listen' ? 'Start Listening' : mode === 'scan' ? 'Start Scan' : 'Start Proxy'}
        </button>
      </form>
    </div>
  );
};
