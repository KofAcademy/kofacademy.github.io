import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LegacyHashRedirect } from '@/app/LegacyHashRedirect';
import { LocaleProvider, useLocale } from '@/app/LocaleContext';
import { PlatformProvider } from '@/app/PlatformContext';
import { ThemeProvider } from '@/app/ThemeContext';
import { AppShell } from '@/components/AppShell';
import { CoursePage } from '@/pages/CoursePage';
import { CreditsPage } from '@/pages/CreditsPage';
import { DataPage } from '@/pages/DataPage';
import { HomePage } from '@/pages/HomePage';
import { LessonPage } from '@/pages/LessonPage';
import { NotebookPage } from '@/pages/NotebookPage';
import { ProgressPage } from '@/pages/ProgressPage';
import { ProjectsPage } from '@/pages/ProjectsPage';

const LabPage = lazy(() => import('@/pages/LabPage').then((m) => ({ default: m.LabPage })));

const queryClient = new QueryClient();

function PageFallback() {
  const { messages } = useLocale();
  return (
    <div className="py-12 text-center text-sm text-[var(--ink-muted)]">
      {messages.reader.loading}
    </div>
  );
}

function AppRoutes() {
  return (
    <>
      <LegacyHashRedirect />
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="curso" element={<CoursePage />} />
          <Route path="curso/*" element={<LessonPage section="course" />} />
          <Route
            path="lab"
            element={
              <Suspense fallback={<PageFallback />}>
                <LabPage />
              </Suspense>
            }
          />
          <Route path="progresso" element={<ProgressPage />} />
          <Route path="caderno" element={<NotebookPage />} />
          <Route path="projetos" element={<ProjectsPage />} />
          <Route path="projetos/*" element={<LessonPage section="projects" />} />
          <Route path="dados" element={<DataPage />} />
          <Route path="conta" element={<Navigate to="/dados" replace />} />
          <Route path="creditos" element={<CreditsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LocaleProvider>
          <PlatformProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </PlatformProvider>
        </LocaleProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
