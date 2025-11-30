import React from 'react';
import './AnimatedBackground.css';

const AnimatedBackground: React.FC = () => {
  return (
    <div className="animated-background">
      {/* Floating geometric shapes */}
      <div className="shapes-container">
        {/* Cubes */}
        {[...Array(6)].map((_, i) => (
          <div key={`cube-${i}`} className={`cube cube-${i + 1}`}>
            <div className="face front"></div>
            <div className="face back"></div>
            <div className="face right"></div>
            <div className="face left"></div>
            <div className="face top"></div>
            <div className="face bottom"></div>
          </div>
        ))}
        
        {/* Floating spheres */}
        {[...Array(8)].map((_, i) => (
          <div key={`sphere-${i}`} className={`sphere sphere-${i + 1}`}></div>
        ))}
        
        {/* Floating rings */}
        {[...Array(4)].map((_, i) => (
          <div key={`ring-${i}`} className={`ring ring-${i + 1}`}></div>
        ))}
        
        {/* Code-like floating elements */}
        {[...Array(10)].map((_, i) => (
          <div key={`code-${i}`} className={`code-element code-${i + 1}`}>
            {i % 3 === 0 ? '</>' : i % 3 === 1 ? '{}' : '[]'}
          </div>
        ))}
      </div>
      
      {/* Gradient overlay */}
      <div className="gradient-overlay"></div>
      
      {/* Particle effect */}
      <div className="particles">
        {[...Array(50)].map((_, i) => (
          <div key={`particle-${i}`} className={`particle particle-${i + 1}`}></div>
        ))}
      </div>
    </div>
  );
};

export default AnimatedBackground;
