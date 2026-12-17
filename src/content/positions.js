// Preview fixtures. These are examples, not active requisitions.
export const team = [
  ["Santiago Bogarin", "Solution Consultant"],
  ["Julieta Paez", "QA Engineer"],
  ["Andres Panzini", "Solution Architect"],
  ["Matias Soto", "Salesforce Developer"],
];

export const roles = [
  {
    slug: "salesforce-developer",
    title: "Salesforce Developer",
    area: "dev",
    level: "senior",
    region: "latam",
    skills: ["Apex", "LWC", "Salesforce CPQ"],
    en: {
      mission:
        "Build a quoting experience that helps sales reps catch configuration errors before they send a proposal.",
      work: [
        "Create Lightning Web Components for product selection.",
        "Write Apex tests for pricing rules and bulk updates.",
      ],
      need: "Experience shipping Apex and LWC, reviewing pull requests and troubleshooting integrations.",
      plus: "Hands-on experience with Salesforce CPQ or Revenue Cloud.",
    },
    es: {
      mission:
        "Desarrolla una herramienta que ayude a ventas a detectar errores de configuración antes de enviar una cotización.",
      work: [
        "Crea componentes Lightning para seleccionar productos.",
        "Escribe pruebas en Apex para reglas de precios y actualizaciones masivas.",
      ],
      need: "Experiencia con Apex y LWC en producción, revisión de código y diagnóstico de problemas de integración.",
      plus: "Experiencia práctica con Salesforce CPQ o Revenue Cloud.",
    },
  },
  {
    slug: "salesforce-business-analyst",
    title: "Salesforce Business Analyst",
    area: "consulting",
    level: "mid",
    region: "americas",
    skills: ["Revenue Cloud", "Billing", "Flow"],
    en: {
      mission:
        "Help sales and finance agree on what should happen to an invoice when a customer changes a subscription.",
      work: [
        "Map the steps from a quote amendment to a billing adjustment.",
        "Turn workshop decisions into user stories and acceptance criteria.",
      ],
      need: "Experience facilitating discovery sessions and validating requirements with Salesforce users.",
      plus: "Familiarity with recurring billing or contract renewals.",
    },
    es: {
      mission:
        "Ayuda a ventas y finanzas a definir cómo ajustar una factura cuando cambia una suscripción.",
      work: [
        "Documenta los pasos desde el cambio de la cotización hasta el ajuste en la factura.",
        "Convierte los acuerdos del equipo en historias de usuario y criterios de aceptación.",
      ],
      need: "Experiencia en sesiones de relevamiento y validación de requisitos con usuarios de Salesforce.",
      plus: "Conocimientos de facturación recurrente o renovaciones de contratos.",
    },
  },
  {
    slug: "salesforce-qa-engineer",
    title: "Salesforce QA Engineer",
    area: "qa",
    level: "mid",
    region: "latam",
    skills: ["Salesforce CPQ", "API", "Billing"],
    en: {
      mission:
        "Check that a customer’s approved quote matches the order and the first invoice.",
      work: [
        "Design tests for discounts, cancellations and renewals.",
        "Reproduce discrepancies and document the steps for developers.",
      ],
      need: "Experience testing Salesforce workflows and APIs, with clear defect reports and regression plans.",
      plus: "Experience automating tests for pricing or billing.",
    },
    es: {
      mission:
        "Comprueba que la cotización aprobada coincida con el pedido y la primera factura.",
      work: [
        "Diseña pruebas para descuentos, cancelaciones y renovaciones.",
        "Reproduce diferencias y documenta los pasos para el equipo de desarrollo.",
      ],
      need: "Experiencia en pruebas de procesos y API de Salesforce, informes de errores y planes de regresión.",
      plus: "Experiencia en automatización de pruebas de precios o facturación.",
    },
  },
  {
    slug: "salesforce-solution-architect",
    title: "Salesforce Solution Architect",
    area: "architecture",
    level: "senior",
    region: "americas",
    skills: ["Revenue Cloud", "ERP", "API"],
    en: {
      mission:
        "Decide where each piece of order and invoice data belongs across Salesforce and an ERP.",
      work: [
        "Design the integration and its recovery path when an order fails.",
        "Review trade-offs with delivery teams and client stakeholders.",
      ],
      need: "Experience leading Salesforce implementations, modeling data and designing secure integrations.",
      plus: "Knowledge of usage pricing and multi-currency billing.",
    },
    es: {
      mission:
        "Define qué datos de los pedidos y las facturas se gestionan en Salesforce y cuáles en el ERP.",
      work: [
        "Diseña la integración y el proceso de recuperación si falla un pedido.",
        "Revisa las alternativas con el equipo técnico y el cliente.",
      ],
      need: "Experiencia en liderazgo de implementaciones Salesforce, modelado de datos y diseño de integraciones seguras.",
      plus: "Conocimientos de precios por consumo y facturación en varias monedas.",
    },
  },
  {
    slug: "salesforce-administrator",
    title: "Salesforce Administrator",
    area: "consulting",
    level: "mid",
    region: "latam",
    skills: ["Sales Cloud", "Flow", "Reports"],
    en: {
      mission:
        "Make it easier for a sales team to track opportunities and route approvals to the right people.",
      work: [
        "Configure permissions and build approval flows.",
        "Review reports with users and resolve data quality issues.",
      ],
      need: "Experience managing users, permissions and automation in Sales Cloud.",
      plus: "Experience training sales teams or supporting a CPQ rollout.",
    },
    es: {
      mission:
        "Ayuda al equipo de ventas a gestionar oportunidades y dirigir cada aprobación a la persona indicada.",
      work: [
        "Configura permisos y crea flujos de aprobación.",
        "Revisa los informes con los usuarios y resuelve problemas de calidad de datos.",
      ],
      need: "Experiencia en gestión de usuarios, permisos y automatizaciones en Sales Cloud.",
      plus: "Experiencia en capacitación de equipos de ventas o en implementaciones de CPQ.",
    },
  },
];
