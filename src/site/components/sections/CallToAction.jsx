import SiteLink from "../SiteLink";
import RichText from "../../RichText.jsx";
import { imageUrl, imageSizeProps } from "../../imageUrl.js";

export default function CallToAction({ heading, text, button = {}, image = {} }) {
  return (
    <section id="call-to-action" className="call-to-action section">
      <div className="container" data-aos="fade-up" data-aos-delay="100">
        <div className="cta-wrapper">
          <div className="cta-content" data-aos="fade-right" data-aos-delay="200">
            <h2>{heading}</h2>
            <p>
              <RichText value={text} />
            </p>
            <div className="cta-buttons">
              <SiteLink href={button.href} className="btn btn-primary">
                {button.label}
              </SiteLink>
            </div>
          </div>
          <div className="cta-image" data-aos="fade-left" data-aos-delay="300">
            <img
              src={imageUrl(image) || undefined}
              alt={image.alt}
              className="img-fluid" {...imageSizeProps(image)} />
          </div>
        </div>
      </div>
    </section>
  );
}
