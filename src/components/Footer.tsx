import { pageHref, site } from "../content/site";
import { SocialLinks } from "./SocialLinks";

export function Footer() {
  return (
    <footer>
      <div className="wrap footer-inner">
        <div className="footer-meta">
          <a className="brand" href={pageHref.home}>
            {site.brand}
            <span className="cursor" aria-hidden="true">
              _
            </span>
          </a>
          <span className="footer-note">
            © {new Date().getFullYear()} {site.footer.author}
            {site.footer.taglines.map((tagline) => ` · ${tagline}`).join("")}
          </span>
        </div>
        <SocialLinks />
      </div>
    </footer>
  );
}
