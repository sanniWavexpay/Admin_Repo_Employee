/// <reference types="vite/client" />

declare function asset(path: string): string;

interface Window {
  asset: (path: string) => string;
}

