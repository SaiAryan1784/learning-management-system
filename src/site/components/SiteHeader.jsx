import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import SiteLink from "./SiteLink";
import { imageUrl, imageSizeProps } from "../imageUrl.js";

/**
 * The header. `chrome.headerStyle` is "menu" on the home page (logo, drop-down menu,
 * Login / Logout) and "logo-only" on the inner pages (a logo that links home).
 */
export default function SiteHeader({ logo = {}, logoHref, menu = [], loginLabel, loginHref, logoutLabel, contact = {}, chrome = {} }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate("/");
  };
  const alt = chrome.headerLogoAlt || logo.alt || "";

  if (chrome.headerStyle !== "menu") {
    return (
      <header className="main-hdr">
        <div className="mx-wd">
          <nav id="navbar">
            <div className="nav-container">
              <div className="logo">
                <SiteLink href={logoHref}>
                  <img src={imageUrl(logo) || undefined} className="nv-img" alt={alt} {...imageSizeProps(logo)} />
                </SiteLink>
              </div>
            </div>
          </nav>
        </div>
      </header>
    );
  }

  return (
    <header className="main-hdr">
      <div className="mx-wd">
        <nav id="navbar">
          <div className="nav-container">
            <div className="logo"><img src={imageUrl(logo) || undefined} className="nv-img" alt={alt} {...imageSizeProps(logo)} /> </div>
            <ul className={`nav-menu ${menuOpen ? "open" : ""}`}>
              <li className="nv-menu cls" onClick={(e) => { e.preventDefault(); setMenuOpen(false); }}><span className="nav-link">&times;</span></li>
              {menu.map((item, i) => {
                const children = item.children || [];
                if (children.length === 0) {
                  return (
                    <li className="nav-item" key={i}>
                      <SiteLink smooth={item.smooth} href={item.href} className="nav-link">{item.label}</SiteLink>
                    </li>
                  );
                }
                return (
                  <li className="nav-item" key={i}>
                    <SiteLink href={item.href} className="nav-link dropdown-toggle">{item.label}</SiteLink>
                    <ul className="dropdown-menu">
                      {children.map((child, j) => (
                        <li className="dropdown-item" key={j}>
                          <SiteLink href={child.href} className="dropdown-link">
                            <i className={child.icon}></i>
                            <p>{child.title} <span>{child.description}</span></p>
                          </SiteLink>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
              <li className="nav-item">
                {user ? (
                  <span className="nav-link" onClick={handleLogout} style={{ cursor: "pointer" }}>
                    {logoutLabel}
                  </span>
                ) : (
                  <SiteLink className="nav-link" href={loginHref}>{loginLabel}</SiteLink>
                )}
              </li>
              <li className="nv-item"><SiteLink className="nav-link" href={contact.href}>{contact.label}</SiteLink></li>
            </ul>
            <div className="hamburg" onClick={() => setMenuOpen(true)}>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
