import SiteLink from "../SiteLink";

export default function PageTitle({ title, homeLink = {}, current }) {
  return (
    <div className="page-title light-background">
      <div className="container d-lg-flex justify-content-between align-items-center">
        <h1 className="mb-2 mb-lg-0">{title}</h1>
        <nav className="breadcrumbs">
          <ol>
            <li><SiteLink href={homeLink.href}>{homeLink.label}</SiteLink></li>
            <li className="current">{current}</li>
          </ol>
        </nav>
      </div>
    </div>
  );
}
