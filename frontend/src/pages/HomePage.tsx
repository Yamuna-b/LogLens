import { Link } from "react-router-dom";
import TiltCard from '../../components/reactbits/TiltCard';
import GradientText from '../../components/reactbits/GradientText';
import ScrollReveal from '../../components/reactbits/ScrollReveal';
import ClickSpark from '../../components/reactbits/ClickSpark';
import CountUp from '../../components/reactbits/CountUp';
import SpotlightCard from '../../components/reactbits/SpotlightCard';
import GlareHover from '../../components/reactbits/GlareHover';
import Beams from '../../components/reactbits/Beams';
import Particles from '../../components/reactbits/Particles';
import ErrorBoundary from '../components/ErrorBoundary';

export default function HomePage() {
  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <ErrorBoundary>
        <Beams />
      </ErrorBoundary>
      <ErrorBoundary>
        <Particles 
          particleColors={['#667eea', '#764ba2', '#f093fb']}
          particleCount={50}
          speed={0.2}
          className="particle-effect"
        />
      </ErrorBoundary>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="hero">
          <GradientText
            colors={["#667eea", "#764ba2", "#f093fb", "#4ecdc4"]}
            animationSpeed={4}
            showBorder={false}
            className="hero-title"
          >
            LogBeacon
          </GradientText>
          <p className="tagline-large">The next-generation logging & incident management platform</p>
        <p className="description">
          Transform your application monitoring with intelligent log aggregation, automated incident detection
          and AI-powered insights. Built for modern engineering teams who demand reliability and speed.
        </p>
        <div className="cta-buttons">
          <ClickSpark>
            <Link to="/logs" className="btn">Start Monitoring</Link>
          </ClickSpark>
        </div>
      </div>

      <ScrollReveal scrollContainerRef={null}>
        <div className="stats-section">
          <div className="stats-grid">
            <SpotlightCard className="stat-card">
              <div className="stat-content">
                <h3><CountUp from={0} to={1000000} duration={3} separator="," onStart={() => {}} onEnd={() => {}} />+</h3>
                <p>Logs Processed Daily</p>
              </div>
            </SpotlightCard>
            <SpotlightCard className="stat-card">
              <div className="stat-content">
                <h3><CountUp from={0} to={99.9} duration={3} onStart={() => {}} onEnd={() => {}} />%</h3>
                <p>Uptime SLA</p>
              </div>
            </SpotlightCard>
            <SpotlightCard className="stat-card">
              <div className="stat-content">
                <h3><CountUp from={0} to={50} duration={3} onStart={() => {}} onEnd={() => {}} />ms</h3>
                <p>Average Response Time</p>
              </div>
            </SpotlightCard>
            <SpotlightCard className="stat-card">
              <div className="stat-content">
                <h3><CountUp from={0} to={1000} duration={3} separator="," onStart={() => {}} onEnd={() => {}} />+</h3>
                <p>Active Deployments</p>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal scrollContainerRef={null}>
        <div className="features">
          <GlareHover>
            <TiltCard>
              <div className="feature-card enhanced">
                <div className="feature-icon">📊</div>
                <h3>Real-time Log Aggregation</h3>
                <p>Collect and centralize logs from all your microservices with advanced filtering, search and real-time streaming capabilities.</p>
                <div className="feature-tech">
                  <span className="tech-tag">WebSocket</span>
                  <span className="tech-tag">Streaming</span>
                </div>
              </div>
            </TiltCard>
          </GlareHover>
          <GlareHover>
            <TiltCard>
              <div className="feature-card enhanced">
                <div className="feature-icon">🚨</div>
                <h3>Smart Incident Management</h3>
                <p>Automatically group related error logs into incidents. Track resolution progress with status updates and team collaboration.</p>
                <div className="feature-tech">
                  <span className="tech-tag">Auto-grouping</span>
                  <span className="tech-tag">Real-time</span>
                </div>
              </div>
            </TiltCard>
          </GlareHover>
          <GlareHover>
            <TiltCard>
              <div className="feature-card enhanced">
                <div className="feature-icon">🤖</div>
                <h3>AI-Powered Insights</h3>
                <p>Leverage OpenAI integration for automatic incident summaries, root cause analysis and actionable recommendations.</p>
                <div className="feature-tech">
                  <span className="tech-tag">OpenAI</span>
                  <span className="tech-tag">ML Analysis</span>
                </div>
              </div>
            </TiltCard>
          </GlareHover>
          <GlareHover>
            <TiltCard>
              <div className="feature-card enhanced">
                <div className="feature-icon">⚡</div>
                <h3>High Performance</h3>
                <p>Built with modern technologies for lightning-fast log ingestion, sub-second queries and scalable architecture.</p>
                <div className="feature-tech">
                  <span className="tech-tag">Optimized</span>
                  <span className="tech-tag">Scalable</span>
                </div>
              </div>
            </TiltCard>
          </GlareHover>
          <GlareHover>
            <TiltCard>
              <div className="feature-card enhanced">
                <div className="feature-icon">🔒</div>
                <h3>Enterprise Security</h3>
                <p>Role-based access control, audit logs and compliance-ready features for enterprise deployments.</p>
                <div className="feature-tech">
                  <span className="tech-tag">RBAC</span>
                  <span className="tech-tag">SOC2</span>
                </div>
              </div>
            </TiltCard>
          </GlareHover>
          <GlareHover>
            <TiltCard>
              <div className="feature-card enhanced">
                <div className="feature-icon">🛠️</div>
                <h3>Developer Experience</h3>
                <p>RESTful APIs, comprehensive SDKs and developer-friendly tools for seamless integration.</p>
                <div className="feature-tech">
                  <span className="tech-tag">REST API</span>
                  <span className="tech-tag">SDKs</span>
                </div>
              </div>
            </TiltCard>
          </GlareHover>
        </div>
      </ScrollReveal>

      <ScrollReveal scrollContainerRef={null}>
        <div className="testimonials-section">
          <h2 className="section-title">Trusted by Modern Engineering Teams</h2>
          <div className="testimonials-grid">
            <SpotlightCard className="testimonial-card">
              <div className="testimonial-content">
                <div className="testimonial-text">
                  "LogBeacon transformed our incident response time from hours to minutes. The AI summaries are game-changers."
                </div>
                <div className="testimonial-author">
                  <div className="author-info">
                    <h4>Sarah Chen</h4>
                    <p>DevOps Lead @ TechCorp</p>
                  </div>
                </div>
              </div>
            </SpotlightCard>
            <SpotlightCard className="testimonial-card">
              <div className="testimonial-content">
                <div className="testimonial-text">
                  "Finally, a logging solution that just works. Real-time aggregation and smart incident grouping saved us countless hours."
                </div>
                <div className="testimonial-author">
                  <div className="author-info">
                    <h4>Michael Rodriguez</h4>
                    <p>Senior SRE @ StartupXYZ</p>
                  </div>
                </div>
              </div>
            </SpotlightCard>
            <SpotlightCard className="testimonial-card">
              <div className="testimonial-content">
                <div className="testimonial-text">
                  "The developer experience is outstanding. Integration took minutes, not days. Best logging platform we've used."
                </div>
                <div className="testimonial-author">
                  <div className="author-info">
                    <h4>Emily Johnson</h4>
                    <p>Backend Engineer @ CloudScale</p>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal scrollContainerRef={null}>
        <div className="integrations-section">
          <h2 className="section-title">Seamless Integrations</h2>
          <p className="section-subtitle">Works perfectly with your favorite tools and frameworks</p>
          <div className="integrations-grid">
            <div className="integration-item">
              <div className="integration-icon">⚛️</div>
              <span>React</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">🟢</div>
              <span>Node.js</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">🐍</div>
              <span>Python</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">☕</div>
              <span>Java</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">🐹</div>
              <span>Go</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">🦀</div>
              <span>Rust</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">🐳</div>
              <span>Docker</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">☸️</div>
              <span>Kubernetes</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">🔧</div>
              <span>Express</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">🚀</div>
              <span>FastAPI</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">🍃</div>
              <span>Spring Boot</span>
            </div>
            <div className="integration-item">
              <div className="integration-icon">📊</div>
              <span>Grafana</span>
            </div>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal scrollContainerRef={null}>
        <div className="getting-started card">
          <h2>Quick Start</h2>
          <ol>
            <li><strong>Send your first log:</strong> Use the <Link to="/ingest">Send log</Link> form or POST to <code>/api/logs</code> from your application</li>
            <li><strong>Explore logs:</strong> Browse and filter your <Link to="/logs">logs</Link> with advanced search and real-time updates</li>
            <li><strong>Manage incidents:</strong> Create incidents and link related logs from the <Link to="/incidents">Incidents</Link> dashboard</li>
            <li><strong>Get AI insights:</strong> Enable OpenAI integration for automatic incident analysis and summaries</li>
          </ol>
          <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--accent-light)', borderRadius: '8px' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text)' }}>
              <strong>Pro tip:</strong> LogBeacon works great with popular frameworks like Express, FastAPI, Spring Boot and more!
            </p>
          </div>
        </div>
      </ScrollReveal>
      </div>
    </div>

  );
}