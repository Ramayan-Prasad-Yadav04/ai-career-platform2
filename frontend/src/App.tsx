import React, { useState } from "react";
import { LandingPage } from "./components/LandingPage";
import { OnboardingScreen } from "./components/OnboardingScreen";
import { WorkspaceDashboard } from "./components/WorkspaceDashboard";
import { initializeCareerPath } from "./services/api";
import type { ManualProfile, WorkspaceState } from "./types/workspace";

type AppStage = "landing" | "onboarding" | "dashboard";

export const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>("landing");
  const [workspace, setWorkspace] = useState<WorkspaceState | null>(null);

  const handleOnboardingComplete = async (params: {
    use_github: boolean;
    github_username?: string;
    profile?: ManualProfile;
    token?: string;
  }) => {
    const initialized = await initializeCareerPath(params);
    setWorkspace(initialized);
    setStage("dashboard");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (stage === "landing") {
    return (
      <LandingPage
        onMoveForward={() => {
          setStage("onboarding");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  if (stage === "onboarding" || !workspace) {
    return (
      <OnboardingScreen
        onBackToLanding={() => {
          setStage("landing");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  return (
    <WorkspaceDashboard
      initialWorkspace={workspace}
      onResetOnboarding={() => {
        setStage("onboarding");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      onBackToLanding={() => {
        setStage("landing");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    />
  );
};

export default App;
