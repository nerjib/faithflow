import React from 'react';
import { View, ViewProps } from 'react-native';
import { MotiView } from 'moti';

interface GlassCardProps extends ViewProps {
    children: React.ReactNode;
    className?: string;
    delay?: number;
}

export const GlassCard = ({ children, className, delay = 0, ...props }: GlassCardProps) => {
    return (
        <MotiView
            from={{ opacity: 0, scale: 0.95, translateY: 10 }}
            animate={{ opacity: 1, scale: 1, translateY: 0 }}
            transition={{ type: 'spring', delay }}
            className={`bg-white/5 border border-white/10 rounded-3xl p-6 overflow-hidden ${className}`}
            {...props}
        >
            {children}
        </MotiView>
    );
};
