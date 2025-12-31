import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-primary mt-auto">
      <div className="container mx-auto px-4 py-8">
        {/* Logo and Tagline */}
        <div className="text-center mb-6">
          <h3 className="text-3xl font-script text-dark mb-2">EventEase</h3>
          <p className="text-dark text-sm">Making campus events effortless</p>
        </div>

        {/* Navigation Links */}
        <div className="flex justify-center space-x-8 mb-6 text-sm">
          <Link to="/" className="text-dark hover:text-dark-light transition-colors">
            Home
          </Link>
          <Link to="/events" className="text-dark hover:text-dark-light transition-colors">
            Events
          </Link>
          <Link to="/about" className="text-dark hover:text-dark-light transition-colors">
            About
          </Link>
          <Link to="/contact" className="text-dark hover:text-dark-light transition-colors">
            Contact
          </Link>
          <Link to="/privacy" className="text-dark hover:text-dark-light transition-colors">
            Privacy Policy
          </Link>
        </div>

        {/* Social Media Icons */}
        <div className="flex justify-center space-x-4 mb-6">
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 bg-dark rounded-full flex items-center justify-center hover:bg-dark-light transition-colors"
          >
            <span className="text-white">f</span>
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 bg-dark rounded-full flex items-center justify-center hover:bg-dark-light transition-colors"
          >
            <span className="text-white">𝕏</span>
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 bg-dark rounded-full flex items-center justify-center hover:bg-dark-light transition-colors"
          >
            <span className="text-white">📷</span>
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 bg-dark rounded-full flex items-center justify-center hover:bg-dark-light transition-colors"
          >
            <span className="text-white">in</span>
          </a>
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 bg-dark rounded-full flex items-center justify-center hover:bg-dark-light transition-colors"
          >
            <span className="text-white">▶</span>
          </a>
        </div>

        {/* Copyright */}
        <div className="text-center text-dark text-xs">
          <p>&copy; 2024 EventEase. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
