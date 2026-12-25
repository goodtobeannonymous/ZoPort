import { createFileRoute } from "@tanstack/react-router";

import { ViewportTester } from "@/components/preview/ViewportTester";

export const Route = createFileRoute("/preview")({
  head: () => ({
    meta: [{ title: "Responsive Preview — Zobayer Hasan" }, { name: "robots", content: "noindex" }],
  }),
  component: PreviewRoute,
});

function PreviewRoute() {
  return <ViewportTester />;
}
