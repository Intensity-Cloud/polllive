import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import { ToastHost } from "./components/ui/ToastHost";

const LandingPage = lazy(() => import("./features/landing/LandingPage").then((m) => ({ default: m.LandingPage })));
const HostCreateRoom = lazy(() => import("./features/host/HostCreateRoom").then((m) => ({ default: m.HostCreateRoom })));
const HostDashboard = lazy(() => import("./features/host/HostDashboard").then((m) => ({ default: m.HostDashboard })));
const JoinRoom = lazy(() => import("./features/participant/JoinRoom").then((m) => ({ default: m.JoinRoom })));
const ParticipantView = lazy(() =>
  import("./features/participant/ParticipantView").then((m) => ({ default: m.ParticipantView }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-100 dark:bg-ink-950">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/host" element={<HostCreateRoom />} />
          <Route path="/host/:code" element={<HostDashboard />} />
          <Route path="/join" element={<JoinRoom />} />
          <Route path="/join/:code" element={<JoinRoom />} />
          <Route path="/play/:code" element={<ParticipantView />} />
          <Route path="*" element={<LandingPage />} />
        </Routes>
      </Suspense>
      <ToastHost />
    </>
  );
}
