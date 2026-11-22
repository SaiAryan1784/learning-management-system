import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import Hero from "./components/sections/Hero";
import About from "./components/sections/About";
import Services from "./components/sections/Services";
import Clients from "./components/sections/Clients";
import Pricing from "./components/sections/Pricing";
import Faq from "./components/sections/Faq";
import CallToAction from "./components/sections/CallToAction";
import PageTitle from "./components/sections/PageTitle";
import Mission from "./components/sections/Mission";
import FeatureCards from "./components/sections/FeatureCards";
import BlogCards from "./components/sections/BlogCards";
import ResourceCards from "./components/sections/ResourceCards";
import HelpCards from "./components/sections/HelpCards";
import ContactInfo from "./components/sections/ContactInfo";
import CenteredHero from "./components/sections/CenteredHero";
import TabShowcase from "./components/sections/TabShowcase";
import FeatureGrid from "./components/sections/FeatureGrid";

/** Block type to component, for the sections of a page. Keys match SITE_SCHEMA.blocks. */
export const BLOCK_COMPONENTS = {
  hero: Hero,
  about: About,
  services: Services,
  clients: Clients,
  pricing: Pricing,
  faq: Faq,
  callToAction: CallToAction,
  pageTitle: PageTitle,
  mission: Mission,
  featureCards: FeatureCards,
  blogCards: BlogCards,
  resourceCards: ResourceCards,
  helpCards: HelpCards,
  contactInfo: ContactInfo,
  centeredHero: CenteredHero,
  tabShowcase: TabShowcase,
  featureGrid: FeatureGrid,
};

/** Block type to component, for the site-wide settings. Keys match SITE_SCHEMA.globals. */
export const GLOBAL_COMPONENTS = {
  header: SiteHeader,
  footer: SiteFooter,
};
