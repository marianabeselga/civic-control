// Markdown files are imported as plain strings (Vite `?raw`).
declare module '*.md?raw' {
  const content: string;
  export default content;
}

// Stylesheets are handled by Vite.
declare module '*.css';
