/* eslint-disable */
import React, { useState, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import {
  Grid,
  GridItem,
  VStack,
  HStack,
  Text,
  Badge,
  Button,
  Input,
  Select,
  SimpleGrid,
  CardHeader,
  CardBody,
  CardFooter,
  Heading,
  Divider,
  Icon,
  InputGroup,
  InputLeftElement,
  Flex,
  Spinner,
  Alert,
  AlertIcon,
  Tag,
  TagLabel,
  Wrap,
  WrapItem,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  useDisclosure,
  Switch,
  FormControl,
  FormLabel,
  Box,
  Container,
  useColorModeValue
} from '@chakra-ui/react';
import {
  RiSearchLine,
  RiMapPinLine,
  RiBriefcaseLine,
  RiMoneyDollarCircleLine,
  RiExternalLinkLine,
  RiFilterLine,
  RiBookmarkLine,
  RiShareLine,
  RiCodeBoxLine,
  RiServerLine,
  RiWifiLine,
  RiToolsLine,
  RiBugLine,
  RiPaletteLine,
  RiDatabase2Line
} from 'react-icons/ri';
import { FaBriefcase, FaRocket } from 'react-icons/fa';

import { Header } from '../../components/Header';
import { SideBar } from '../../components/Sidebar';
import { AnimatedBackground } from '../../components/AnimatedBackground';
import { ModernCard } from '../../components/ModernCard';
import { useJobs } from '../../hooks/useJobs';
import { Job, JobSearchParams } from '../../services/jobsApi';

const categoryIcons = {
  desenvolvimento: RiCodeBoxLine,
  infraestrutura: RiServerLine,
  devops: RiServerLine,
  redes: RiWifiLine,
  manutencao: RiToolsLine,
  qa: RiBugLine,
  design: RiPaletteLine,
  dados: RiDatabase2Line
};

const categoryLabels = {
  desenvolvimento: 'Desenvolvimento',
  infraestrutura: 'Infraestrutura',
  devops: 'DevOps',
  redes: 'Redes',
  manutencao: 'Manutenção',
  qa: 'QA/Testes',
  design: 'Design/UX',
  dados: 'Dados/Analytics'
};

export const Jobs = () => {
  const { jobs, loading, error, totalCount, searchJobs, clearSearch } = useJobs();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  
  // Color values for modern design
  const inputBg = useColorModeValue('white', 'gray.800');
  const inputBorder = useColorModeValue('gray.200', 'gray.600');
  const cardIconBg = useColorModeValue('blue.50', 'blue.900');
  const cardIconBorder = useColorModeValue('blue.200', 'blue.700');
  const headingColor = useColorModeValue('gray.800', 'white');
  const companyColor = useColorModeValue('blue.600', 'blue.300');
  const techBg = useColorModeValue('purple.50', 'purple.900');
  const techBorder = useColorModeValue('purple.200', 'purple.600');
  const techColor = useColorModeValue('purple.600', 'purple.300');
  const dateColor = useColorModeValue('gray.500', 'gray.400');
  const modalBg = useColorModeValue('rgba(255, 255, 255, 0.95)', 'rgba(26, 32, 44, 0.95)');
  const modalBorder = useColorModeValue('rgba(226, 232, 240, 0.8)', 'rgba(74, 85, 104, 0.8)');
  const buttonBg = useColorModeValue('gray.100', 'gray.700');
  const buttonColor = useColorModeValue('gray.700', 'gray.300');
  const buttonBorder = useColorModeValue('gray.300', 'gray.600');
  
  const [searchParams, setSearchParams] = useState<JobSearchParams>({
    query: '',
    location: '',
    category: '',
    jobType: '',
    experienceLevel: '',
    remote: undefined,
    salaryMin: undefined,
    salaryMax: undefined,
    page: 1,
    limit: 12
  });

  const handleSearch = useCallback(() => {
    searchJobs(searchParams);
  }, [searchJobs, searchParams]);

  const handleClearFilters = () => {
    setSearchParams({
      query: '',
      location: '',
      category: '',
      jobType: '',
      experienceLevel: '',
      remote: undefined,
      salaryMin: undefined,
      salaryMax: undefined,
      page: 1,
      limit: 12
    });
    clearSearch();
    searchJobs({});
  };

  const handleJobClick = (job: Job) => {
    setSelectedJob(job);
    onOpen();
  };

  const getExperienceBadgeColor = (level: string) => {
    switch (level) {
      case 'entry': return 'green';
      case 'mid': return 'blue';
      case 'senior': return 'purple';
      case 'lead': return 'orange';
      default: return 'gray';
    }
  };

  const getJobTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'full-time': return 'blue';
      case 'part-time': return 'cyan';
      case 'contract': return 'orange';
      case 'internship': return 'green';
      default: return 'gray';
    }
  };

  return (
    <>
      <Helmet>
        <title>Vagas de Emprego | Social Dev</title>
        <meta name="description" content="Encontre as melhores oportunidades de trabalho em TI. Vagas para desenvolvedores, DevOps, infraestrutura, redes e muito mais." />
      </Helmet>
      <AnimatedBackground />
      <Header />
      <Grid
        templateColumns="repeat(12, 1fr)"
        maxW='1480px'
        mx='auto'
        px='6'
        gap='4'
      >
        <GridItem 
          colStart={1} 
          colEnd={3}
        >
          <SideBar />
        </GridItem>
        <GridItem 
          colStart={3} 
          colEnd={13}
        >
          <Container maxW="full" py={6}>
            <VStack spacing={8} align="stretch">
              {/* Header da Página */}
              <ModernCard
                p={8}
                textAlign="center"
                position="relative"
                overflow="hidden"
                glowColor="purple.500"
                hoverEffect={false}
              >
                <Box
                  position="absolute"
                  top={0}
                  left={0}
                  right={0}
                  bottom={0}
                  bgGradient="linear(135deg, blue.500, purple.600, cyan.400)"
                  opacity={0.05}
                  zIndex={0}
                />
                <VStack spacing={4} position="relative" zIndex={1}>
                  <HStack justify="center" mb={2}>
                    <Box 
                      p={4} 
                      borderRadius="20px" 
                      bg={useColorModeValue('blue.50', 'blue.900')}
                      border="2px solid"
                      borderColor={useColorModeValue('blue.200', 'blue.600')}
                    >
                      <Icon as={FaBriefcase} w={12} h={12} color="blue.500" />
                    </Box>
                  </HStack>
                  <Text fontSize="5xl" fontWeight="900" bgGradient="linear(45deg, blue.400, purple.500, cyan.400)" bgClip="text" mb={2}>
                    Vagas de Emprego
                  </Text>
                  <Text fontSize="lg" color={useColorModeValue('blue.600', 'blue.300')} fontWeight="600" mb={4}>
                    Powered by AI & Real Data
                  </Text>
                  <Text fontSize="xl" color="gray.600" _dark={{ color: 'gray.400' }} maxW="2xl">
                    Encontre as melhores oportunidades em tecnologia. Vagas para desenvolvimento, 
                    infraestrutura, DevOps, redes, manutenção e muito mais.
                  </Text>
                  <HStack spacing={4}>
                    <Box 
                      px={6} 
                      py={3} 
                      borderRadius="full" 
                      bg={useColorModeValue('rgba(59, 130, 246, 0.1)', 'rgba(129, 140, 248, 0.2)')} 
                      border="1px solid" 
                      borderColor={useColorModeValue('blue.200', 'blue.600')}
                      backdropFilter="blur(10px)"
                    >
                      <HStack spacing={2}>
                        <Icon as={FaRocket} w={4} h={4} color="blue.500" />
                        <Text fontSize="sm" fontWeight="600" color={useColorModeValue('blue.600', 'blue.300')}>Vagas Reais em Tempo Real</Text>
                      </HStack>
                    </Box>
                    <Box 
                      px={6} 
                      py={3} 
                      borderRadius="full" 
                      bg={useColorModeValue('rgba(16, 185, 129, 0.1)', 'rgba(52, 211, 153, 0.2)')} 
                      border="1px solid" 
                      borderColor={useColorModeValue('green.200', 'green.600')}
                      backdropFilter="blur(10px)"
                    >
                      <Text fontSize="sm" fontWeight="600" color={useColorModeValue('green.600', 'green.300')}>SerpApi Integration</Text>
                    </Box>
                  </HStack>
                </VStack>
              </ModernCard>

              {/* Busca e Filtros */}
              <ModernCard glowColor="blue.500">
                <CardBody>
                  <VStack spacing={6}>
                    {/* Busca Principal */}
                    <HStack w="full" spacing={4}>
                      <InputGroup flex={1}>
                        <InputLeftElement>
                          <Icon as={RiSearchLine} color="blue.400" />
                        </InputLeftElement>
                        <Input
                          placeholder="Buscar por vaga, empresa, tecnologia... (ex: Python, React, DevOps)"
                          value={searchParams.query || ''}
                          onChange={(e) => setSearchParams(prev => ({ ...prev, query: e.target.value }))}
                          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                          bg={inputBg}
                          border="2px solid"
                          borderColor={inputBorder}
                          borderRadius="12px"
                          _focus={{
                            borderColor: 'blue.400',
                            boxShadow: '0 0 0 1px rgba(59, 130, 246, 0.3)'
                          }}
                          _hover={{
                            borderColor: 'blue.300'
                          }}
                        />
                      </InputGroup>
                      
                      <InputGroup maxW="300px">
                        <InputLeftElement>
                          <Icon as={RiMapPinLine} color="purple.400" />
                        </InputLeftElement>
                        <Input
                          placeholder="Localização..."
                          value={searchParams.location || ''}
                          onChange={(e) => setSearchParams(prev => ({ ...prev, location: e.target.value }))}
                          bg={inputBg}
                          border="2px solid"
                          borderColor={inputBorder}
                          borderRadius="12px"
                          _focus={{
                            borderColor: 'purple.400',
                            boxShadow: '0 0 0 1px rgba(147, 51, 234, 0.3)'
                          }}
                          _hover={{
                            borderColor: 'purple.300'
                          }}
                        />
                      </InputGroup>
                      
                      <Button
                        bg="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                        color="white"
                        leftIcon={<RiSearchLine />}
                        onClick={handleSearch}
                        isLoading={loading}
                        size="lg"
                        borderRadius="12px"
                        _hover={{
                          transform: 'translateY(-2px)',
                          boxShadow: '0 10px 25px rgba(102, 126, 234, 0.4)'
                        }}
                        transition="all 0.3s ease"
                      >
                        Buscar
                      </Button>
                    </HStack>

                    {/* Filtros Avançados */}
                    <Box 
                      w="full" 
                      p={6} 
                      bg={useColorModeValue('rgba(248, 250, 252, 0.8)', 'rgba(45, 55, 72, 0.8)')} 
                      borderRadius="16px"
                      border="1px solid"
                      borderColor={useColorModeValue('gray.200', 'gray.600')}
                      backdropFilter="blur(10px)"
                    >
                      <VStack spacing={4}>
                        <HStack w="full" justify="center">
                          <Icon as={RiFilterLine} color="gray.500" />
                          <Text fontWeight="semibold" color="gray.600">Filtros Avançados</Text>
                        </HStack>
                        
                        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4} w="full">
                          <FormControl>
                            <FormLabel>Categoria</FormLabel>
                            <Select
                              value={searchParams.category || ''}
                              onChange={(e) => setSearchParams(prev => ({ ...prev, category: e.target.value }))}
                            >
                              <option value="">Todas as categorias</option>
                              {Object.entries(categoryLabels).map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                              ))}
                            </Select>
                          </FormControl>

                          <FormControl>
                            <FormLabel>Tipo de Contrato</FormLabel>
                            <Select
                              value={searchParams.jobType || ''}
                              onChange={(e) => setSearchParams(prev => ({ ...prev, jobType: e.target.value }))}
                            >
                              <option value="">Todos os tipos</option>
                              <option value="full-time">CLT</option>
                              <option value="part-time">Meio período</option>
                              <option value="contract">Freelancer</option>
                              <option value="internship">Estágio</option>
                            </Select>
                          </FormControl>

                          <FormControl>
                            <FormLabel>Nível de Experiência</FormLabel>
                            <Select
                              value={searchParams.experienceLevel || ''}
                              onChange={(e) => setSearchParams(prev => ({ ...prev, experienceLevel: e.target.value }))}
                            >
                              <option value="">Todos os níveis</option>
                              <option value="entry">Júnior</option>
                              <option value="mid">Pleno</option>
                              <option value="senior">Sênior</option>
                              <option value="lead">Lead/Tech Lead</option>
                            </Select>
                          </FormControl>

                          <FormControl>
                            <FormLabel>Trabalho Remoto</FormLabel>
                            <Switch
                              isChecked={searchParams.remote || false}
                              onChange={(e) => setSearchParams(prev => ({ ...prev, remote: e.target.checked }))}
                            />
                          </FormControl>
                        </SimpleGrid>

                        <HStack spacing={4}>
                          <Button 
                            onClick={handleSearch} 
                            bg="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                            color="white"
                            isLoading={loading}
                            borderRadius="10px"
                            _hover={{
                              transform: 'translateY(-1px)',
                              boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)'
                            }}
                            transition="all 0.2s ease"
                          >
                            Aplicar Filtros
                          </Button>
                          <Button 
                            onClick={handleClearFilters} 
                            bg={useColorModeValue('gray.100', 'gray.700')}
                            color={useColorModeValue('gray.700', 'gray.300')}
                            border="1px solid"
                            borderColor={useColorModeValue('gray.300', 'gray.600')}
                            borderRadius="10px"
                            _hover={{
                              transform: 'translateY(-1px)',
                              borderColor: 'red.400'
                            }}
                            transition="all 0.2s ease"
                          >
                            Limpar Filtros
                          </Button>
                        </HStack>
                      </VStack>
                    </Box>
                  </VStack>
                </CardBody>
              </ModernCard>

              {/* Resultados */}
              {totalCount > 0 && (
                <Flex justify="space-between" align="center">
                  <Text color="gray.600" fontSize="lg">
                    {totalCount} vagas encontradas
                  </Text>
                </Flex>
              )}

              {/* Error State */}
              {error && (
                <Alert status="error" rounded="lg">
                  <AlertIcon />
                  {error}
                </Alert>
              )}

              {/* Loading State */}
              {loading && (
                <Flex justify="center" py={12}>
                  <VStack>
                    <Spinner size="xl" color="blue.500" />
                    <Text color="gray.600">Buscando vagas...</Text>
                  </VStack>
                </Flex>
              )}

              {/* Jobs Grid */}
              {!loading && jobs.length > 0 && (
                <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={8}>
                  {jobs.map((job) => (
                    <ModernCard
                      key={job.id}
                      cursor="pointer"
                      onClick={() => handleJobClick(job)}
                      glowColor={job.remote ? 'green.500' : 'blue.500'}
                      p={0}
                    >
                      <CardHeader pb={2}>
                        <VStack align="start" spacing={3}>
                          <HStack justify="space-between" w="full">
                            <Box 
                              p={3} 
                              borderRadius="12px" 
                              bg={cardIconBg}
                              border="1px solid"
                              borderColor={cardIconBorder}
                            >
                              <Icon as={categoryIcons[job.category]} color="blue.500" size="18px" />
                            </Box>
                            <HStack spacing={2}>
                              {job.remote && (
                                <Box px={3} py={1} bg="green.500" borderRadius="full">
                                  <Text fontSize="xs" color="white" fontWeight="600">Remoto</Text>
                                </Box>
                              )}
                              <Box px={3} py={1} bg={`${getExperienceBadgeColor(job.experienceLevel)}.500`} borderRadius="full">
                                <Text fontSize="xs" color="white" fontWeight="600">
                                  {job.experienceLevel === 'entry' ? 'Júnior' : 
                                   job.experienceLevel === 'mid' ? 'Pleno' :
                                   job.experienceLevel === 'senior' ? 'Sênior' : 'Lead'}
                                </Text>
                              </Box>
                            </HStack>
                          </HStack>
                          
                          <Heading size="md" noOfLines={2} color={headingColor} fontWeight="700">
                            {job.title}
                          </Heading>
                          
                          <Text color={companyColor} fontWeight="600" fontSize="md">
                            {job.company}
                          </Text>
                        </VStack>
                      </CardHeader>

                      <CardBody pt={0}>
                        <VStack align="start" spacing={3}>
                          <HStack>
                            <Icon as={RiMapPinLine} color="gray.400" size="16px" />
                            <Text fontSize="sm" color="gray.600">
                              {job.location}
                            </Text>
                          </HStack>

                          {job.salary && (
                            <HStack>
                              <Icon as={RiMoneyDollarCircleLine} color="gray.400" size="16px" />
                              <Text fontSize="sm" color="gray.600">
                                {job.salary}
                              </Text>
                            </HStack>
                          )}

                          <Text fontSize="sm" noOfLines={3} color="gray.700">
                            {job.description}
                          </Text>

                          {job.technologies.length > 0 && (
                            <Wrap spacing={2}>
                              {job.technologies.slice(0, 3).map((tech) => (
                                <WrapItem key={tech}>
                                  <Box 
                                    px={3} 
                                    py={1} 
                                    bg={techBg}
                                    border="1px solid"
                                    borderColor={techBorder}
                                    borderRadius="full"
                                  >
                                    <Text fontSize="xs" fontWeight="600" color={techColor}>
                                      {tech}
                                    </Text>
                                  </Box>
                                </WrapItem>
                              ))}
                              {job.technologies.length > 3 && (
                                <WrapItem>
                                  <Box 
                                    px={3} 
                                    py={1} 
                                    bg={useColorModeValue('gray.100', 'gray.700')}
                                    borderRadius="full"
                                  >
                                    <Text fontSize="xs" fontWeight="600" color={useColorModeValue('gray.600', 'gray.300')}>
                                      +{job.technologies.length - 3}
                                    </Text>
                                  </Box>
                                </WrapItem>
                              )}
                            </Wrap>
                          )}
                        </VStack>
                      </CardBody>

                      <CardFooter pt={0}>
                        <HStack justify="space-between" w="full">
                          <Box 
                            px={4} 
                            py={2} 
                            bg={`${getJobTypeBadgeColor(job.jobType)}.500`}
                            borderRadius="full"
                          >
                            <Text fontSize="xs" color="white" fontWeight="600">
                              {job.jobType === 'full-time' ? 'CLT' :
                               job.jobType === 'part-time' ? 'Meio período' :
                               job.jobType === 'contract' ? 'Freelancer' : 'Estágio'}
                            </Text>
                          </Box>
                          
                          <Text fontSize="xs" color={dateColor} fontWeight="500">
                            {new Date(job.postedDate).toLocaleDateString('pt-BR')}
                          </Text>
                        </HStack>
                      </CardFooter>
                    </ModernCard>
                  ))}
                </SimpleGrid>
              )}

              {/* No Results */}
              {!loading && jobs.length === 0 && !error && (
                <Box textAlign="center" py={12}>
                  <VStack spacing={4}>
                    <Icon as={RiSearchLine} w={16} h={16} color="gray.400" />
                    <Text fontSize="xl" color="gray.600" mb={2}>
                      Nenhuma vaga encontrada
                    </Text>
                    <Text color="gray.500" mb={4}>
                      Tente ajustar seus filtros ou buscar por outros termos
                    </Text>
                    <Button onClick={handleClearFilters} colorScheme="blue" variant="outline">
                      Ver todas as vagas
                    </Button>
                  </VStack>
                </Box>
              )}

              <Divider />

              {/* Footer da Página */}
              <ModernCard
                p={8}
                textAlign="center"
                glowColor="cyan.500"
                hoverEffect={false}
              >
                <VStack spacing={3}>
                  <HStack spacing={2}>
                    <Box w={2} h={2} bg="green.400" borderRadius="full" />
                    <Text color={useColorModeValue('gray.700', 'gray.300')} fontWeight="600">
                      <Text as="span" fontWeight="800" bgGradient="linear(45deg, blue.500, purple.500)" bgClip="text">Social Dev Jobs</Text> • Powered by SerpApi & AI
                    </Text>
                    <Icon as={FaRocket} color="blue.500" />
                  </HStack>
                  <Text fontSize="sm" color={useColorModeValue('gray.600', 'gray.400')} fontWeight="500">
                    Encontre sua próxima oportunidade na área de tecnologia com dados reais do mercado
                  </Text>
                </VStack>
              </ModernCard>
            </VStack>
          </Container>
        </GridItem>
      </Grid>

      {/* Job Detail Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="4xl">
        <ModalOverlay backdropFilter="blur(10px)" bg="blackAlpha.300" />
        <ModalContent 
          bg={modalBg}
          backdropFilter="blur(20px)"
          border="1px solid"
          borderColor={modalBorder}
          borderRadius="24px"
          boxShadow="0 25px 50px -12px rgba(0, 0, 0, 0.25)"
        >
          <ModalHeader>
            <VStack align="start" spacing={2}>
              <HStack justify="space-between" w="full">
                <Heading size="lg">{selectedJob?.title}</Heading>
                <ModalCloseButton position="relative" top="0" right="0" />
              </HStack>
              <Text color="gray.600" fontSize="lg" fontWeight="semibold">
                {selectedJob?.company}
              </Text>
            </VStack>
          </ModalHeader>

          <ModalBody>
            {selectedJob && (
              <VStack align="start" spacing={6}>
                <HStack spacing={4} wrap="wrap">
                  <HStack>
                    <Icon as={RiMapPinLine} color="gray.400" />
                    <Text>{selectedJob.location}</Text>
                  </HStack>
                  
                  {selectedJob.salary && (
                    <HStack>
                      <Icon as={RiMoneyDollarCircleLine} color="gray.400" />
                      <Text>{selectedJob.salary}</Text>
                    </HStack>
                  )}
                  
                  <HStack>
                    <Icon as={RiBriefcaseLine} color="gray.400" />
                    <Text>
                      {selectedJob.jobType === 'full-time' ? 'CLT' :
                       selectedJob.jobType === 'part-time' ? 'Meio período' :
                       selectedJob.jobType === 'contract' ? 'Freelancer' : 'Estágio'}
                    </Text>
                  </HStack>
                </HStack>

                <HStack spacing={2}>
                  <Badge colorScheme={getExperienceBadgeColor(selectedJob.experienceLevel)}>
                    {selectedJob.experienceLevel === 'entry' ? 'Júnior' : 
                     selectedJob.experienceLevel === 'mid' ? 'Pleno' :
                     selectedJob.experienceLevel === 'senior' ? 'Sênior' : 'Lead'}
                  </Badge>
                  {selectedJob.remote && <Badge colorScheme="green">Remoto</Badge>}
                  <Badge colorScheme="gray">
                    {categoryLabels[selectedJob.category]}
                  </Badge>
                </HStack>

                <Divider />

                <Box>
                  <Heading size="md" mb={3}>Descrição da Vaga</Heading>
                  <Text whiteSpace="pre-line">{selectedJob.description}</Text>
                </Box>

                {selectedJob.technologies.length > 0 && (
                  <Box>
                    <Heading size="md" mb={3}>Tecnologias</Heading>
                    <Wrap>
                      {selectedJob.technologies.map((tech) => (
                        <WrapItem key={tech}>
                          <Tag colorScheme="blue">
                            <TagLabel>{tech}</TagLabel>
                          </Tag>
                        </WrapItem>
                      ))}
                    </Wrap>
                  </Box>
                )}

                <HStack spacing={4} pt={6}>
                  <Button
                    as="a"
                    href={selectedJob.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    bg="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                    color="white"
                    leftIcon={<RiExternalLinkLine />}
                    size="lg"
                    borderRadius="12px"
                    _hover={{
                      transform: 'translateY(-2px)',
                      boxShadow: '0 10px 25px rgba(102, 126, 234, 0.4)'
                    }}
                    transition="all 0.3s ease"
                  >
                    Candidatar-se
                  </Button>
                  
                  <Button
                    leftIcon={<RiBookmarkLine />}
                    bg={buttonBg}
                    color={buttonColor}
                    size="lg"
                    borderRadius="12px"
                    border="1px solid"
                    borderColor={buttonBorder}
                    _hover={{
                      transform: 'translateY(-2px)',
                      borderColor: 'blue.400'
                    }}
                    transition="all 0.3s ease"
                  >
                    Salvar Vaga
                  </Button>
                  
                  <Button
                    leftIcon={<RiShareLine />}
                    bg={buttonBg}
                    color={buttonColor}
                    size="lg"
                    borderRadius="12px"
                    border="1px solid"
                    borderColor={buttonBorder}
                    _hover={{
                      transform: 'translateY(-2px)',
                      borderColor: 'purple.400'
                    }}
                    transition="all 0.3s ease"
                  >
                    Compartilhar
                  </Button>
                </HStack>
              </VStack>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};