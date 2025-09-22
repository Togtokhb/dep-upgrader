'use client';

import { type FC, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { CheckCircle, AlertTriangle, Info, Shield, Download, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import MarkdownRenderer from '@/components/markdown';

interface ScanResultsProps {
  isLoading: boolean;
  result: ScanResult | null;
}

const ScanResults: FC<ScanResultsProps> = ({ isLoading, result }) => {
  const recommendations = useMemo(() => {
    if (!result) return { majorChanges: [], minorChanges: [], patchChanges: [] };

    const majorChanges = Object.entries(result.outdated).filter(([, v]) => v.changeType === 'major');
    const minorChanges = Object.entries(result.outdated).filter(([, v]) => v.changeType === 'minor');
    const patchChanges = Object.entries(result.outdated).filter(([, v]) => v.changeType === 'patch');

    return { majorChanges, minorChanges, patchChanges };
  }, [result]);

  const hasOutdatedDeps = useMemo(() => {
    if (!result) return false;
    return Object.keys(result.outdated).length > 0;
  }, [result]);

  if (!result || isLoading) {
    return null;
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex flex-row items-start sm:items-center justify-between gap-4">
          <h1 className="text-xl sm:text-2xl">Scan Results</h1>
          <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircle
              className="w-6 h-6 text-green-600 dark:text-green-400"
              strokeWidth={2}
            />
          </div>
        </CardTitle>
        <CardDescription>
          {hasOutdatedDeps ? 'Found outdated dependencies and suggested updates' : 'All dependencies are up to date'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Detected Framework</h3>
          <div className="p-4 rounded-lg bg-muted">
            <code className="text-sm">{result.framework}</code>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold">{hasOutdatedDeps ? 'Outdated Dependencies' : 'Dependencies Status'}</h3>
          {hasOutdatedDeps ? (
            <div className="p-4 rounded-lg bg-muted space-y-2">
              {/* Desktop Table Header */}
              <div className="hidden sm:grid grid-cols-4 gap-4 font-semibold text-sm pb-2">
                <div>Package</div>
                <div>Current</div>
                <div>Latest</div>
                <div>Change Type</div>
              </div>
              <hr className="border-border hidden sm:block" />

              {/* Responsive Dependency Items */}
              {Object.entries(result.outdated).map(([name, versions]) => (
                <div key={name}>
                  {/* Desktop Layout */}
                  <div className="hidden sm:grid grid-cols-4 gap-4 text-sm items-center">
                    <div className="font-medium">{name}</div>
                    <div className="text-muted-foreground">{versions.current}</div>
                    <div className="text-green-500">{versions.latest}</div>
                    <div className="flex items-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          versions.changeType === 'major'
                            ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                            : versions.changeType === 'minor'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                            : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        }`}
                      >
                        {versions.changeType}
                      </span>
                    </div>
                  </div>

                  {/* Mobile Layout */}
                  <div className="sm:hidden p-3 border rounded-lg bg-background space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-sm">{name}</div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          versions.changeType === 'major'
                            ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                            : versions.changeType === 'minor'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                            : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        }`}
                      >
                        {versions.changeType}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Current: {versions.current}</span>
                      <span className="text-green-500">Latest: {versions.latest}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-lg border border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20 text-center">
              <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400 mx-auto mb-3" />
              <h4 className="font-medium text-green-800 dark:text-green-300 mb-2">🎉 All Dependencies Up to Date!</h4>
              <p className="text-sm text-green-700 dark:text-green-400">
                Great job! All your dependencies are using the latest versions. Your project is secure and up to date.
              </p>
            </div>
          )}
        </div>

        {hasOutdatedDeps && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Recommendations</h3>
            <div className="space-y-3">
              {recommendations.majorChanges.length > 0 && (
                <div className="p-4 rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-red-800 dark:text-red-300">
                        Major Updates ({recommendations.majorChanges.length})
                      </h4>
                      <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                        These updates may contain breaking changes. Review documentation and test thoroughly before
                        updating.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {recommendations.minorChanges.length > 0 && (
                <div className="p-4 rounded-lg border border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800 dark:text-yellow-300">
                        Minor Updates ({recommendations.minorChanges.length})
                      </h4>
                      <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
                        New features added. Generally safe to update, but test your application.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {recommendations.patchChanges.length > 0 && (
                <div className="p-4 rounded-lg border border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20">
                  <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-green-800 dark:text-green-300">
                        Patch Updates ({recommendations.patchChanges.length})
                      </h4>
                      <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                        Bug fixes and security patches. Safe to update immediately.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Changelog</h3>
          <MarkdownRenderer>{result.changelog}</MarkdownRenderer>
        </div>

        {hasOutdatedDeps && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="text-lg font-semibold">Update Script</h3>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    navigator.clipboard.writeText(result.updateScript);
                    toast.success('Update script copied to clipboard!');
                  }}
                >
                  <Copy className="w-4 h-4" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    const blob = new Blob([result.updateScript], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'update-dependencies.sh';
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success('Update script downloaded!');
                  }}
                >
                  <Download className="w-4 h-4" />
                  Download
                </Button>
              </div>
            </div>
            <div className="p-3 sm:p-4 rounded-lg bg-muted">
              <pre className="text-xs sm:text-sm overflow-x-auto whitespace-pre-wrap break-words">
                <code>{result.updateScript}</code>
              </pre>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ScanResults;
