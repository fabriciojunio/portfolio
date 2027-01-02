import type { Language } from "../types";

/** Projetos com código aberto que a IDE mostra. O slug é também a âncora do projeto na página inicial. */
export interface Projeto {
  slug: string;
  nome: string;
  papel: string;
  tecnologias: string[];
  repositorio: string;
  demo?: string;
  nota: string;
  /** Nome do arquivo na IDE e do trecho em ./trechos. */
  arquivo: string;
  linguagem: Language;
  /** Caminho no repositório de onde o trecho foi copiado. */
  origem: string;
  branch?: string;
}

export const PROJETOS: Projeto[] = [
  {
    slug: "vitrine-bauru",
    nome: "Vitrine Bauru",
    papel: "Desenvolvi os serviços Java, as integrações por eventos e a interface de consulta e gestão.",
    tecnologias: ["Java 21", "Spring Boot", "Spring Security", "Spring Cloud Gateway", "Kafka", "Amazon SNS e SQS", "OpenTelemetry", "PostgreSQL", "Flyway", "Docker", "Kubernetes", "React", "TypeScript"],
    repositorio: "vitrine-bauru",
    demo: "https://vitrine-bauru.vercel.app",
    nota: "Demonstração com dados de exemplo e API publicada. A primeira resposta pode demorar enquanto o serviço inicia.",
    arquivo: "vitrine-bauru.java",
    linguagem: "java",
    origem: "servico-cadastro/src/main/java/br/com/vitrinebauru/cadastro/aplicacao/ModerarCadastro.java"
  },
  {
    slug: "conectagente",
    nome: "ConectAgente",
    papel: "Minha iniciação científica. Respondo pela segurança e pela privacidade e desenvolvo cadastro, visitas e sincronização.",
    tecnologias: ["React Native", "Expo SDK 54", "SQLite", "Supabase", "PostgreSQL", "Next.js", "Zod"],
    repositorio: "ConectAgente",
    demo: "https://conectagente-web.vercel.app",
    nota: "Projeto de pesquisa em andamento. O painel web pede acesso autorizado.",
    arquivo: "conectagente.ts",
    linguagem: "typescript",
    origem: "ConectAgente-mobile/src/services/syncService.ts"
  },
  {
    slug: "cardiocam",
    nome: "CardioCam",
    papel: "Desenvolvi a visão, o processamento do sinal, a página no navegador e os testes.",
    tecnologias: ["Python", "OpenCV", "NumPy", "SciPy", "JavaScript"],
    repositorio: "cardiocam",
    demo: "https://cardiocam.vercel.app",
    nota: "Ferramenta experimental, sem uso clínico. O Run compara dois métodos com sinais simulados; a página publicada mede pela câmera, sem enviar a imagem.",
    arquivo: "cardiocam.py",
    linguagem: "python",
    origem: "src/cardiocam/visao/pele.py"
  },
  {
    slug: "feira",
    nome: "Feira do Comando",
    papel: "Implementei a saga, o outbox e os consumidores idempotentes, e montei a esteira de segurança, as regras próprias e o painel de métricas.",
    tecnologias: ["Java 21", "Spring Boot", "Kafka", "OpenTelemetry", "k6", "PostgreSQL", "MongoDB", "Kubernetes", "Terraform", "React 19"],
    repositorio: "feira-do-comando",
    demo: "https://feira-do-comando.vercel.app",
    nota: "Simulação no navegador. Os serviços Java, Kafka e PostgreSQL são executados localmente com Docker Compose.",
    arquivo: "feira.java",
    linguagem: "java",
    origem: "servico-pedidos/src/main/java/br/com/feira/pedidos/aplicacao/CancelarPedido.java"
  },
  {
    slug: "authcore",
    nome: "AuthCore",
    papel: "Implementei os fluxos de autenticação, autorização e sessão, o threat model e a prova automatizada dos ataques.",
    tecnologias: ["Node.js", "TypeScript", "PostgreSQL", "Redis", "Keycloak", "Kong", "Spring Security", "WebAuthn", "Docker"],
    repositorio: "authcore",
    demo: "https://frontend-tan-mu-38.vercel.app",
    nota: "Interface publicada; a disponibilidade dos fluxos depende da API. O ambiente completo pode ser executado localmente.",
    arquivo: "authcore.ts",
    linguagem: "typescript",
    origem: "backend/src/services/token.service.ts"
  },
  {
    slug: "brecha",
    nome: "brecha",
    papel: "Construí os serviços vulneráveis e os corrigidos, fiz o teste de intrusão e escrevi o relatório e o write-up da cadeia de ataque.",
    tecnologias: ["Java 21", "Spring Boot", "Go", "Django", "Node.js", "Burp Suite", "OWASP ZAP", "Nmap", "ModSecurity CRS"],
    repositorio: "brecha",
    nota: "Laboratório local, sem demonstração publicada: sobe só em 127.0.0.1 e usa dados simulados.",
    arquivo: "brecha.java",
    linguagem: "java",
    origem: "src/main/java/br/com/brecha/api/v2/ApiCorrigida.java"
  },
  {
    slug: "crivo",
    nome: "crivo",
    papel: "Desenvolvi a CLI, as regras de prioridade, os aceites de risco com prazo e o resumo opcional com modelo local.",
    tecnologias: ["Go", "SARIF", "OSV", "OWASP ZAP", "EPSS", "CISA KEV", "Ollama"],
    repositorio: "crivo",
    nota: "CLI sem demonstração publicada; roda no CI e localmente com go build.",
    arquivo: "crivo.go",
    linguagem: "go",
    origem: "internal/priority/priority.go"
  },
  {
    slug: "kaida",
    nome: "Kaida",
    papel: "Fiz os inimigos, o chefe, a laje que cai e os 157 testes automatizados, numa equipe de quatro.",
    tecnologias: ["Unity 2022.3", "C#", "Unity Test Framework"],
    repositorio: "kaida",
    nota: "O Run abre a primeira região do jogo, reescrita para o navegador com o mesmo mapa. O jogo completo está nas releases.",
    arquivo: "kaida.cs",
    linguagem: "csharp",
    origem: "Assets/Scripts/Enemies/BoarEnemy.cs"
  },
  {
    slug: "rastro",
    nome: "rastro",
    papel: "Desenvolvi o método, o modelo, o experimento com validação cruzada por CWE, os casos reais e o relatório da pesquisa.",
    tecnologias: ["Python 3.11", "tree-sitter", "scikit-learn", "NumPy", "SciPy", "pytest", "mypy"],
    repositorio: "rastro",
    nota: "Ferramenta de linha de comando, sem demonstração publicada. Os casos reais rodam com rastro caso php e rastro caso spring.",
    arquivo: "rastro.py",
    linguagem: "python",
    origem: "src/rastro/dominio/assinatura.py"
  },
  {
    slug: "aurora",
    nome: "AURORA",
    papel: "Desenvolvi a arquitetura, o motor de risco, a segurança e os testes, em dupla.",
    tecnologias: ["TypeScript", "React", "Vitest", "Playwright", "WebCrypto"],
    repositorio: "aurora-astronaut-health",
    demo: "https://aurora-astronaut-health.vercel.app",
    nota: "Dados de tripulação simulados; radiação e tempestades solares são medições reais da NASA e da NOAA.",
    arquivo: "aurora.ts",
    linguagem: "typescript",
    origem: "apps/web/src/domain/baseline.ts",
    branch: "main"
  },
  {
    slug: "guarita",
    nome: "guarita",
    papel: "Desenvolvi o agente, o servidor MCP, os ataques e as defesas, e escrevi o relatório de red team.",
    tecnologias: ["Python", "MCP", "OAuth", "RAG", "pytest", "OWASP LLM Top 10"],
    repositorio: "guarita",
    nota: "São 14 controles contra 44 ataques e 19 tokens falsos, com um modelo que obedece a qualquer instrução: é o pior caso, de propósito.",
    arquivo: "guarita.py",
    linguagem: "python",
    origem: "src/guarita/defesas.py"
  },
  {
    slug: "alicerce",
    nome: "alicerce",
    papel: "Desenvolvi o modelo, a esteira, o cliente HTTP anti-SSRF, a geração de VEX e os guias de processo.",
    tecnologias: ["Java 21", "Spring Boot 4", "Spring Security", "Keycloak", "Trivy", "Sigstore cosign", "OpenVEX", "Renovate"],
    repositorio: "alicerce",
    nota: "Modelo de repositório, sem demonstração publicada; a esteira roda a cada push no GitHub Actions.",
    arquivo: "alicerce.java",
    linguagem: "java",
    origem: "src/main/java/br/com/alicerce/saida/ResolvedorSeguro.java"
  }
];
