interface Module {
  id: string;
  name: string;
  description?: string;
  subModules?: SubModule[];
}

interface SubModule {
  id: string;
  name: string;
  description?: string;
}

interface ProjectContext {
  title?: string;
  description: string;
  constraints?: string;
  industry?: string;
  scale?: string;
  projectTypes?: string[];
  userVolume?: number | null;
  userVolumeType?: string;
}

export class FRDGeneratorService {
  private static instance: FRDGeneratorService;

  private constructor() { }

  static getInstance(): FRDGeneratorService {
    if (!FRDGeneratorService.instance) {
      FRDGeneratorService.instance = new FRDGeneratorService();
    }
    return FRDGeneratorService.instance;
  }

  async generateFRD(
    context: ProjectContext,
    answers: Record<string, string | string[]>,
    modules: any[]
  ): Promise<{
    content: any;
    markdown: string;
    requirements: any[];
    userFlows: any[];
    decisions: any[];
    integrations: any[];
  }> {
    const { aiService } = require('../ai/ai.service');
    const aiResult = await aiService.generateCompleteFRD(context, modules, answers);

    if (aiResult) {
      let content: any = {};
      
      // Parse markdown into sections for the frontend UI
      if (aiResult.markdown) {
        const sections: { title: string; content: string }[] = [];
        const parts = aiResult.markdown.split(/(?=^#\s+)/m);
        for (const part of parts) {
          if (!part.trim()) continue;
          const match = part.match(/^#\s+(.+?)\n([\s\S]*)$/);
          if (match) {
            sections.push({ title: match[1].trim(), content: match[2].trim() });
          } else if (sections.length > 0) {
            sections[sections.length - 1].content += '\n\n' + part.trim();
          } else {
            sections.push({ title: 'Overview', content: part.trim() });
          }
        }
        
        // Use the parsed sections and clear legacy arrays to prevent double-rendering
        content = {
          sections,
          modules: [],
          requirements: [],
          user_flows: []
        };
      } else {
        content = this.buildContent(context, modules, answers, aiResult.requirements || [], aiResult.userFlows || [], aiResult.projectOverview);
      }

      return {
        content,
        markdown: aiResult.markdown || this.buildMarkdown(context, content),
        requirements: aiResult.requirements || [],
        userFlows: aiResult.userFlows || [],
        decisions: aiResult.decisions || [],
        integrations: aiResult.integrations || []
      };
    }

    const requirements = this.buildRequirements(modules, answers);
    const userFlows = this.buildUserFlows(modules, answers);
    const decisions = this.buildDecisions(answers);
    const integrations = this.buildIntegrations(answers);
    const content = this.buildContent(context, modules, answers, requirements, userFlows);
    const markdown = this.buildMarkdown(context, content);

    return { content, markdown, requirements, userFlows, decisions, integrations };
  }

  private buildContent(
    context: ProjectContext,
    modules: any[],
    answers: Record<string, string | string[]>,
    requirements: any[],
    userFlows: any[],
    aiProjectOverview?: any
  ) {
    const sections: { title: string; content: string }[] = [];

    if (aiProjectOverview) {
      sections.push({
        title: 'Project Overview',
        content: `**Title:** ${context.title || 'Untitled Project'}
**Industry:** ${context.industry || 'N/A'}
**Project Type:** ${context.projectTypes ? context.projectTypes.join(', ') : 'N/A'}
**Expected Complexity:** ${context.scale || 'N/A'}
**Expected Users:** ${context.userVolume ? `${context.userVolume} ${context.userVolumeType}` : 'N/A'}

${aiProjectOverview.description || context.description}`,
      });
      if (aiProjectOverview.objectives && aiProjectOverview.objectives.length > 0) {
        sections.push({
          title: 'Business Objectives',
          content: aiProjectOverview.objectives.map((o: string) => `• ${o}`).join('\n'),
        });
      }
      if (aiProjectOverview.constraints && aiProjectOverview.constraints.length > 0) {
        sections.push({
          title: 'Constraints',
          content: aiProjectOverview.constraints.map((c: string) => `• ${c}`).join('\n'),
        });
      }
    } else {
      const hasGst = this.checkAnswer(answers, 'gst-enabled', ['yes']);
      const hasMultiBranch = this.checkAnswer(answers, 'multi-branch', ['yes']);
      const hasService = this.checkAnswer(answers, 'service-management', ['yes']);

      const objectives = [
        'Streamline retail/wholesale operations',
        'Enable efficient inventory management',
        'Support multiple billing scenarios',
        'Enhance customer experience',
      ];

      const scope = [
        'Point of Sale operations',
        hasGst ? 'GST-compliant billing' : 'Standard billing',
        hasMultiBranch ? 'Multi-branch management' : 'Single location management',
        hasService ? 'Service management' : 'Product sales only',
        'Customer management',
        'Reporting and analytics',
      ];

      sections.push({
        title: 'Project Overview',
        content: `**Title:** ${context.title || 'Untitled Project'}
**Industry:** ${context.industry || 'N/A'}
**Project Type:** ${context.projectTypes ? context.projectTypes.join(', ') : 'N/A'}
**Expected Complexity:** ${context.scale || 'N/A'}
**Expected Users:** ${context.userVolume ? `${context.userVolume} ${context.userVolumeType}` : 'N/A'}

${context.description}`,
      });
      sections.push({
        title: 'Objectives',
        content: objectives.map(o => `• ${o}`).join('\n'),
      });
      sections.push({
        title: 'Scope',
        content: scope.map(s => `• ${s}`).join('\n'),
      });
      if (context.constraints) {
        sections.push({
          title: 'Constraints',
          content: context.constraints.split(';').map(c => `• ${c.trim()}`).join('\n'),
        });
      }
    }

    // Build modules in the shape the frontend expects (name, description, sub_modules)
    const contentModules = modules.map((m: any, idx: number) => ({
      id: idx + 1,
      name: m.name,
      description: m.description || '',
      priority: 'Must Have',
      sub_modules: ((m.subModules as any[]) || []).map((s: any, sIdx: number) => ({
        id: sIdx + 1,
        name: s.name,
        description: s.description || '',
      })),
    }));

    // Build user_flows in the shape the frontend expects
    const contentUserFlows = userFlows.map((f: any, idx: number) => ({
      id: idx + 1,
      module_id: 1,
      title: f.name,
      steps: f.steps.map((s: any) => `${s.action} (${s.actor}) → ${s.result}`).join('\n'),
    }));

    // Build requirements in the shape the frontend expects
    const contentRequirements = requirements.map((r: any, idx: number) => ({
      id: idx + 1,
      module_id: 1,
      code: r.code,
      title: `${r.module} - ${r.subModule}`,
      description: r.requirement,
      priority: r.priority,
      type: r.type,
    }));

    const finalProjectOverview = aiProjectOverview || {
      description: context.description,

      constraints: context.constraints ? context.constraints.split(';').map(c => c.trim()) : []
    };

    return {
      sections,
      projectOverview: finalProjectOverview,
      modules: contentModules,
      requirements: contentRequirements,
      user_flows: contentUserFlows,
    };
  }

  private buildMarkdown(context: ProjectContext, content: any): string {
    let md = `# Functional Requirements Document (FRD)\n\n`;
    md += `**Project:** ${context.title || context.description}\n`;
    md += `**Industry:** ${context.industry || 'N/A'}\n`;
    md += `**Generated:** ${new Date().toISOString()}\n\n`;

    // Sections
    if (content.sections) {
      content.sections.forEach((section: any, i: number) => {
        md += `## ${i + 1}. ${section.title}\n\n${section.content}\n\n`;
      });
    }

    // Module Overview
    md += `## Module Overview\n\n`;
    content.modules.forEach((mod: any, i: number) => {
      md += `### ${i + 1}. ${mod.name}\n${mod.description}\n\n`;
      if (mod.sub_modules) {
        mod.sub_modules.forEach((sub: any, j: number) => {
          md += `#### ${i + 1}.${j + 1} ${sub.name}\n${sub.description}\n\n`;
        });
      }
    });

    // Functional Requirements
    if (content.requirements && content.requirements.length > 0) {
      md += `## Functional Requirements\n\n`;
      md += `| ID | Title | Description | Priority | Type |\n`;
      md += `|---|---|---|---|---|\n`;
      content.requirements.forEach((req: any) => {
        md += `| ${req.code} | ${req.title} | ${req.description} | ${req.priority} | ${req.type} |\n`;
      });
      md += `\n`;
    }

    // Workflow Requirements
    if (content.user_flows && content.user_flows.length > 0) {
      md += `## Workflow Requirements\n\n`;
      content.user_flows.forEach((flow: any) => {
        md += `### ${flow.title}\n${flow.steps}\n\n`;
      });
    }

    return md;
  }

  private buildRequirements(modules: any[], answers: Record<string, string | string[]>): any[] {
    const requirements: any[] = [];
    let idCounter = 1;

    const addReq = (module: string, subModule: string, req: string, priority: string) => {
      requirements.push({
        id: `FR-${idCounter.toString().padStart(3, '0')}`,
        code: `FR-${idCounter.toString().padStart(3, '0')}`,
        module,
        subModule,
        requirement: `The system shall ${req}`,
        priority,
        type: 'Functional',
      });
      idCounter++;
    };

    addReq('Authentication', 'Login', 'allow users to authenticate using email/password credentials', 'Must Have');
    addReq('User Management', 'Profiles', 'maintain user profiles with essential information', 'Must Have');
    addReq('User Management', 'Roles', 'support role-based access control with configurable permissions', 'Must Have');
    addReq('Billing', 'Orders', 'allow creation of sales orders with products/services', 'Must Have');
    addReq('Billing', 'Invoices', 'generate invoices automatically upon order completion', 'Must Have');
    addReq('Inventory', 'Products', 'maintain a product catalog with name, price, and description', 'Must Have');
    addReq('Inventory', 'Stock', 'track real-time stock quantities', 'Must Have');
    addReq('Pricing', 'Management', 'manage product prices with support for retail pricing', 'Must Have');

    if (this.checkAnswer(answers, 'gst-enabled', ['yes'])) {
      addReq('Billing', 'GST', 'generate GST-compliant invoices with proper tax calculations', 'Must Have');
      addReq('Billing', 'GST', 'support multiple GST slabs (5%, 12%, 18%, 28%)', 'Must Have');
    }

    if (this.checkAnswer(answers, 'payment-methods', ['upi', 'card', 'wallet'])) {
      addReq('Billing', 'Payments', 'support digital payment methods', 'Should Have');
    }

    if (this.checkAnswer(answers, 'loyalty-program', ['yes'])) {
      addReq('Pricing', 'Loyalty', 'award loyalty points on purchases', 'Should Have');
    }

    if (this.checkAnswer(answers, 'service-management', ['yes'])) {
      addReq('Service', 'Booking', 'allow booking of services with date/time slots', 'Must Have');
    }

    return requirements;
  }

  private buildUserFlows(modules: any[], answers: Record<string, string | string[]>): any[] {
    const flows = [
      {
        code: 'UF-001',
        name: 'Retail Sale Flow',
        description: 'Standard retail sale transaction from product selection to invoice',
        steps: [
          { step: 1, action: 'Login to POS', actor: 'Cashier', system: 'Authenticate user', result: 'User authenticated' },
          { step: 2, action: 'Search/Scan Product', actor: 'Cashier', system: 'Search product catalog', result: 'Product added to cart' },
          { step: 3, action: 'Process Payment', actor: 'Customer', system: 'Process payment', result: 'Payment confirmed' },
          { step: 4, action: 'Generate Invoice', actor: 'System', system: 'Create invoice', result: 'Invoice generated' },
        ],
      },
      {
        code: 'UF-002',
        name: 'Customer Registration',
        description: 'New customer signup and profile creation',
        steps: [
          { step: 1, action: 'Initiate Signup', actor: 'Customer', system: 'Display form', result: 'Form shown' },
          { step: 2, action: 'Enter Details', actor: 'Customer', system: 'Validate', result: 'Validated' },
          { step: 3, action: 'Create Account', actor: 'System', system: 'Save user', result: 'Account created' },
        ],
      },
    ];

    return flows;
  }

  private buildDecisions(answers: Record<string, string | string[]>): any[] {
    return Object.entries(answers)
      .filter(([key, value]) => value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0))
      .map(([key, value]) => ({
        question: key.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        answer: Array.isArray(value) ? value.join(', ') : String(value),
      }));
  }

  private buildIntegrations(answers: Record<string, string | string[]>): any[] {
    const integrations: any[] = [];

    const gateways = answers['payment-gateways'];
    if (Array.isArray(gateways)) {
      gateways.forEach(g => {
        integrations.push({
          name: g,
          category: 'Payment Gateway',
          required: false,
          configuration: [],
        });
      });
    }

    return integrations;
  }

  private checkAnswer(answers: Record<string, string | string[]>, key: string, values: string[]): boolean {
    const answer = answers[key];
    if (Array.isArray(answer)) {
      return answer.some(v => values.includes(v));
    }
    return values.includes(answer as string);
  }
}

export const frdGenerator = FRDGeneratorService.getInstance();
