import axios from 'axios';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salary?: string;
  jobType: 'full-time' | 'part-time' | 'contract' | 'internship';
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead';
  technologies: string[];
  postedDate: string;
  applyUrl: string;
  remote: boolean;
  category: 'desenvolvimento' | 'infraestrutura' | 'devops' | 'redes' | 'manutencao' | 'qa' | 'design' | 'dados';
}

export interface JobSearchParams {
  query?: string;
  location?: string;
  category?: string;
  jobType?: string;
  experienceLevel?: string;
  remote?: boolean;
  salaryMin?: number;
  salaryMax?: number;
  page?: number;
  limit?: number;
}

const SERPAPI_KEY = 'REMOVIDO_USE_O_ENV';

const mockJobs: Job[] = [
  {
    id: '1',
    title: 'Desenvolvedor React Senior',
    company: 'Tech Solutions',
    location: 'São Paulo, SP',
    description: 'Desenvolvedor React experiente para liderar equipe de frontend. Conhecimentos em TypeScript, Redux e testes são essenciais.',
    salary: 'R$ 12.000 - R$ 18.000',
    jobType: 'full-time',
    experienceLevel: 'senior',
    technologies: ['React', 'TypeScript', 'Redux', 'Jest'],
    postedDate: '2025-01-10',
    applyUrl: 'https://techsolutions.com/jobs/1',
    remote: true,
    category: 'desenvolvimento'
  },
  {
    id: '2',
    title: 'DevOps Engineer',
    company: 'CloudTech',
    location: 'Rio de Janeiro, RJ',
    description: 'Especialista em DevOps para gerenciar infraestrutura cloud e pipelines CI/CD.',
    salary: 'R$ 10.000 - R$ 15.000',
    jobType: 'full-time',
    experienceLevel: 'mid',
    technologies: ['AWS', 'Docker', 'Kubernetes', 'Jenkins'],
    postedDate: '2025-01-09',
    applyUrl: 'https://cloudtech.com/jobs/2',
    remote: false,
    category: 'devops'
  },
  {
    id: '3',
    title: 'Analista de Infraestrutura',
    company: 'DataCenter Pro',
    location: 'Brasília, DF',
    description: 'Profissional para monitoramento e manutenção de servidores e redes corporativas.',
    salary: 'R$ 6.000 - R$ 9.000',
    jobType: 'full-time',
    experienceLevel: 'mid',
    technologies: ['Windows Server', 'Linux', 'VMware', 'Active Directory'],
    postedDate: '2025-01-08',
    applyUrl: 'https://datacenter.com/jobs/3',
    remote: false,
    category: 'infraestrutura'
  },
  {
    id: '4',
    title: 'Python Developer',
    company: 'AI Innovations',
    location: 'Belo Horizonte, MG',
    description: 'Desenvolvedor Python para projetos de machine learning e análise de dados.',
    salary: 'R$ 8.000 - R$ 12.000',
    jobType: 'full-time',
    experienceLevel: 'mid',
    technologies: ['Python', 'Django', 'PostgreSQL', 'Pandas'],
    postedDate: '2025-01-07',
    applyUrl: 'https://aiinnovations.com/jobs/4',
    remote: true,
    category: 'desenvolvimento'
  },
  {
    id: '5',
    title: 'Técnico de Redes',
    company: 'NetWork Solutions',
    location: 'Porto Alegre, RS',
    description: 'Técnico especializado em configuração e manutenção de redes corporativas.',
    salary: 'R$ 4.000 - R$ 6.000',
    jobType: 'full-time',
    experienceLevel: 'entry',
    technologies: ['Cisco', 'Mikrotik', 'TCP/IP', 'VLAN'],
    postedDate: '2025-01-06',
    applyUrl: 'https://networksolutions.com/jobs/5',
    remote: false,
    category: 'redes'
  },
  {
    id: '6',
    title: 'QA Automation Engineer',
    company: 'Quality First',
    location: 'São Paulo, SP',
    description: 'Engenheiro de QA para automação de testes em aplicações web e mobile.',
    salary: 'R$ 9.000 - R$ 13.000',
    jobType: 'full-time',
    experienceLevel: 'senior',
    technologies: ['Selenium', 'Cypress', 'Appium', 'JavaScript'],
    postedDate: '2025-01-05',
    applyUrl: 'https://qualityfirst.com/jobs/6',
    remote: true,
    category: 'qa'
  }
];

