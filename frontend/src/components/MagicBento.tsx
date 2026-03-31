interface BentoCard {
  title: string;
  body: string;
  icon?: string;
  size?: 'small' | 'medium' | 'large';
  color?: string;
}

interface MagicBentoProps {
  cards: BentoCard[];
  className?: string;
}

export default function MagicBento({ cards, className = "" }: MagicBentoProps) {
  return (
    <div className={`magic-bento ${className}`}>
      <div className="bento-grid">
        {cards.map((card, index) => (
          <div 
            key={index}
            className={`bento-card ${card.size || 'medium'} ${card.color || 'default'}`}
            style={{
              animationDelay: `${index * 0.1}s`
            }}
          >
            <div className="bento-content">
              {card.icon && <div className="bento-icon">{card.icon}</div>}
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
