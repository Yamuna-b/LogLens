import { useEffect, useRef } from 'react';

interface Shape {
  x: number;
  y: number;
  size: number;
  rotation: number;
  speed: number;
  type: 'triangle' | 'square' | 'hexagon';
  opacity: number;
}

export default function ShapeGridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const shapesRef = useRef<Shape[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initShapes();
    };

    const initShapes = () => {
      const shapeCount = Math.floor((canvas.width * canvas.height) / 15000);
      shapesRef.current = [];
      
      for (let i = 0; i < shapeCount; i++) {
        const types: ('triangle' | 'square' | 'hexagon')[] = ['triangle', 'square', 'hexagon'];
        shapesRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 30 + 10,
          rotation: Math.random() * Math.PI * 2,
          speed: (Math.random() - 0.5) * 0.02,
          type: types[Math.floor(Math.random() * types.length)],
          opacity: Math.random() * 0.3 + 0.1
        });
      }
    };

    const drawTriangle = (x: number, y: number, size: number, rotation: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(-size * 0.866, size * 0.5);
      ctx.lineTo(size * 0.866, size * 0.5);
      ctx.closePath();
      ctx.restore();
    };

    const drawSquare = (x: number, y: number, size: number, rotation: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.beginPath();
      ctx.rect(-size/2, -size/2, size, size);
      ctx.closePath();
      ctx.restore();
    };

    const drawHexagon = (x: number, y: number, size: number, rotation: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i;
        const xPos = size * Math.cos(angle);
        const yPos = size * Math.sin(angle);
        if (i === 0) {
          ctx.moveTo(xPos, yPos);
        } else {
          ctx.lineTo(xPos, yPos);
        }
      }
      ctx.closePath();
      ctx.restore();
    };

    const drawShapeGrid = () => {
      ctx.fillStyle = 'rgba(6, 0, 16, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw connecting lines
      ctx.strokeStyle = 'rgba(102, 126, 234, 0.1)';
      ctx.lineWidth = 1;
      
      shapesRef.current.forEach((shape, i) => {
        shapesRef.current.slice(i + 1).forEach(otherShape => {
          const distance = Math.sqrt(
            Math.pow(shape.x - otherShape.x, 2) + 
            Math.pow(shape.y - otherShape.y, 2)
          );
          
          if (distance < 200) {
            ctx.beginPath();
            ctx.moveTo(shape.x, shape.y);
            ctx.lineTo(otherShape.x, otherShape.y);
            ctx.globalAlpha = (1 - distance / 200) * 0.3;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        });
      });

      // Draw shapes
      shapesRef.current.forEach(shape => {
        ctx.fillStyle = `rgba(102, 126, 234, ${shape.opacity})`;
        ctx.strokeStyle = `rgba(240, 147, 251, ${shape.opacity * 0.5})`;
        ctx.lineWidth = 2;

        switch (shape.type) {
          case 'triangle':
            drawTriangle(shape.x, shape.y, shape.size, shape.rotation);
            break;
          case 'square':
            drawSquare(shape.x, shape.y, shape.size, shape.rotation);
            break;
          case 'hexagon':
            drawHexagon(shape.x, shape.y, shape.size, shape.rotation);
            break;
        }
        
        ctx.fill();
        ctx.stroke();

        // Animate shapes
        shape.rotation += shape.speed;
        shape.y += Math.sin(shape.rotation) * 0.5;
        
        // Wrap around screen
        if (shape.y < -50) shape.y = canvas.height + 50;
        if (shape.y > canvas.height + 50) shape.y = -50;
        if (shape.x < -50) shape.x = canvas.width + 50;
        if (shape.x > canvas.width + 50) shape.x = -50;
      });

      animationRef.current = requestAnimationFrame(drawShapeGrid);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    drawShapeGrid();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        background: '#060010'
      }}
    />
  );
}
