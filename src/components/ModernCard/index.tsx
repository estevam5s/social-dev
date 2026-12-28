import React from 'react';
import {
  Box,
  Card,
  CardProps,
  useColorModeValue
} from '@chakra-ui/react';

interface ModernCardProps extends CardProps {
  children: React.ReactNode;
  glowColor?: string;
  hoverEffect?: boolean;
}

export const ModernCard: React.FC<ModernCardProps> = ({
  children,
  glowColor = 'blue.500',
  hoverEffect = true,
  ...props
}) => {
  const bgColor = useColorModeValue('rgba(255, 255, 255, 0.9)', 'rgba(26, 32, 44, 0.9)');
  const borderColor = useColorModeValue('rgba(226, 232, 240, 0.8)', 'rgba(74, 85, 104, 0.8)');
  const shadowColor = useColorModeValue('rgba(0, 0, 0, 0.1)', 'rgba(0, 0, 0, 0.3)');

  return (
    <Card
      bg={bgColor}
      backdropFilter="blur(20px)"
      border="1px solid"
      borderColor={borderColor}
      borderRadius="20px"
      boxShadow={`0 8px 32px 0 ${shadowColor}`}
      position="relative"
      overflow="hidden"
      transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
      _hover={hoverEffect ? {
        transform: 'translateY(-8px)',
        boxShadow: `0 20px 40px 0 ${shadowColor}`,
        borderColor: glowColor,
      } : {}}
      _before={hoverEffect ? {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `linear-gradient(135deg, transparent, ${glowColor}20, transparent)`,
        opacity: 0,
        transition: 'opacity 0.3s ease',
        pointerEvents: 'none'
      } : {}}
      sx={hoverEffect ? {
        '&:hover::before': {
          opacity: 1
        }
      } : {}}
      {...props}
    >
      <Box position="relative" zIndex={1}>
        {children}
      </Box>
    </Card>
  );
};