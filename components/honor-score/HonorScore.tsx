import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useHonorScore } from '../../contexts/HonorScoreContext';
import { HonorScoreDetailsModal } from './HonorScoreDetailsModal';

const CIRCLE_SIZE = 48;
const STROKE_WIDTH = 5;
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const HonorScore: React.FC = () => {
  const { scoreData, tierInfo } = useHonorScore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const score = Math.round(scoreData.score);
  const progress = score / 100;

  // FIX: Define variants for framer-motion animations to fix prop type errors.
  const circleVariants = {
    hidden: { strokeDashoffset: CIRCUMFERENCE },
    visible: { strokeDashoffset: CIRCUMFERENCE * (1 - progress) },
  };

  return (
    <>
      <button 
        onClick={() => setIsModalOpen(true)}
        className="relative w-12 h-12 group focus:outline-none"
        title={`Honor Score: ${score}/100 - ${tierInfo.tier}`}
      >
        <svg width={CIRCLE_SIZE} height={CIRCLE_SIZE} viewBox={`0 0 ${CIRCLE_SIZE} ${CIRCLE_SIZE}`} className="-rotate-90">
          <circle
            cx={CIRCLE_SIZE / 2}
            cy={CIRCLE_SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE_WIDTH}
            className="stroke-gray-200"
            fill="transparent"
          />
          <motion.circle
            cx={CIRCLE_SIZE / 2}
            cy={CIRCLE_SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE_WIDTH}
            fill="transparent"
            stroke={tierInfo.color}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            variants={circleVariants}
            initial="hidden"
            animate="visible"
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-gray-800 group-hover:scale-110 transition-transform">
            {score}
          </span>
        </div>
      </button>
      <HonorScoreDetailsModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};