import { Wrench } from 'lucide-react';
import DependencyScan from '@/components/dep-scan';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col transition-all duration-200">
      {/* <header className='backdrop-blur-xl border-b sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80'> */}
      <header className="backdrop-blur-xl border-b sticky top-0 z-50">
        <div className="max-w-5xl mx-auto py-4 flex items-center space-x-4">
          <div className="flex items-center">
            <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/30">
              <Wrench
                className="w-6 h-6 text-purple-600 dark:text-purple-400"
                strokeWidth={2}
              />
            </div>
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Dependency Upgrader</h1>
            <p className="text-muted-foreground text-sm">Automated dependency management platform</p>
          </div>
        </div>
      </header>
      <main className="mt-10 flex-1">
        <div className="max-w-5xl mx-auto px-2 space-y-6">
          <DependencyScan />
        </div>
      </main>
      <footer className="py-4 mt-10">
        <div className="text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Dependency Upgrader. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
