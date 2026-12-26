import { site } from "../../content/site";
import { SocialLinks } from "./SocialLinks";

export function Footer() {
  return (
    <footer>
      <div className="wrap footer-inner">
        <span className="footer-note">
          © {new Date().getFullYear()} {site.footer.author}
          {site.footer.taglines.map((tagline) => ` · ${tagline}`).join("")}
        </span>
        <SocialLinks />
      </div>
    </footer>
  );
}
