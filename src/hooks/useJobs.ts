import { useState, useEffect, useCallback } from 'react';
import { jobsApi, Job, JobSearchParams } from '../services/jobsApi';

interface UseJobsResult {
  jobs: Job[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  searchJobs: (params: JobSearchParams) => Promise<void>;
  clearSearch: () => void;
}

export const useJobs = (): UseJobsResult => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  const searchJobs = useCallback(async (params: JobSearchParams) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await jobsApi.searchJobs(params);
      setJobs(result.jobs);
      setTotalCount(result.totalCount);
    } catch (err) {
      setError('Erro ao buscar vagas. Tente novamente mais tarde.');
      console.error('Erro na busca de vagas:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSearch = useCallback(() => {
    setJobs([]);
    setTotalCount(0);
    setError(null);
  }, []);

  useEffect(() => {
    searchJobs({});
  }, [searchJobs]);

  return {
    jobs,
    loading,
    error,
    totalCount,
    searchJobs,
    clearSearch
  };
};