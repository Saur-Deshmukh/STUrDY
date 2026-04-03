import { createBrowserRouter } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import OnboardingPage from "./pages/OnboardingPage";
import DashboardLayout from "./components/DashboardLayout";
import MyFlowPage from "./pages/MyFlowPage";
import SchedulePage from "./pages/SchedulePage";
import TestPrepPage from "./pages/TestPrepPage";
import ProgramsPage from "./pages/ProgramsPage";
import SOPPage from "./pages/SOPPage";
import LORPage from "./pages/LORPage";
import DocumentsPage from "./pages/DocumentsPage";
import FinancePage from "./pages/FinancePage";
import PostAdmitPage from "./pages/PostAdmitPage";
import RoadmapPage from "./pages/RoadmapPage";
import OtherExamsPage from "./pages/OtherExamsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingPage,
  },
  {
    path: "/onboarding",
    Component: OnboardingPage,
  },
  {
    path: "/app",
    Component: DashboardLayout,
    children: [
      { index: true, Component: MyFlowPage },
      { path: "schedule", Component: SchedulePage },
      { path: "roadmaps", Component: RoadmapPage },
      { path: "IELTS-prep", Component: TestPrepPage },
      { path: "other-exams", Component: OtherExamsPage },
      { path: "programs", Component: ProgramsPage },
      { path: "sop", Component: SOPPage },
      { path: "lor", Component: LORPage },
      { path: "documents", Component: DocumentsPage },
      { path: "finance", Component: FinancePage },
      { path: "post-admit", Component: PostAdmitPage },
    ],
  },
]);
