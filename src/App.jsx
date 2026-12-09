import { useCallback, useEffect, useState } from "react";
import { FormPageLayout } from "./components/FormPageLayout";
import { stageFromLocation, stageToUrl } from "./routing.js";
import { LandingView } from "./stages/LandingView";
import { PassView } from "./stages/PassView";
import { RejectionView } from "./stages/RejectionView";
import { Screener } from "./stages/Screener";
import { CashFlowPlanView } from "./stages/CashFlowPlanView";
import { McaRefinanceView } from "./stages/McaRefinanceView";
import { PrivacyPolicyView } from "./stages/PrivacyPolicyView";
import { SubmissionForm } from "./stages/SubmissionForm";
import { TermsDisclaimerView } from "./stages/TermsDisclaimerView";
import { WebsiteView } from "./stages/WebsiteView";

function locationToStage() {
  if (typeof window === "undefined") {
    return stageFromLocation({
      pathname: globalThis.__GYS_PRERENDER_PATH__ || "/",
      hash: "",
    });
  }
  return stageFromLocation(window.location);
}

export default function App() {
  const [stage, setStage] = useState(() => locationToStage());
  const [formData, setFormData] = useState({});
  const [rejectionReason, setRejectionReason] = useState("");

  const navigateToStage = useCallback((newStage) => {
    setStage(newStage);
    window.history.pushState({ stage: newStage }, "", stageToUrl(newStage));
  }, []);

  useEffect(() => {
    const initialStage = locationToStage();
    setStage(initialStage);
    window.history.replaceState({ stage: initialStage }, "", stageToUrl(initialStage));
  }, []);

  useEffect(() => {
    function handlePopState(event) {
      const newStage = event.state?.stage ?? locationToStage();
      setStage(newStage);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handlePass = useCallback(
    (screenerData) => {
      setFormData(screenerData);
      navigateToStage("passed");
    },
    [navigateToStage]
  );

  const handleFail = useCallback(
    (_screenerData, reason) => {
      setRejectionReason(reason);
      navigateToStage("rejected");
    },
    [navigateToStage]
  );

  const handleTryAgain = useCallback(() => {
    setRejectionReason("");
    navigateToStage("screener");
  }, [navigateToStage]);

  const handleContinueToFullSubmission = useCallback(() => {
    navigateToStage("form");
  }, [navigateToStage]);

  if (stage === "landing") {
    return (
      <FormPageLayout>
        <LandingView
          onQuickReview={() => navigateToStage("screener")}
          onFullSubmission={() => navigateToStage("form")}
        />
      </FormPageLayout>
    );
  }

  if (stage === "website") {
    return (
      <WebsiteView
        onQuickReview={() => navigateToStage("landing")}
        onFullSubmission={() => navigateToStage("form")}
      />
    );
  }

  if (stage === "privacyPolicy") {
    return <PrivacyPolicyView />;
  }

  if (stage === "termsDisclaimer") {
    return <TermsDisclaimerView />;
  }

  if (stage === "mcaRefinance") {
    return <McaRefinanceView />;
  }

  if (stage === "cashFlowPlan") {
    return <CashFlowPlanView />;
  }

  if (stage === "form") {
    return (
      <FormPageLayout>
        <SubmissionForm
          initialData={formData}
          onBack={() => navigateToStage("landing")}
        />
      </FormPageLayout>
    );
  }

  if (stage === "rejected") {
    return (
      <FormPageLayout>
        <RejectionView reason={rejectionReason} onTryAgain={handleTryAgain} />
      </FormPageLayout>
    );
  }

  if (stage === "passed") {
    return (
      <FormPageLayout>
        <PassView onContinue={handleContinueToFullSubmission} />
      </FormPageLayout>
    );
  }

  return (
    <FormPageLayout>
      <Screener
        onPass={handlePass}
        onFail={handleFail}
        onBack={() => navigateToStage("landing")}
      />
    </FormPageLayout>
  );
}
