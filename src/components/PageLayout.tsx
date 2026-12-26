import type { ReactNode } from "react";
import { type PageId, site } from "../content/site";
import { BackToTop } from "./BackToTop";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Snowfall } from "./Snowfall";

export function PageLayout({
  children,
  current = "home",
  mainClassName,
}: {
  children: ReactNode;
  current?: PageId;
  mainClassName?: string;
}) {
  const classes = mainClassName ? `wrap ${mainClassName}` : "wrap";
  return (
    <>
      <a className="skip" href="#main">
        {site.skipLink}
      </a>
      <Header current={current} />
      <main className={classes} id="main">
        {children}
      </main>
      <Footer />
      <BackToTop />
      <Snowfall />
    </>
  );
}
