import RichText from "../../RichText.jsx";
import { imageUrl, imageSizeProps } from "../../imageUrl.js";

export default function Mission({ heading, lead, body, stats = [], image = {} }) {
  return (
    <section className="section mission-section">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-6" data-aos="fade-right">
            <h2 className="section-heading">{heading}</h2>
            <p className="lead-text">
              <RichText value={lead} />
            </p>
            <p>
              <RichText value={body} />
            </p>
            <div className="stats-grid">
              {stats.map((stat, i) => (
                <div className="stat-item" key={i}>
                  <h3>{stat.value}</h3>
                  <p>{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="col-lg-6" data-aos="zoom-in">
            <div className="about-img-wrapper">
              <img src={imageUrl(image) || undefined} alt={image.alt} className="img-fluid rounded-4 shadow" {...imageSizeProps(image)} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
