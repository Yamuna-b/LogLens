import { useState, useEffect } from 'react';

interface Step {
  title: string;
  body: string;
}

interface StepperProps {
  steps: Step[];
  className?: string;
  autoPlay?: boolean;
  interval?: number;
}

export default function Stepper({ steps, className = "", autoPlay = true, interval = 3000 }: StepperProps) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!autoPlay) return;

    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, interval);

    return () => clearInterval(timer);
  }, [autoPlay, interval, steps.length]);

  return (
    <div className={`stepper ${className}`}>
      <div className="stepper-header">
        {steps.map((_, index) => (
          <button
            key={index}
            className={`stepper-dot ${index === activeStep ? 'active' : ''}`}
            onClick={() => setActiveStep(index)}
            aria-label={`Go to step ${index + 1}`}
          />
        ))}
      </div>
      
      <div className="stepper-content">
        <div className="step-content">
          <h3>{steps[activeStep].title}</h3>
          <p>{steps[activeStep].body}</p>
        </div>
      </div>
      
      <div className="stepper-navigation">
        <button 
          onClick={() => setActiveStep((prev) => (prev - 1 + steps.length) % steps.length)}
          disabled={activeStep === 0}
          className="stepper-nav-btn prev"
        >
          ← Previous
        </button>
        <button 
          onClick={() => setActiveStep((prev) => (prev + 1) % steps.length)}
          disabled={activeStep === steps.length - 1}
          className="stepper-nav-btn next"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
