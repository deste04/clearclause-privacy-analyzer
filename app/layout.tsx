import type { Metadata } from "next";
import { worldMap } from "./worldMap";
import NextTopLoader from "nextjs-toploader";
import { NextLinks } from "./NextLinks";
import { ScrollFlag } from "./ScrollFlag";
import { GitHubButton } from "./GitHubButton";
import { ShareButton } from "./ShareButton";
import { Button } from "@astryxdesign/core/Button";
import { Theme } from "@astryxdesign/core/theme";
import { TopNav, TopNavHeading, TopNavItem } from "@astryxdesign/core/TopNav";
import { themes, defaultThemeSlug, themeModes } from "@/astryx-themes";
import { Download, Signature } from "lucide-react";
import { site } from "./sitemap";
import "./globals.css";

const description =
  "Paste a privacy policy link and see what data the site collects, who gets it and for how long. In plain words, scored, with the original clauses.";
const title = "ClearClause: privacy policies in plain words";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: title, template: "%s | ClearClause" },
  description,
  applicationName: "ClearClause",
  // Static PNG at the path iOS also fetches on its own. Setting icons here drops app/icon.svg from the head, so it is listed too.
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  appleWebApp: { title: "ClearClause" },
  keywords: ["privacy policy", "privacy policy analyzer", "personal data", "GDPR", "neural network"],
  alternates: { canonical: "/" },
  // No title, description or url here: each page shares its own.
  openGraph: { type: "website", siteName: "ClearClause" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <Theme theme={themes[defaultThemeSlug]} mode={themeModes[defaultThemeSlug] ?? "system"}>
          <NextLinks>
          <NextTopLoader color="var(--color-accent)" showSpinner={false} />
          <div className="world-map" aria-hidden dangerouslySetInnerHTML={{ __html: worldMap }} />
          <ScrollFlag />
          <TopNav
            className="site-nav"
            style={{ backdropFilter: "var(--nav-blur, none)", WebkitBackdropFilter: "var(--nav-blur, none)" }}
            label="Main"
            heading={
              <TopNavHeading
                heading="ClearClause"
                headingHref="/"
                logo={<Signature size={22} aria-hidden />}
              />
            }
            centerContent={
              <>
                <TopNavItem label="Browse" href="/browse" />
                <TopNavItem label="How it works" href="/#how-it-works" className="nav-anchor" />
                <TopNavItem label="Good to know" href="/#good-to-know" className="nav-anchor" />
                <TopNavItem label="Privacy" href="/privacy" className="nav-privacy" />
              </>
            }
            endContent={<><GitHubButton /><ShareButton /><Button label="Download" tooltip="ClearClause for Chrome" variant="primary" icon={<Download size={16} aria-hidden />} href="/extension" className="nav-download" /></>}
          />
          {children}
          </NextLinks>
        </Theme>
      </body>
    </html>
  );
}
