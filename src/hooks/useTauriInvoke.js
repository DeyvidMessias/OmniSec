/**
 * useTauriInvoke - Hook para chamadas Tauri com estado de loading/erro
 * 
 * Fornece interface consistente para invocar comandos do backend
 * com gerenciamento automático de estado.
 */

import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Hook genérico para invoke Tauri
 * @template T
 * @param {Function} invokeFn - Função de invoke (ex: greet, chatCompletion)
 * @returns {Object} { execute, loading, error, data, reset }
 */
export function useTauriInvoke(invokeFn) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const abortRef = useRef(false);

  const execute = useCallback(async (...args) => {
    if (loading) return;
    
    abortRef.current = false;
    setLoading(true);
    setError(null);
    
    try {
      const result = await invokeFn(...args);
      if (!abortRef.current) {
        setData(result);
      }
      return result;
    } catch (err) {
      if (!abortRef.current) {
        setError(err);
      }
      throw err;
    } finally {
      if (!abortRef.current) {
        setLoading(false);
      }
    }
  }, [invokeFn]);

  const reset = useCallback(() => {
    abortRef.current = true;
    setLoading(false);
    setError(null);
    setData(null);
  }, []);

  return { execute, loading, error, data, reset };
}

/**
 * Hook para invoke com parâmetros fixos (ex: readContext)
 * @param {Function} invokeFn
 * @param {Array} deps - Dependências para re-executar
 * @returns {Object} { loading, error, data, refetch }
 */
export function useTauriQuery(invokeFn, deps = []) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await invokeFn();
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [invokeFn]);

  // Executa na montagem e quando deps mudam
  useEffect(() => {
    fetch();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  const refetch = useCallback(() => fetch(), deps);

  return { loading, error, data, refetch };
}