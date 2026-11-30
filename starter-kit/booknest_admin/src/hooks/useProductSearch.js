import { useEffect, useRef, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch(params) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestSequence = useRef(0);

  useEffect(() => {
    const sequence = ++requestSequence.current;
    const controller = new AbortController();
    let timer;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get('/products', {
          params: {
            q: params.q,
            category: params.category,
            status: params.status,
            page: params.page,
            limit: params.limit || 8,
          },
          signal: controller.signal,
        });
        if (sequence !== requestSequence.current) return;
        setData(response.data.data || []);
        setTotal(Number(response.data.total) || 0);
      } catch (err) {
        if (controller.signal.aborted || sequence !== requestSequence.current) return;
        setError(
          err.response?.data?.message ||
          err.message ||
          'Không thể tải danh sách sản phẩm.'
        );
        setData([]);
      } finally {
        if (sequence === requestSequence.current) setLoading(false);
      }
    }

    timer = window.setTimeout(load, params.q ? 500 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [params.q, params.category, params.status, params.page, params.limit, params.reload]);

  return { data, total, loading, error };
}
