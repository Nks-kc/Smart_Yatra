import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import '../styles/LandingPage.css';

const LandingPage = () => {
  const features = [
    {
      icon: '📍',
      title: 'Real-Time Tracking',
      description: 'Track your bus in real-time and know exactly when it will arrive at your stop'
    },
    {
      icon: '💳',
      title: 'Contactless Payment',
      description: 'Pay your fare automatically using QR codes and your digital wallet'
    },
    {
      icon: '🗺️',
      title: 'Route Planning',
      description: 'Find the best routes and connections for your journey across Nepal'
    },
    {
      icon: '🚌',
      title: 'Smart Coordination',
      description: 'Better coordination between drivers and passengers for efficient travel'
    }
  ];

  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="navbar">
        <div className="container">
          <motion.div 
            className="nav-content"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="logo">
              <span className="logo-icon">🚌</span>
              <span className="logo-text">SMART YATRA</span>
            </div>
            <div className="nav-links">
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/signup" className="btn btn-primary">Get Started</Link>
            </div>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <motion.div 
              className="hero-text"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="hero-title">
                Making Nepal's
                <br />
                <span className="gradient-text">Public Transport</span>
                <br />
                Smarter
              </h1>
              <p className="hero-description">
                Experience seamless bus travel with real-time tracking, contactless payments, 
                and smart route planning. Smart Yatra brings modern technology to Nepal's public transport system.
              </p>
              <div className="hero-buttons">
                <Link to="/signup" className="btn btn-primary btn-large">
                  Start Your Journey
                </Link>
                <Link to="/login" className="btn btn-outline btn-large">
                  Login
                </Link>
              </div>
            </motion.div>

            <motion.div 
              className="hero-visual"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="phone-mockup">
                <div className="phone-screen">
                  <div className="screen-content">
                    <div className="screen-header">
                      <span>SMART YATRA</span>
                      <span>Rs. 20</span>
                    </div>
                    <div className="screen-map"></div>
                    <div className="screen-actions">
                      <button className="screen-btn primary">Find Bus</button>
                      <button className="screen-btn secondary">My Routes</button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <motion.div 
            className="section-header"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">Why Choose Smart Yatra?</h2>
            <p className="section-subtitle">
              Modern features designed to make public transport more accessible and efficient
            </p>
          </motion.div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <motion.div 
                key={index}
                className="feature-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8 }}
              >
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="container">
          <motion.div 
            className="section-header"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">
              Simple steps to transform your daily commute
            </p>
          </motion.div>

          <div className="steps-grid">
            {[
              { num: '1', title: 'Sign Up', desc: 'Create your account as a passenger or driver in seconds' },
              { num: '2', title: 'Find Your Bus', desc: 'Search for buses and track them in real-time' },
              { num: '3', title: 'Scan & Travel', desc: 'Scan QR code when boarding and alighting' },
              { num: '4', title: 'Auto Payment', desc: 'Fare is automatically calculated and deducted' }
            ].map((step, index) => (
              <motion.div 
                key={index}
                className="step-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="step-number">{step.num}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-description">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <motion.div 
            className="cta-content"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="cta-title">Ready to Transform Your Commute?</h2>
            <p className="cta-subtitle">
              Join thousands of users already enjoying smarter public transport
            </p>
            <div className="cta-buttons">
              <Link to="/signup" className="btn btn-primary btn-large">
                Sign Up Now
              </Link>
              <Link to="/login" className="btn btn-outline btn-large">
                Already have an account?
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <div className="logo">
                <span className="logo-icon">🚌</span>
                <span className="logo-text">SMART YATRA</span>
              </div>
              <p className="footer-tagline">Making Nepal's Public Transport Smarter</p>
            </div>
            <div className="footer-links">
              <div className="footer-column">
                <h4>Product</h4>
                <a href="#">Features</a>
                <a href="#">How It Works</a>
                <a href="#">Pricing</a>
              </div>
              <div className="footer-column">
                <h4>Company</h4>
                <a href="#">About Us</a>
                <a href="#">Contact</a>
                <a href="#">Careers</a>
              </div>
              <div className="footer-column">
                <h4>Legal</h4>
                <a href="#">Privacy Policy</a>
                <a href="#">Terms of Service</a>
                <a href="#">Support</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 Smart Yatra. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