export const jobsApi = {
  async searchJobs(params: JobSearchParams): Promise<{ jobs: Job[]; totalCount: number }> {
    try {
      const queryTerms = [];
      
      // Adicionar termo principal
      if (params.query) {
        queryTerms.push(params.query);
      } else {
        queryTerms.push('desenvolvedor OR programador OR "analista de sistemas" OR DevOps OR infraestrutura OR "técnico de TI"');
      }

      // Adicionar categoria específica
      if (params.category) {
        const categoryTerms = {
          desenvolvimento: 'desenvolvedor OR programador OR frontend OR backend OR fullstack',
          infraestrutura: 'infraestrutura OR servidor OR vmware OR "active directory"',
          devops: 'devops OR "site reliability" OR kubernetes OR docker OR jenkins',
          redes: 'redes OR cisco OR mikrotik OR "administrador de redes"',
          manutencao: 'suporte OR "help desk" OR manutenção OR "técnico de informática"',
          qa: 'qa OR "quality assurance" OR teste OR testador',
          design: 'ui OR ux OR designer OR "user experience"',
          dados: '"data analyst" OR "cientista de dados" OR "business intelligence"'
        };
        queryTerms.push(`(${categoryTerms[params.category as keyof typeof categoryTerms]})`);
      }

      const searchQuery = queryTerms.join(' AND ');
      
      console.log('Buscando vagas com SerpApi:', searchQuery);
      
      const response = await axios.get('https://serpapi.com/search.json', {
        params: {
          engine: 'google_jobs',
          q: searchQuery,
          location: params.location || 'Brasil',
          api_key: SERPAPI_KEY,
          num: params.limit || 20,
          start: ((params.page || 1) - 1) * (params.limit || 20),
          hl: 'pt'
        },
        timeout: 15000
      });

      const result = response.data;

      console.log('Resposta da SerpApi:', result);

      const jobs = result.jobs_results?.map((job: any, index: number) => ({
        id: job.job_id || `job_${index}_${Date.now()}`,
        title: job.title || 'Título não disponível',
        company: job.company_name || 'Empresa não informada',
        location: job.location || 'Localização não informada',
        description: job.description || job.snippet || 'Descrição não disponível',
        salary: job.salary || job.salaries?.[0] || 'Salário não informado',
        jobType: mapJobType(job.schedule_type),
        experienceLevel: mapExperienceLevel(job.title, job.description),
        technologies: extractTechnologies((job.description || job.snippet || job.title || '') + ' ' + (job.company_name || '')),
        postedDate: job.posted_at || new Date().toISOString().split('T')[0],
        applyUrl: job.apply_options?.[0]?.link || job.share_link || '#',
        remote: isRemoteJob(job.location, job.description, job.title),
        category: categorizeJob(job.title || '', job.description || job.snippet || '')
      })) || [];

      console.log(`${jobs.length} vagas processadas`);

      // Se não encontrou vagas reais, usar alguns dados mock misturados
      if (jobs.length === 0) {
        console.log('Nenhuma vaga encontrada na API, usando dados mock');
        return this.searchMockJobs(params);
      }

      return {
        jobs: jobs.filter((job: Job) => job.title && job.company), // Filtrar vagas válidas
        totalCount: result.search_information?.total_results || jobs.length
      };
    } catch (error) {
      console.error('Erro ao buscar vagas na SerpApi:', error);
      console.log('Fallback para dados mock');
      return this.searchMockJobs(params);
    }
  },

  searchMockJobs(params: JobSearchParams): { jobs: Job[]; totalCount: number } {
    let filteredJobs = [...mockJobs];

    if (params.query) {
      const query = params.query.toLowerCase();
      filteredJobs = filteredJobs.filter(job => 
        job.title.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        job.technologies.some(tech => tech.toLowerCase().includes(query)) ||
        job.company.toLowerCase().includes(query)
      );
    }

    if (params.location) {
      filteredJobs = filteredJobs.filter(job => 
        job.location.toLowerCase().includes(params.location!.toLowerCase())
      );
    }

    if (params.category) {
      filteredJobs = filteredJobs.filter(job => job.category === params.category);
    }

    if (params.jobType) {
      filteredJobs = filteredJobs.filter(job => job.jobType === params.jobType);
    }

    if (params.experienceLevel) {
      filteredJobs = filteredJobs.filter(job => job.experienceLevel === params.experienceLevel);
    }

    if (params.remote !== undefined) {
      filteredJobs = filteredJobs.filter(job => job.remote === params.remote);
    }

    const page = params.page || 1;
    const limit = params.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    return {
      jobs: filteredJobs.slice(startIndex, endIndex),
      totalCount: filteredJobs.length
    };
  }
};

