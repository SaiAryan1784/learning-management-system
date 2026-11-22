import { safeHref } from "../../safeHref";

export default function ContactInfo({ details = [], mapTitle, mapUrl, form = {} }) {
  return (
    <section className="contact-section">
      <div className="container">
        <div className="row gy-4">

          {/* Contact Info Side */}
          <div className="col-lg-5" data-aos="fade-right">
            <div className="info-wrap shadow-sm h-100">
              {details.map((item, i) => (
                <div className="info-item d-flex" key={i}>
                  <i className={`${item.icon} flex-shrink-0`}></i>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}

              <div className="contact-map mt-4">
                <iframe
                  title={mapTitle}
                  src={safeHref(mapUrl)}
                  width="100%" height="250" style={{ border: 0, borderRadius: '10px' }} allowFullScreen="" loading="lazy">
                </iframe>
              </div>
            </div>
          </div>

          {/* Contact Form Side. It has no submit handler today and still does not. */}
          <div className="col-lg-7" data-aos="fade-left">
            <form className="php-email-form shadow-sm h-100">
              <div className="row gy-4">
                <div className="col-md-6">
                  <label className="form-label">{form.nameLabel}</label>
                  <input type="text" name="name" className="login-ip" placeholder={form.namePlaceholder} required />
                </div>

                <div className="col-md-6">
                  <label className="form-label">{form.emailLabel}</label>
                  <input type="email" className="login-ip" name="email" placeholder={form.emailPlaceholder} required />
                </div>

                <div className="col-md-12">
                  <label className="form-label">{form.subjectLabel}</label>
                  <input type="text" className="login-ip" name="subject" placeholder={form.subjectPlaceholder} required />
                </div>

                <div className="col-md-12">
                  <label className="form-label">{form.messageLabel}</label>
                  <textarea className="login-ip" name="message" rows="6" placeholder={form.messagePlaceholder} required></textarea>
                </div>

                <div className="col-md-12 text-center">
                  <button type="submit" className="snd-btn">{form.submitLabel}</button>
                </div>
              </div>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
}
