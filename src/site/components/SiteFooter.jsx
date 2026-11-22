import SiteLink from "./SiteLink";
import RichText from "../RichText.jsx";
import { imageUrl, imageSizeProps } from "../imageUrl.js";

/**
 * The footer. Three things differ from page to page today and are kept, as `chrome`:
 *  - footerStyle "compact": the short footer (logo, two lines, email, no social links)
 *  - footerLinks "this-page": the logo and social links point back at the page itself
 *  - copyrightSpacing "spaced": single spaces between the copyright parts
 */
export default function SiteFooter({
  logo = {}, logoHref, tagline, description, shortDescription,
  phoneLabel, phone, emailLabel, email, socials = [],
  copyrightLabel, brand, rightsLabel, credits, chrome = {},
}) {
  const alt = chrome.footerLogoAlt || logo.alt || "";
  const toThisPage = chrome.footerLinks === "this-page";

  if (chrome.footerStyle === "compact") {
    return (
      <footer id="footer" className="footer position-relative">
        <div className="container-fluid footer-top">
          <div className="row">
            <div className="col-lg-12 text-center">
              <img src={imageUrl(logo) || undefined} className="nv-img" alt={alt} {...imageSizeProps(logo)} />
              <div className="footer-contact pt-3">
                <p>{tagline}</p>
                <p><RichText value={shortDescription} /></p>
                <p><strong>{emailLabel}</strong> <span>{email}</span></p>
              </div>
            </div>
          </div>
        </div>
        <div className="container-fluid copyright text-center mt-4">
          <p>© <span>{copyrightLabel}</span> <strong className="px-1 sitename">{brand}</strong> {rightsLabel}</p>
        </div>
      </footer>
    );
  }

  return (
    <footer id="footer" className="footer position-relative">
      <div className="container-fluid footer-top">
        <div className="row">
          <div className="col-lg-12 col-md-12 text-center">
            <SiteLink href={logoHref} toThisPage={toThisPage} className="logo d-flex align-items-center justify-content-center">
              <img src={imageUrl(logo) || undefined} className="nv-img" alt={alt} {...imageSizeProps(logo)} />
            </SiteLink>
            <div className="footer-contact pt-3">
              <p>{tagline}</p>
              <p><RichText value={description} /></p>
              {phone && (
                <p className="mt-3">
                  <strong>{phoneLabel}</strong> <span>{phone}</span>
                </p>
              )}
              <p>
                <strong>{emailLabel}</strong> <span>{email}</span>
              </p>
            </div>
            {socials.length > 0 && (
              <div className="social-links mt-3 d-flex align-items-center justify-content-center">
                {socials.map((s, i) => (
                  <SiteLink href={s.href} toThisPage={toThisPage} key={i}><i className={s.icon}></i></SiteLink>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container-fluid copyright text-center mt-4">
        {chrome.copyrightSpacing === "spaced" ? (
          <p>© <span>{copyrightLabel}</span> <strong className="px-1 sitename">{brand}</strong> <span>{rightsLabel}</span></p>
        ) : (
          <p>
            © <span>{copyrightLabel}</span>
            <strong className="px-1 sitename">{brand}</strong>
            <span>{rightsLabel}</span>
          </p>
        )}
        {credits && <div className="credits">{credits}</div>}
      </div>
    </footer>
  );
}
