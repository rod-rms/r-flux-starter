import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "R-FLUX" },
      { name: "description", content: "Tela inicial da aplicação R-FLUX." },
      { property: "og:title", content: "R-FLUX" },
      { property: "og:description", content: "Tela inicial da aplicação R-FLUX." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4">
      <div className="flex flex-col items-center gap-2">
        <h1 className="text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
          R-FLUX
        </h1>
        <p className="text-lg text-muted-foreground">
          React + TypeScript
        </p>
      </div>
      <p className="max-w-sm text-center text-sm text-muted-foreground">
        Aplicação inicializada. O código completo será sincronizado posteriormente via GitHub.
      </p>
    </main>
  );
}
