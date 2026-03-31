interface ClickSparkButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
  variant?: 'primary' | 'secondary';
}

export default function ClickSparkButton({ 
  children, 
  onClick, 
  href, 
  className = "", 
  variant = 'primary' 
}: ClickSparkButtonProps) {
  const handleClick = (e: React.MouseEvent) => {
    // Create spark effect
    const spark = document.createElement('div');
    
    spark.className = 'click-spark';
    spark.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      width: 20px;
      height: 20px;
      background: ${variant === 'primary' ? '#667eea' : '#4ecdc4'};
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      animation: spark-animation 0.6s ease-out forwards;
    `;
    
    document.body.appendChild(spark);
    
    setTimeout(() => {
      document.body.removeChild(spark);
    }, 600);
    
    if (onClick) onClick();
  };

  const buttonClass = `click-spark-btn ${variant} ${className}`;

  if (href) {
    return (
      <a href={href} className={buttonClass} onClick={handleClick}>
        {children}
      </a>
    );
  }

  return (
    <button className={buttonClass} onClick={handleClick}>
      {children}
    </button>
  );
}
