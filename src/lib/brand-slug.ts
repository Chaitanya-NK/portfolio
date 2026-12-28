// "C#" -> "csharp", "Next.js" -> "nextjs", "Material UI" -> "materialui"
const norm = (s: string) =>
  s.toLowerCase().replace(/#/g, "sharp").replace(/\+/g, "plus").replace(/[^a-z0-9]/g, "");

// names that differ from the brand's catalogue slug
const ALIAS: Record<string, string> = {
  js: "javascript", ts: "typescript", node: "nodejs", vue: "vuedotjs", vuejs: "vuedotjs", nextjs: "nextdotjs",
  nuxtjs: "nuxt", reactjs: "react", angularjs: "angular", expressjs: "express", dotnet: "dotnet", net: "dotnet",
  gcp: "googlecloud", aws: "amazonaws", azure: "microsoftazure", mssql: "microsoftsqlserver", sqlserver: "microsoftsqlserver",
  postgres: "postgresql", mongo: "mongodb", k8s: "kubernetes", vscode: "visualstudiocode", githubactions: "githubactions",
  materialui: "mui", tailwind: "tailwindcss", appsscript: "googleappsscript", powerbi: "powerbi", gitlabci: "gitlab",
};

/** Brand slug to try for a skill or tool name. */
export function brandSlug(name: string): string {
  const n = norm(name);
  return ALIAS[n] ?? n;
}
