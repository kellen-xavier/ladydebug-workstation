import { useHashReveal } from "../../hooks/useHashReveal";
import { PageLayout } from "../layout/PageLayout";
import { About } from "./About";
import { FocusArea } from "./FocusArea";
import { Hero } from "./Hero";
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
