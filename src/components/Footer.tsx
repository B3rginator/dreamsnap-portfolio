import { Icon } from './Icon';

export function Footer() {
  return (
    <footer className="footer">
      <p className="eyebrow">DreamSnaps — a personal gallery of results and Moonstones</p>
      <a className="ulink" href="#featured">
        Back to top
        <Icon name="arrow-up" />
      </a>
    </footer>
  );
}
