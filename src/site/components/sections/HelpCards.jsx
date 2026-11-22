import SiteLink from "../SiteLink";
import RichText from "../../RichText.jsx";

export default function HelpCards({ linkLabel, categories = [] }) {
  return (
    <section className="section">
      <div className="container">
        <div className="row g-4">
          {categories.map((item, i) => (
            <div className="col-lg-4 col-md-6" key={i} data-aos="fade-up">
              <div className="help-card shadow-sm h-100">
                <div className="help-icon">
                  <i className={item.icon}></i>
                </div>
                <h3>{item.title}</h3>
                <p><RichText value={item.text} /></p>
                <SiteLink href={item.href} className="btn-link stretched-link">{linkLabel}</SiteLink>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
