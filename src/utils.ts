/**
 * Formats a WhatsApp URL with the given phone number and message.
 * @param phoneNumber The phone number (including country code, no +)
 * @param message The message to encode
 * @returns The full WhatsApp URL
 */
export const formatWhatsAppUrl = (phoneNumber: string, message: string): string => {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    const encodedMessage = encodeURIComponent(message);
    return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedMessage}`;
};

/**
 * Default formatter for the receipt style message.
 */
export const defaultReceiptFormatter = (
    items: Array<{ name: string; quantity: number; price: number }>,
    total: number,
    currency: string,
    storeName: string
): string => {
    const lineItems = items.map(item =>
        `• ${item.quantity}x ${item.name} (${currency}${item.price * item.quantity})`
    ).join('\n');

    return `Hello *${storeName}*, I'd like to place an order:
----------------
${lineItems}
----------------
*Total: ${currency}${total}*

Please confirm availability.`;
};
