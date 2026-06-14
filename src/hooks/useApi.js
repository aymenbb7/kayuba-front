import { useState, useEffect } from 'react';
import api from '../services/api';

export const useApi = (endpoint, defaultData = null) => {
    const [data, setData] = useState(defaultData);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await api.get(endpoint);
                setData(response.data);
            } catch (err) {
                setError(err.response?.data?.message || err.message || 'An error occurred');
            } finally {
                setLoading(false);
            }
        };

        if (endpoint) {
            fetchData();
        }
    }, [endpoint]);

    return { data, loading, error };
};
