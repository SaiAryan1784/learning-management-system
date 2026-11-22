import { useState } from "react";
import SiteLink from "../SiteLink";
import RichText from "../../RichText.jsx";

export default function Faq({ heading, intro, questions = [], ctaText, cta = {} }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };
  return (
    <section id="faq" className="faq section">
      <div className="container section-title" data-aos="fade-up">
        <h2>{heading}</h2>
        <p><RichText value={intro} /></p>
      </div>
      <div className="container" data-aos="fade-up" data-aos-delay="100">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <div className="tab-content" id="faqTabContent">
              <div className="tab-pane fade show active" id="faq-general" role="tabpanel" aria-labelledby="general-tab">
                <div className="faq-list">
                  {questions.map((item, i) => (
                    <div className="faq-item" data-aos="fade-up" data-aos-delay={(i + 2) * 100} key={i}>
                      <h3 onClick={() => toggleFAQ(i + 1)} style={{ cursor: "pointer" }}>
                        <span className="num">{i + 1}</span>
                        <span className="question">
                          {item.question}
                        </span>
                        <i className={`bi ${activeIndex === i + 1 ? "bi-dash-lg" : "bi-plus-lg"} faq-toggle`}></i>
                      </h3>
                      {activeIndex === i + 1 && (
                        <div className="faq-content">
                          <p>
                            <RichText value={item.answer} />
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="faq-cta text-center mt-5" data-aos="fade-up" data-aos-delay="300">
              <p>{ctaText}</p>
              <SiteLink href={cta.href} className="btn btn-primary">{cta.label}</SiteLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
