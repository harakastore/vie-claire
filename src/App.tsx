import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, Outlet } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { AppLayout } from "@/components/AppLayout";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Credits from "./pages/Credits";
import Goals from "./pages/Goals";
import Goals2027 from "./pages/Goals2027";
import SundayCheck from "./pages/SundayCheck";
import MissionBoutons from "./pages/MissionBoutons";
import Discipline from "./pages/Discipline";
import Sport from "./pages/Sport";
import Cabinet from "./pages/Cabinet";
import RoadmapCabinet from "./pages/RoadmapCabinet";
import MoiMeme from "./pages/MoiMeme";
import Apprentissage from "./pages/Apprentissage";
import SportPerf from "./pages/SportPerf";
import History from "./pages/History";
import Responsibilities from "./pages/Responsibilities";
import ExportData from "./pages/ExportData";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, staleTime: 5 * 60 * 1000 } },
});

// One layout for every signed-in page: the menu stays in place while only the page content changes.
function ProtectedLayout() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/auth" replace />;
  return <AppLayout><Outlet /></AppLayout>;
}

function AuthRoute() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return <Auth />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/auth" element={<AuthRoute />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/depenses" element={<Expenses />} />
              <Route path="/credits" element={<Credits />} />
              <Route path="/objectifs" element={<Goals />} />
              <Route path="/goals-2027" element={<Goals2027 />} />
              <Route path="/sunday-check" element={<SundayCheck />} />
              <Route path="/mission-boutons" element={<MissionBoutons />} />
              <Route path="/discipline" element={<Discipline />} />
              <Route path="/sport" element={<Sport />} />
              <Route path="/cabinet" element={<Cabinet />} />
              <Route path="/roadmap-cabinet" element={<RoadmapCabinet />} />
              <Route path="/moi-meme" element={<MoiMeme />} />
              <Route path="/apprentissage" element={<Apprentissage />} />
              <Route path="/performances-sport" element={<SportPerf />} />
              <Route path="/historique" element={<History />} />
              <Route path="/responsabilites" element={<Responsibilities />} />
              <Route path="/export" element={<ExportData />} />
            </Route>
            <Route path="/habitudes" element={<Navigate to="/discipline" replace />} />
            <Route path="/engagements" element={<Navigate to="/objectifs" replace />} />
            <Route path="/calories" element={<Navigate to="/sport" replace />} />
            <Route path="/routines" element={<Navigate to="/responsabilites" replace />} />
            <Route path="/timer" element={<Navigate to="/objectifs" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
