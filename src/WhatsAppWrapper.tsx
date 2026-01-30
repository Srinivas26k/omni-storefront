import React, { ReactNode } from 'react';
import { MessageCircle } from 'lucide-react';
import { formatWhatsAppUrl } from './utils';

export interface WhatsAppWrapperProps {
    /** The WhatsApp number (including country code, without +) */
    phoneNumber: string;
    /** The message to pre-fill */
    message?: string;
    /** Custom content to be wrapped */
    children?: ReactNode;
    /** Optional class name for the container */
    className?: string;
    /** Whether to use a simple button style if no children provided */
    defaultStyle?: boolean;
}

/**
 * A wrapper component that redirects to WhatsApp on click.
 * Can be used to wrap a button, or just provide default styling.
 */
export const WhatsAppWrapper = ({
    phoneNumber,
    message = "Hello, I'm interested in your services.",
    children,
    className = "",
    defaultStyle = false
}: WhatsAppWrapperProps) => {

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent bubbling if nested
        const url = formatWhatsAppUrl(phoneNumber, message);
        window.open(url, '_blank');
    };

    if (defaultStyle && !children) {
        return (
            <button
                onClick={handleClick}
                className={`inline-flex items-center gap-2 bg-[#25D366] text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity ${className}`}
            >
                <MessageCircle size={20} />
                <span>Chat on WhatsApp</span>
            </button>
        );
    }

    return (
        <div onClick={handleClick} className={`cursor-pointer ${className}`} role="button" tabIndex={0}>
            {children}
        </div>
    );
};

export default WhatsAppWrapper;
