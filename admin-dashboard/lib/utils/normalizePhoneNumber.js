export function normalizePhoneNumber(phoneNumber) {
    const cleaned = phoneNumber.replace(/[^0-9]/g, ''); // remove spaces, dashes, brackets

    if (cleaned.startsWith('0')) {
        // Convert local format (071...) to +94...
        return '+94' + cleaned.slice(1);
    } else if (cleaned.startsWith('94')) {
        return '+94' + cleaned.slice(2);
    } else if (cleaned.startsWith('+94')) {
        return '+94' + cleaned.slice(3);
    } else {
        return '+' + cleaned;
    }
}
