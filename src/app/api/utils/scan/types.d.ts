declare global {
  // Shared types for both client and server
  interface ScanResult {
    framework: string;
    outdated: OutdatedDependencies;
    changelog: string;
    updateScript: string;
  }
}

export {};
