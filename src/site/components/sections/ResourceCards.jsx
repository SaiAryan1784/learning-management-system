import SiteLink from "../SiteLink";
import RichText from "../../RichText.jsx";

export default function ResourceCards({ downloadLabel, resources = [] }) {
  return (
    <section className="res-grd bg-light-gray pb-5">
      <div className="container">
        <div className="row g-4">
          {resources.map((res, i) => (
            <div className="col-lg-4 col-md-6" key={i} data-aos="fade-up">
              <div className="resource-card shadow-sm border-0 h-100">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="res-icon-wrapper">
                      <i className={res.icon}></i>
                    </div>
                    <span className="res-type-tag">{res.type}</span>
                  </div>
                  <h3 className="h5 fw-bold mb-2">{res.title}</h3>
                  <p className="text-muted small mb-4"><RichText value={res.text} /></p>
                  <div className="d-flex align-items-center justify-content-between mt-auto pt-3 border-top">
                    <span className="text-uppercase small fw-bold text-secondary">{res.format}</span>
                    <SiteLink href={res.href} className="btn-download">
                      {downloadLabel} <i className="bi bi-download ms-2"></i>
                    </SiteLink>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
