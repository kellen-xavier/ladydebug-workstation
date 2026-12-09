// Asset module types for Bun's bundler.

declare module "*.png" {
  const path: string;
  export default path;
}

declare module "*.webp" {
  const path: string;
  export default path;
}

declare module "*.svg" {
  const path: string;
  export default path;
}

declare module "*.css" {}

declare module "*.md" {
  const content: string;
  export default content;
}