function extractTechnologies(description: string): string[] {
  const techKeywords = [
    'React', 'Vue', 'Angular', 'JavaScript', 'TypeScript', 'Node.js', 'Python', 'Java',
    'PHP', 'C#', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin', 'Flutter', 'React Native',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Jenkins', 'GitLab', 'Terraform',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Elasticsearch', 'Kafka', 'RabbitMQ',
    'Linux', 'Windows Server', 'VMware', 'Active Directory', 'Cisco', 'Mikrotik'
  ];

  return techKeywords.filter(tech => 
    description.toLowerCase().includes(tech.toLowerCase())
  ).slice(0, 5);
}

function mapJobType(scheduleType: string): Job['jobType'] {
  if (!scheduleType) return 'full-time';
  
  const type = scheduleType.toLowerCase();
  if (type.includes('part') || type.includes('meio')) return 'part-time';
  if (type.includes('contract') || type.includes('freelance') || type.includes('temporário')) return 'contract';
  if (type.includes('intern') || type.includes('estágio')) return 'internship';
  
  return 'full-time';
}

function mapExperienceLevel(title: string, description: string): Job['experienceLevel'] {
  const content = `${title || ''} ${description || ''}`.toLowerCase();
  
  if (content.includes('senior') || content.includes('sênior') || content.includes('sr.') || content.includes('pleno/senior')) {
    return 'senior';
  }
  if (content.includes('junior') || content.includes('júnior') || content.includes('jr.') || content.includes('trainee') || content.includes('estagiário')) {
    return 'entry';
  }
  if (content.includes('lead') || content.includes('tech lead') || content.includes('líder') || content.includes('coordenador')) {
    return 'lead';
  }
  
  return 'mid'; // Default para pleno
}

function isRemoteJob(location: string, description: string, title: string): boolean {
  const content = `${location || ''} ${description || ''} ${title || ''}`.toLowerCase();
  
  return content.includes('remoto') || 
         content.includes('remote') || 
         content.includes('home office') || 
         content.includes('trabalho remoto') ||
         content.includes('100% remoto') ||
         location?.toLowerCase().includes('remoto') || false;
}

function categorizeJob(title: string, description: string): Job['category'] {
  const content = `${title} ${description}`.toLowerCase();
  
  if (content.includes('devops') || content.includes('sre') || content.includes('platform') || content.includes('site reliability')) {
    return 'devops';
  }
  if (content.includes('infraestrutura') || content.includes('servidor') || content.includes('vmware') || content.includes('infrastructure')) {
    return 'infraestrutura';
  }
  if (content.includes('rede') || content.includes('cisco') || content.includes('mikrotik') || content.includes('network')) {
    return 'redes';
  }
  if (content.includes('qa') || content.includes('teste') || content.includes('quality') || content.includes('testador')) {
    return 'qa';
  }
  if (content.includes('design') || content.includes('ui') || content.includes('ux') || content.includes('user experience')) {
    return 'design';
  }
  if (content.includes('dados') || content.includes('data') || content.includes('analytics') || content.includes('business intelligence')) {
    return 'dados';
  }
  if (content.includes('manutenção') || content.includes('suporte') || content.includes('helpdesk') || content.includes('help desk')) {
    return 'manutencao';
  }
  
  return 'desenvolvimento';
}