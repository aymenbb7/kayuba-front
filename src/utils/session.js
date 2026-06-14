export const getSessionId = () => {
    let sessionId = localStorage.getItem('kayuba_session_id');
    if (!sessionId) {
        sessionId = crypto.randomUUID();
        localStorage.setItem('kayuba_session_id', sessionId);
    }
    return sessionId;
};

export const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-DZ', {
        style: 'currency',
        currency: 'DZD',
        minimumFractionDigits: 2,
    }).format(price);
};
