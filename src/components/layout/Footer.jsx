import React from 'react';
import { Link } from 'react-router-dom';
import { socialLinks } from '../../utils/social';
import './Footer.css';

const Footer = () => {
  

  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-content">
          <div className="footer-brand">
            <h2 className="footer-logo">TERUAKI TSUBOKURA</h2>
            <p className="footer-description">
              Media Artist / Creative Technologist
            </p>
          </div>
          
          <div className="footer-nav">
            <div className="footer-nav-column">
              <h3>Navigate</h3>
              <ul>
                <li>
                  <Link 
                    to="/" 
                  >
                    HOME
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/profile"
                  >
                    PROFILE
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/works"
                  >
                    WORKS
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/activity"
                  >
                    ACTIVITY
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/contact"
                  >
                    CONTACT
                  </Link>
                </li>
              </ul>
            </div>
            
            <div className="footer-nav-column">
              <h3>Connect</h3>
              <ul>
                {socialLinks.map((link) => (
                  <li key={link.name}>
                    <a 
                      href={link.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      {link.customIcon ? (
                        <i className={`fa-solid ${link.icon}`}></i>
                      ) : (
                        <i className={`fa-brands ${link.icon} fa-fw`}></i>
                      )} {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p className="copyright">
            &copy; {new Date().getFullYear()} TERUAKI TSUBOKURA. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
