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
  fullBleed = false,
}: {
  children: ReactNode;
  current?: PageId;
  mainClassName?: string;
  fullBleed?: boolean;
}) {
  const classes = fullBleed
    ? (mainClassName ?? "")
    : mainClassName
      ? `wrap ${mainClassName}`
      : "wrap";
  return (
    <>
      <a className="skip" href="#main">
        {site.skipLink}
      </a>
      <Header current={current} />
      <main className={classes || undefined} id="main">
        {children}
      </main>
      <Footer />
      <BackToTop />
      <Snowfall />
    </>
  );
}
