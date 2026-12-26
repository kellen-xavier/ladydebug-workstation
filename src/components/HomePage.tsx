import { useHashReveal } from "../hooks/useHashReveal";
import { About } from "./About";
import { FocusArea } from "./FocusArea";
import { Hero } from "./Hero";
import { PageLayout } from "./PageLayout";
import { Projects } from "./Projects";

export function HomePage() {
  useHashReveal();
  return (
    <PageLayout current="home" mainClassName="home-panels">
      <Hero />
      <Projects limit={3} />
      <FocusArea />
      <About />
    </PageLayout>
  );
}
