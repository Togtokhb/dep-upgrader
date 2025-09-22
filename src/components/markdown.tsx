'use client';

import { type FC, type ReactNode } from 'react';
import Markdown from 'react-markdown';

interface MarkdownRendererProps {
  children: string;
}

const MarkdownRenderer: FC<MarkdownRendererProps> = ({ children }) => {
  return (
    <div className="rounded-lg border bg-card">
      <div className="p-6 prose prose-sm dark:prose-invert max-w-none">
        <Markdown
          components={{
            h1: ({ children }) => (
              <h1 className="text-2xl font-bold mb-4 pb-2 border-b">{children}</h1>
            ),
            h2: ({ children }) => (
              <h2 className="text-xl font-semibold mt-6 mb-3 text-blue-600 dark:text-blue-400">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-lg font-medium mt-4 mb-2 text-gray-800 dark:text-gray-200">{children}</h3>
            ),
            ul: ({ children }) => (
              <ul className="list-disc list-inside space-y-1 ml-4">{children}</ul>
            ),
            li: ({ children }) => (
              <li className="text-sm text-gray-700 dark:text-gray-300">{children}</li>
            ),
            p: ({ children }) => (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">{children}</p>
            ),
            code: ({ children }) => (
              <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs font-mono">{children}</code>
            ),
            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-blue-500 pl-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-r">
                {children}
              </blockquote>
            ),
            hr: () => (
              <hr className="my-6 border-gray-200 dark:border-gray-700" />
            ),
            a: ({ href, children }) => (
              <a 
                href={href} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                {children}
              </a>
            )
          }}
        >
          {children}
        </Markdown>
      </div>
    </div>
  );
};

export default MarkdownRenderer;