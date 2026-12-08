import { Flourish } from './Doodles';
import { Icon } from './Icon';

/** Closing page of the album. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page footer-inner">
        <Flourish />
        <p className="the-end hand">— the end —</p>
        <a className="pencil-link" href="#cover">
          <Icon name="arrow-up" />
          Back to cover
        </a>
      </div>
    </footer>
  );
}
