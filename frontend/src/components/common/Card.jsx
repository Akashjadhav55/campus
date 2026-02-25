import React from 'react';

const Card = ({ children, className = '', hover = false, padding = true }) => {
    const hoverClass = hover ? 'hover:shadow-lg transition-shadow duration-200' : '';
    const paddingClass = padding ? 'p-6' : '';
    
    return (
        <div className={`bg-white rounded-lg shadow-md ${hoverClass} ${paddingClass} ${className}`}>
            {children}
        </div>
    );
};

export const CardHeader = ({ children, className = '' }) => (
    <div className={`border-b pb-4 mb-4 ${className}`}>
        {children}
    </div>
);

export const CardTitle = ({ children, className = '' }) => (
    <h3 className={`text-xl font-semibold text-gray-900 ${className}`}>
        {children}
    </h3>
);

export const CardContent = ({ children, className = '' }) => (
    <div className={className}>
        {children}
    </div>
);

export const CardFooter = ({ children, className = '' }) => (
    <div className={`border-t pt-4 mt-4 ${className}`}>
        {children}
    </div>
);

export default Card;
