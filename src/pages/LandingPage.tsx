import LandingHeader from "../components/landing-header/LandingHeader";
import LandingHero from "../components/landing-hero/LandingHero";
import LandingStats from "../components/landing-stats/LandingStarts";
import LandingFeatures from "../components/LandingFeatures/LandingFeatures";
import LandingWorkflow from "../components/landing-workflow/LandingWorkflow";
import LandingRoles from "../components/landing-roles/LandingRoles";
import LandingFaq from "../components/landing-faq/LandingFaq";
import LandingCta from "../components/landing-cta/LandingCta";
import LandingFooter from "../components/landing-footer/LandingFooter";
import "./LandingPage.css";

const LandingPage = () => {
  return (
    <div className="landing-scroll">
      <LandingHeader />
      <LandingHero />
      <LandingStats />
      <LandingFeatures />
      <LandingWorkflow />
      <LandingRoles />
      <LandingFaq />
      <LandingCta />
      <LandingFooter />
    </div>
  );
};

export default LandingPage;