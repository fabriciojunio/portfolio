export const SOBRE = {
  nome: "Fabrício Júnio",
  cargo: "Desenvolvedor Back-end Java e Full Stack",
  cidade: "Bauru, SP",
  bio: "Construo sistemas em Java e Spring Boot, coloco no ar e testo onde eles quebram antes que outra pessoa descubra.",
  longBio: [
    "Desenvolvedor de software e consultor BPMS na DIGIHUB. Faço robôs Java e integrações REST na Lecom BPM, publicados por GitLab CI com SonarQube, e reviso a segurança de cada entrega: onde fica o segredo, como a entrada é validada e quem acessa o quê.",
    "Nos meus projetos construo o sistema inteiro: back-end em Java 21, Spring Boot e Kafka na Vitrine Bauru, com a Prefeitura, e identidade com Node.js e React no AuthCore. A segurança entra na esteira, com teste de intrusão e reteste de cada correção.",
    "Ciência da Computação na UNISAGRADO, com formatura em dezembro de 2027 e média 8,7. Fiz iniciação científica com o ConectAgente, selecionado pela Saruê, a incubadora da UNESP Bauru, e meu TCC é o Caeté, um assistente pessoal que só afirma o que consegue provar.",
  ],
  contato: {
    email: "junioad555@gmail.com",
    github: "https://github.com/fabriciojunio",
    linkedin: "https://www.linkedin.com/in/fabricio-junio-dias/",
    portfolio: "https://portfolio-a3qn.vercel.app",
  },
} as const;

export const STACK = [
  { grupo: "back-end", itens: ["Java 21", "Spring Boot", "Spring Security", "Node.js", "Python", "Go", "API REST", "Kafka"] },
  { grupo: "front-end e mobile", itens: ["React", "TypeScript", "JavaScript", "Next.js", "React Native"] },
  { grupo: "dados", itens: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "SQL"] },
  { grupo: "nuvem e entrega", itens: ["Docker", "Kubernetes", "Terraform", "AWS", "GitHub Actions", "GitLab CI", "SonarQube"] },
  { grupo: "testes", itens: ["JUnit", "Vitest", "Playwright", "pytest", "k6"] },
  { grupo: "segurança", itens: ["OWASP Top 10", "Modelo de ameaças", "Semgrep", "CodeQL", "OWASP ZAP", "Burp Suite", "Keycloak", "LGPD"] },
];
