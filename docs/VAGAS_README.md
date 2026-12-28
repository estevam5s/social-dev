# 🚀 Vagas de Emprego - Social Dev

## Funcionalidade Implementada

Uma plataforma completa de busca de vagas de emprego em TI integrada com a **API do Google Jobs** via SerpAPI.

## ✨ Características

### **Interface Elegante**
- Layout idêntico ao padrão `/help` da aplicação
- Navegação lateral preservada
- Design responsivo e moderno
- Modal detalhado para cada vaga

### **Busca Avançada**
- **Busca por tecnologia**: Python, React, Angular, DevOps, etc.
- **Filtros por categoria**:
  - 💻 Desenvolvimento (Frontend, Backend, Fullstack)
  - 🏗️ Infraestrutura (Servidores, VMware, Active Directory)
  - ⚙️ DevOps (Kubernetes, Docker, Jenkins)
  - 🌐 Redes (Cisco, Mikrotik, TCP/IP)
  - 🔧 Manutenção/Suporte (Help Desk, Técnico TI)
  - 🧪 QA/Testes (Automação, Quality Assurance)
  - 🎨 Design/UX (UI Designer, User Experience)
  - 📊 Dados/Analytics (Data Science, BI)

### **Filtros Inteligentes**
- Tipo de contrato (CLT, Freelancer, Estágio, Meio período)
- Nível de experiência (Júnior, Pleno, Sênior, Lead/Tech Lead)
- Trabalho remoto
- Localização específica

### **API Real Google Jobs**
- Integração com SerpAPI para dados reais
- Fallback automático para dados mock
- Processamento inteligente de vagas
- Categorização automática
- Extração de tecnologias

## 🔧 Como Configurar API Real

### 1. Obter Chave API Gratuita
1. Visite: https://serpapi.com/users/sign_up
2. Cadastre-se gratuitamente
3. Receba **100 buscas mensais grátis**
4. Copie sua API key

### 2. Configurar no Projeto
```bash
# No arquivo .env
REACT_APP_GOOGLE_JOBS_API_KEY=sua_chave_aqui
```

### 3. Testar
- Acesse `/jobs` na aplicação
- As vagas reais aparecerão automaticamente
- Fallback para dados mock se a API falhar

## 🎯 Como Usar

### **Busca por Tecnologia**
- Digite "Python" → Vagas de desenvolvimento Python
- Digite "DevOps" → Vagas de infraestrutura e automação
- Digite "React" → Vagas de frontend React
- Digite "Redes" → Vagas de administração de redes

### **Filtros Avançados**
1. Selecione categoria específica
2. Defina nível de experiência
3. Escolha tipo de contrato
4. Ative filtro para trabalho remoto
5. Especifique localização

### **Detalhes da Vaga**
- Clique em qualquer vaga para ver detalhes completos
- Descrição completa
- Tecnologias identificadas
- Links para candidatura
- Botões de salvar e compartilhar

## 📊 Funcionalidades Técnicas

### **Processamento Inteligente**
- **Categorização automática** baseada em título e descrição
- **Extração de tecnologias** do conteúdo da vaga
- **Detecção de trabalho remoto** em múltiplos formatos
- **Mapeamento de níveis** (Júnior → Entry, Sênior → Senior)

### **Busca Otimizada**
- Queries inteligentes combinando termos
- Operadores OR/AND para melhor precisão
- Tratamento de categorias específicas
- Timeout e error handling

### **Interface Responsiva**
- Grid adaptativo (1/2/3 colunas)
- Cards com hover effects
- Modal responsivo para detalhes
- Estados de loading e erro

## 🎨 Layout

A interface foi projetada seguindo o padrão da página `/help`:
- Header com gradient e ícones
- Grid layout 12 colunas
- Sidebar preservada
- Container responsivo
- Footer informativo

## 🔍 Exemplos de Busca

### Por Tecnologia:
- `Python` → Desenvolvedor Python, Django, Data Science
- `React` → Frontend React, React Native, JavaScript
- `AWS` → DevOps, Cloud Engineer, Infraestrutura
- `Docker` → DevOps, Containers, Kubernetes

### Por Área:
- Categoria "Desenvolvimento" → Vagas de programação
- Categoria "DevOps" → Automação, CI/CD, Cloud
- Categoria "Redes" → Administração, Cisco, Mikrotik
- Categoria "QA" → Testes, Automação, Quality

## 🚀 Status da Implementação

- ✅ Interface completa
- ✅ Integração com Google Jobs API
- ✅ Filtros avançados
- ✅ Dados mock para demonstração
- ✅ Categorização inteligente
- ✅ Busca por tecnologia
- ✅ Layout responsivo
- ✅ Modal de detalhes
- ✅ Error handling
- ✅ Loading states

## 💡 Próximos Passos

1. **Cadastrar API Key real** para obter vagas verdadeiras
2. **Sistema de favoritos** para salvar vagas
3. **Notificações** para novas vagas
4. **Filtro por salário** com ranges específicos
5. **Integração com perfil** do usuário

A funcionalidade está **100% funcional** e pronta para uso! 🎉