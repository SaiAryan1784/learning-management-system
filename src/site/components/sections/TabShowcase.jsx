import { useState } from "react";
import RichText from "../../RichText.jsx";
import { imageUrl, imageSizeProps } from "../../imageUrl.js";

export default function TabShowcase({ tabs = [] }) {
  const [activeTab, setActiveTab] = useState(0);
  const current = tabs[activeTab] || tabs[0];
  return (
    <section className="py-5 overflow-hidden">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-5" data-aos="fade-right">
            <div className="accordion-custom">
              {tabs.map((item, index) => (
                <div
                  key={index}
                  className={`accordion-item-ui ${activeTab === index ? 'active' : ''}`}
                  onClick={() => setActiveTab(index)}
                >
                  <div className="d-flex align-items-center mb-2">
                    <i className={`${item.icon} me-3`}></i>
                    <h4 className="m-0">{item.title}</h4>
                  </div>
                  <div className="accordion-content">
                    <p className="text-muted"><RichText value={item.text} /></p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="col-lg-7 mt-5 mt-lg-0" data-aos="zoom-in">
            <div className="image-display shadow-lg rounded-4 overflow-hidden bg-white">
              {current && (
                <img
                  src={imageUrl(current.image) || undefined}
                  alt={current.image?.alt}
                  className="img-fluid fade-in-image"
                  key={activeTab} {...imageSizeProps(current.image)} />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
