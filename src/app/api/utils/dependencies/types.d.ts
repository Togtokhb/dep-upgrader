declare global {
  // Shared types for both client and server
  type VersionChangeType = 'major' | 'minor' | 'patch';

  interface DependencyVersion {
    current: string;
    latest: string;
    changeType: VersionChangeType;
  }

  type OutdatedDependencies = Record<string, DependencyVersion>;

  // Server-side specific types
  interface PackageJSON {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  }

  interface RequirementsTXT {
    dependencies: Array<{
      name: string;
      version: string;
    }>;
  }
}

export {};
