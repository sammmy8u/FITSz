import React from 'react';

export const GlowBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none bg-[#0A0506]"
    >
      {/* Deep Burgundy Top Left Glow */}
      <div
        className="absolute -top-[10%] -left-[10%] w-[620px] h-[620px] rounded-full bg-[#5E1226]/40"
        style={{ filter: 'blur(120px)' }}
      />

      {/* Radiant Gold Top Right Accent */}
      <div
        className="absolute top-[5%] -right-[5%] w-[480px] h-[480px] rounded-full bg-[#D4AF37]/18"
        style={{ filter: 'blur(130px)' }}
      />

      {/* Deep Burgundy Central / Mid Left Glow */}
      <div
        className="absolute top-[38%] -left-[12%] w-[680px] h-[680px] rounded-full bg-[#3B0A17]/65"
        style={{ filter: 'blur(130px)' }}
      />

      {/* Bright Burgundy Mid-Right Glow */}
      <div
        className="absolute top-[48%] -right-[8%] w-[580px] h-[580px] rounded-full bg-[#7A1A33]/30"
        style={{ filter: 'blur(120px)' }}
      />

      {/* Warm Dark Gold Lower Ambient Glow */}
      <div
        className="absolute bottom-[10%] left-[25%] w-[520px] h-[520px] rounded-full bg-[#B08A25]/18"
        style={{ filter: 'blur(125px)' }}
      />

      {/* Deep Burgundy Bottom Right Anchor */}
      <div
        className="absolute -bottom-[8%] -right-[5%] w-[600px] h-[600px] rounded-full bg-[#3B0A17]/70"
        style={{ filter: 'blur(130px)' }}
      />
    </div>
  );
};
