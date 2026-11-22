import SiteLink from "../SiteLink";
import RichText from "../../RichText.jsx";
import { imageUrl, imageSizeProps } from "../../imageUrl.js";

export default function Hero({ tag = {}, titleBefore, highlight, titleAfter, lead, features = [], cta = {}, image = {}, topStat = {}, bottomStat = {} }) {
  return (
    <section id="hero" className="hero section dark-background">
      <div className="container" data-aos="fade-up">
        <div className="row align-items-center">
          <div className="col-lg-6">
            <div className="hero-content" data-aos="fade-up" data-aos-delay="100">
              <div className="hero-tag">
                <i className={tag.icon}></i>
                <span>{tag.text}</span>
              </div>
              <h1>
                {titleBefore}<span className="highlight">{highlight}</span>{titleAfter}
              </h1>
              <p className="lead">
                <RichText value={lead} />
              </p>
              <ul className="hero-features">
                {features.map((f, i) => (
                  <li key={i}><i className={f.icon}></i> {f.text}</li>
                ))}
              </ul>
              <div className="hero-cta">
                <SiteLink href={cta.href} className="btn btn-primary">
                  {cta.label}
                </SiteLink>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="hero-image-wrapper" data-aos="fade-up" data-aos-delay="300">
              <img
                src={imageUrl(image) || undefined}
                alt={image.alt}
                className="img-fluid hero-image" {...imageSizeProps(image)} />
              <div className="stat-card top-right">
                <div className="stat-value">{topStat.value}</div>
                <div className="stat-label">{topStat.label}</div>
                <div className="stat-icon">
                  <i className={topStat.icon}></i>
                </div>
              </div>
              <div className="stat-card bottom-left">
                <div className="stat-value">{bottomStat.value}</div>
                <div className="stat-label">{bottomStat.label}</div>
                <div className="stat-icon">
                  <i className={bottomStat.icon}></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
