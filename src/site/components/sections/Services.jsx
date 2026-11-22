import SiteLink from "../SiteLink";
import RichText from "../../RichText.jsx";
import { imageUrl, imageSizeProps } from "../../imageUrl.js";

export default function Services({ heading, intro, subtitle, title, description, image = {}, cards = [] }) {
  return (
    <section id="services" className="services section">
      <div className="container section-title" data-aos="fade-up">
        <h2>{heading}</h2>
        <p><RichText value={intro} /></p>
      </div>
      <div className="container" data-aos="fade-up" data-aos-delay="100">
        <div className="services-row">
          <div className="row">
            <div className="col-lg-4">
              <div className="services-headline">
                <p className="services-subtitle">{subtitle}</p>
                <h2 className="services-title">{title}</h2>
              </div>
              <div className="services-description" data-aos="fade-up" data-aos-delay="100">
                <p>
                  <RichText value={description} />
                </p>
              </div>
              <div className="services-image-container">
                <div className="services-image">
                  <img src={imageUrl(image) || undefined} alt={image.alt} className="img-fluid" {...imageSizeProps(image)} />
                </div>
              </div>
            </div>
            <div className="col-lg-8">
              <div className="services-grid">
                <div className="row gy-4">
                  {cards.map((card, i) => (
                    <div className="col-md-6" data-aos="fade-up" data-aos-delay={(i + 1) * 100} key={i}>
                      <div className="service-card">
                        <div className="service-content text-center">
                          <div className="service-icon">
                            <i className={card.icon}></i>
                          </div>
                          <div className="service-info">
                            <h3><SiteLink href={card.titleHref}>{card.title}</SiteLink></h3>
                            <p>
                              <RichText value={card.text} />
                            </p>
                            <div className="service-action">
                              <SiteLink href={card.linkHref} className="read-more-btn">
                                {card.linkLabel} <i className="bi bi-arrow-right"></i>
                              </SiteLink>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
