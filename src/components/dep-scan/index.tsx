'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, GitBranch, Code, Scan } from 'lucide-react';
import GitRepoScan from '@/components/dep-scan/git-repo';
import FileUploadScan from '@/components/dep-scan/file-upload';
import CodeInputScan from '@/components/dep-scan/code-input';
import ScanResults from '@/components/dep-scan/results';
import { type FC, useState } from 'react';

const DependencyScan: FC = () => {
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <>
      {/* Scan Section */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <h1 className="text-xl md:text-2xl">Dependency Scanner</h1>
            <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900/30">
              <Scan
                className="w-6 h-6 text-purple-600 dark:text-purple-400"
                strokeWidth={2}
              />
            </div>
          </CardTitle>
          <CardDescription>Automatically update dependency files and detect outdated packages</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            defaultValue="file-upload"
            className="gap-6"
          >
            <TabsList className="w-full dark:bg-gray-800/50">
              <TabsTrigger
                value="file-upload"
                className="data-[state=active]:dark:bg-black"
              >
                <Upload />
                Upload File
              </TabsTrigger>
              <TabsTrigger
                value="code-input"
                className="data-[state=active]:dark:bg-black"
              >
                <Code />
                Code
              </TabsTrigger>
              <TabsTrigger
                value="git-repo"
                className="data-[state=active]:dark:bg-black"
              >
                <GitBranch />
                Git Repository
              </TabsTrigger>
            </TabsList>

            <TabsContent value="file-upload">
              <FileUploadScan
                onScanComplete={setScanResult}
                onLoading={setIsLoading}
              />
            </TabsContent>
            <TabsContent value="code-input">
              <CodeInputScan
                onScanComplete={setScanResult}
                onLoading={setIsLoading}
              />
            </TabsContent>
            <TabsContent value="git-repo">
              <GitRepoScan
                onScanComplete={setScanResult}
                onLoading={setIsLoading}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Results Section */}
      <ScanResults
        isLoading={isLoading}
        result={scanResult}
      />
    </>
  );
};

export default DependencyScan;
