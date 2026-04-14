import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import Layout from "./components/Layout";
import DeceptionPage from "./pages/DeceptionPage";
import ForensicPage from "./pages/ForensicPage";
import OverviewPage from "./pages/OverviewPage";
import ResponsePage from "./pages/ResponsePage";
import TelemetryPage from "./pages/TelemetryPage";
import ThreatPage from "./pages/ThreatPage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 4000, refetchOnWindowFocus: false } },
});

const rootRoute = createRootRoute({ component: Layout });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/overview" });
  },
});

const overviewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/overview",
  component: OverviewPage,
});

const forensicsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/forensics",
  component: ForensicPage,
});

const deceptionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/deception",
  component: DeceptionPage,
});

const threatRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/threats",
  component: ThreatPage,
});

const responseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/response",
  component: ResponsePage,
});

const telemetryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/telemetry",
  component: TelemetryPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  overviewRoute,
  forensicsRoute,
  deceptionRoute,
  threatRoute,
  responseRoute,
  telemetryRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
