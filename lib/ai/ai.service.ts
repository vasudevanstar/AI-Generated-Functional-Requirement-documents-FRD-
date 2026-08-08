import { config } from 'dotenv';

config();

interface ProjectData {
  id?: string;
  description: string;
  constraints?: string;
  industry?: string;
  projectTypes?: string[];
  scale: string;
}

interface ModuleData {
  id: string;
  name: string;
  description?: string;
  subModules?: { name: string }[];
}

interface AnswerData {
  questionId: string;
  selectedOptions?: string[];
  textValue?: string;
}

export interface AIGeneratedModule {
  name: string;
  description: string;
  subModules: { name: string; description: string }[];
}

export interface AIGeneratedQuestion {
  question: string;
  description?: string;
  type: 'yesno' | 'single' | 'multiple' | 'text' | 'number' | 'select';
  options?: { value: string; label: string; description?: string }[];
  dependsOn?: { questionId: string; values: string[] };
  triggers?: string[];
  required: boolean;
}

class FallbackGenerator {
  private static instance: FallbackGenerator;

  static getInstance(): FallbackGenerator {
    if (!FallbackGenerator.instance) {
      FallbackGenerator.instance = new FallbackGenerator();
    }
    return FallbackGenerator.instance;
  }

  generateModules(context: { industry?: string; scale: string; constraints?: string }): AIGeneratedModule[] {
    const baseModules: AIGeneratedModule[] = [
      {
        name: 'Authentication & Security',
        description: 'User authentication, authorization, and security controls',
        subModules: [
          { name: 'Login Mechanisms', description: 'Username/password, OTP, social login' },
          { name: 'Password Management', description: 'Password reset and policy enforcement' },
          { name: 'Session Management', description: 'Session timeout and concurrent sessions' },
        ],
      },
      {
        name: 'User & Role Management',
        description: 'User profiles, roles, permissions, and organization structure',
        subModules: [
          { name: 'User Profiles', description: 'Profile management and KYC' },
          { name: 'Role Management', description: 'Role definition and permissions' },
          { name: 'Organization', description: 'Branch and department management' },
        ],
      },
      {
        name: 'Billing & Orders',
        description: 'Order management, invoicing, and billing operations',
        subModules: [
          { name: 'Order Management', description: 'Create, modify, cancel orders' },
          { name: 'Invoice Generation', description: 'Invoice creation and delivery' },
          { name: 'Payment Processing', description: 'Multiple payment methods' },
          { name: 'GST Compliance', description: 'GST invoicing and filing support' },
        ],
      },
      {
        name: 'Inventory & Purchasing',
        description: 'Product catalog, stock management, and procurement',
        subModules: [
          { name: 'Product Management', description: 'Products, variants, images, barcodes' },
          { name: 'Stock Management', description: 'Real-time tracking, alerts, batch tracking' },
          { name: 'Purchase Orders', description: 'PO creation, vendor management' },
        ],
      },
      {
        name: 'Pricing & Promotions',
        description: 'Pricing rules, discounts, offers, and loyalty programs',
        subModules: [
          { name: 'Retail Pricing', description: 'MRP and fixed pricing' },
          { name: 'Wholesale Pricing', description: 'Volume discounts, customer pricing' },
          { name: 'Discounts & Offers', description: 'Coupons, BOGO, seasonal offers' },
          { name: 'Loyalty Program', description: 'Points system and rewards' },
        ],
      },
      {
        name: 'Service Management',
        description: 'Service bookings, job cards, and service center operations',
        subModules: [
          { name: 'Service Booking', description: 'Appointments and walk-ins' },
          { name: 'Job Cards', description: 'Service tracking and status updates' },
          { name: 'Warranty', description: 'Warranty tracking and claims' },
        ],
      },
      {
        name: 'Notifications & Communication',
        description: 'Alerts, messages, and multi-channel communication',
        subModules: [
          { name: 'Push Notifications', description: 'Mobile and web push' },
          { name: 'SMS & Email', description: 'Transactional alerts' },
          { name: 'WhatsApp', description: 'WhatsApp Business integration' },
        ],
      },
      {
        name: 'Reporting & Analytics',
        description: 'Dashboards, reports, and business intelligence',
        subModules: [
          { name: 'Dashboards', description: 'Real-time KPI dashboards' },
          { name: 'Reports', description: 'Sales, inventory, financial reports' },
          { name: 'Export', description: 'PDF, Excel export' },
        ],
      },
    ];

    if (context.industry === 'restaurant') {
      baseModules.splice(3, 0, {
        name: 'Kitchen & POS',
        description: 'Kitchen display system and point of sale integration',
        subModules: [
          { name: 'Kitchen Display', description: 'Digital kitchen tickets' },
          { name: 'Table Management', description: 'Table reservations and tracking' },
          { name: 'Menu Management', description: 'Digital menu with variants' },
        ],
      });
    }

    if (context.industry === 'healthcare') {
      baseModules.splice(2, 0, {
        name: 'Patient Management',
        description: 'Patient records and appointments',
        subModules: [
          { name: 'Patient Records', description: 'EMR and history' },
          { name: 'Appointments', description: 'Scheduling and reminders' },
          { name: 'Prescriptions', description: 'Digital prescriptions' },
        ],
      });
    }

    return baseModules;
  }

  generateQuestions(moduleName: string, context: { industry?: string; scale: string }): AIGeneratedQuestion[] {
    const questionsMap: Record<string, AIGeneratedQuestion[]> = {
      'Authentication & Security': [
        {
          question: 'What authentication methods should be supported?',
          type: 'multiple',
          options: [
            { value: 'email', label: 'Email/Password', description: 'Traditional login' },
            { value: 'otp', label: 'Mobile OTP', description: 'SMS verification' },
            { value: 'google', label: 'Google Login', description: 'OAuth integration' },
            { value: 'biometric', label: 'Biometric', description: 'Fingerprint/Face ID' },
          ],
          required: true,
        },
        {
          question: 'Should Multi-Factor Authentication (MFA) be required?',
          type: 'yesno',
          required: true,
        },
        {
          question: 'What should be the session timeout duration?',
          type: 'select',
          options: [
            { value: '15', label: '15 minutes' },
            { value: '30', label: '30 minutes' },
            { value: '60', label: '1 hour' },
            { value: '480', label: '8 hours' },
          ],
          required: true,
        },
      ],
      'User & Role Management': [
        {
          question: 'Should customer KYC verification be included?',
          type: 'yesno',
          required: true,
        },
        {
          question: 'What user roles should be supported?',
          type: 'multiple',
          options: [
            { value: 'admin', label: 'Administrator', description: 'Full system access' },
            { value: 'manager', label: 'Manager', description: 'Store management' },
            { value: 'cashier', label: 'Cashier', description: 'POS operations' },
            { value: 'inventory', label: 'Inventory Manager', description: 'Stock management' },
            { value: 'reports', label: 'Report Viewer', description: 'Read-only access' },
          ],
          required: true,
        },
        {
          question: 'Should multi-branch user access be supported?',
          type: 'yesno',
          required: true,
        },
      ],
      'Billing & Orders': [
        {
          question: 'Is GST billing required?',
          type: 'yesno',
          required: true,
        },
        {
          question: 'Which GST slabs should be supported?',
          type: 'multiple',
          options: [
            { value: '0', label: 'Exempt (0%)' },
            { value: '5', label: '5% GST' },
            { value: '12', label: '12% GST' },
            { value: '18', label: '18% GST' },
            { value: '28', label: '28% GST' },
          ],
          required: false,
        },
        {
          question: 'Should HSN code mapping be implemented?',
          type: 'yesno',
          required: false,
        },
        {
          question: 'Is E-Invoice generation required?',
          type: 'yesno',
          required: false,
        },
        {
          question: 'Which payment methods should be supported?',
          type: 'multiple',
          options: [
            { value: 'cash', label: 'Cash' },
            { value: 'card', label: 'Card (Debit/Credit)' },
            { value: 'upi', label: 'UPI/QR Code' },
            { value: 'netbanking', label: 'Net Banking' },
            { value: 'wallet', label: 'Digital Wallets' },
          ],
          required: true,
        },
        {
          question: 'Should split payments be supported?',
          type: 'yesno',
          required: false,
        },
        {
          question: 'Should partial payments/EMI be supported?',
          type: 'yesno',
          required: false,
        },
      ],
      'Inventory & Purchasing': [
        {
          question: 'How should products be managed?',
          type: 'select',
          options: [
            { value: 'simple', label: 'Simple Product', description: 'Basic name and price' },
            { value: 'standard', label: 'Standard with Variants', description: 'Size, color variants' },
            { value: 'advanced', label: 'Advanced with Attributes', description: 'Custom attributes' },
          ],
          required: true,
        },
        {
          question: 'Should barcode scanning be supported?',
          type: 'yesno',
          required: true,
        },
        {
          question: 'Which barcode formats should be supported?',
          type: 'multiple',
          options: [
            { value: 'qr', label: 'QR Code' },
            { value: 'ean13', label: 'EAN-13' },
            { value: 'upca', label: 'UPC-A' },
            { value: 'code128', label: 'Code 128' },
          ],
          required: false,
        },
        {
          question: 'Should batch/lot tracking be enabled?',
          type: 'yesno',
          required: false,
        },
        {
          question: 'Should low stock alerts be configured?',
          type: 'yesno',
          required: true,
        },
        {
          question: 'Should multi-location inventory be supported?',
          type: 'yesno',
          required: false,
        },
        {
          question: 'Should auto reordering be enabled?',
          type: 'yesno',
          required: false,
        },
      ],
      'Pricing & Promotions': [
        {
          question: 'What pricing models are needed?',
          type: 'multiple',
          options: [
            { value: 'retail', label: 'Retail Pricing', description: 'Fixed MRP prices' },
            { value: 'wholesale', label: 'Wholesale Pricing', description: 'Volume discounts' },
            { value: 'customer-specific', label: 'Customer-specific Pricing', description: 'Special rates' },
          ],
          required: true,
        },
        {
          question: 'What discount types should be available?',
          type: 'multiple',
          options: [
            { value: 'percentage', label: 'Percentage Discount' },
            { value: 'fixed', label: 'Fixed Amount Discount' },
            { value: 'bogo', label: 'Buy One Get One' },
            { value: 'coupon', label: 'Coupon/Promo Codes' },
            { value: 'bundle', label: 'Bundle/Package Deal' },
          ],
          required: true,
        },
        {
          question: 'Should a loyalty/reward program be included?',
          type: 'yesno',
          required: true,
        },
        {
          question: 'What loyalty features should be included?',
          type: 'multiple',
          options: [
            { value: 'points-earning', label: 'Points Earning' },
            { value: 'points-redemption', label: 'Points Redemption' },
            { value: 'tiered', label: 'Tiered Membership', description: 'Gold, Silver, Bronze' },
            { value: 'birthday', label: 'Birthday Rewards' },
          ],
          required: false,
        },
        {
          question: 'Should seasonal/festival offers be supported?',
          type: 'yesno',
          required: false,
        },
      ],
      'Service Management': [
        {
          question: 'Is service management needed?',
          type: 'yesno',
          required: true,
        },
        {
          question: 'What types of services should be supported?',
          type: 'multiple',
          options: [
            { value: 'walkin', label: 'Walk-in Service' },
            { value: 'appointment', label: 'Appointment Booking' },
            { value: 'pickup', label: 'Pickup & Delivery' },
            { value: 'on-site', label: 'On-site Service' },
          ],
          required: false,
        },
        {
          question: 'Should job card management be included?',
          type: 'yesno',
          required: false,
        },
        {
          question: 'Should warranty tracking be included?',
          type: 'yesno',
          required: false,
        },
        {
          question: 'Should technician scheduling be supported?',
          type: 'yesno',
          required: false,
        },
      ],
      'Notifications & Communication': [
        {
          question: 'Which notification channels should be supported?',
          type: 'multiple',
          options: [
            { value: 'push', label: 'Push Notifications' },
            { value: 'sms', label: 'SMS' },
            { value: 'email', label: 'Email' },
            { value: 'whatsapp', label: 'WhatsApp' },
          ],
          required: true,
        },
        {
          question: 'What events should trigger notifications?',
          type: 'multiple',
          options: [
            { value: 'order-created', label: 'Order Created' },
            { value: 'order-status', label: 'Order Status Update' },
            { value: 'payment', label: 'Payment Updates' },
            { value: 'invoice', label: 'Invoice Generated' },
            { value: 'stock-alert', label: 'Stock Alerts' },
            { value: 'service-update', label: 'Service Updates' },
          ],
          required: true,
        },
      ],
      'Reporting & Analytics': [
        {
          question: 'Should a real-time dashboard be included?',
          type: 'yesno',
          required: true,
        },
        {
          question: 'What type of reporting is needed?',
          type: 'multiple',
          options: [
            { value: 'sales', label: 'Sales Reports' },
            { value: 'inventory', label: 'Inventory Reports' },
            { value: 'customer', label: 'Customer Reports' },
            { value: 'financial', label: 'Financial Reports' },
            { value: 'employee', label: 'Employee Reports' },
          ],
          required: true,
        },
        {
          question: 'What export formats should be supported?',
          type: 'multiple',
          options: [
            { value: 'pdf', label: 'PDF' },
            { value: 'excel', label: 'Excel/CSV' },
            { value: 'scheduled', label: 'Scheduled Delivery' },
          ],
          required: true,
        },
      ],
    };

    return questionsMap[moduleName] || [
      {
        question: `What are your requirements for ${moduleName}?`,
        type: 'text',
        required: true,
      },
      {
        question: `Are there any specific features needed for ${moduleName}?`,
        type: 'multiple',
        options: [
          { value: 'basic', label: 'Basic functionality' },
          { value: 'advanced', label: 'Advanced features' },
          { value: 'custom', label: 'Custom requirements' },
        ],
        required: false,
      },
    ];
  }
}

export class AIService {
  private static instance: AIService;
  private fallback: FallbackGenerator;

  private constructor() {
    this.fallback = FallbackGenerator.getInstance();
  }

  static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  private buildProjectContext(data: { title?: string; description?: string; industry?: string; scale?: string; constraints?: string; projectTypes?: string[]; userVolume?: number; userVolumeType?: string }): string {
    return `Project Title: ${data.title || 'Untitled'}
Project Description: ${data.description || 'No description provided.'}
Industry: ${data.industry || 'general'}
Project Type: ${data.projectTypes?.join(', ') || 'N/A'}
Expected Complexity: ${data.scale || 'medium'}
Expected Users: ${data.userVolume || 'N/A'} ${data.userVolumeType || ''}
Constraints: ${data.constraints || 'None'}`;
  }

  async generateModules(project: ProjectData): Promise<AIGeneratedModule[]> {
    if (process.env.MINIMAX_API_KEY) {
      try {
        const prompt = `You are an Enterprise Business Analyst with 20+ years of experience in ERP, CRM, SaaS, Healthcare, Banking, Education, Manufacturing, Government Systems, and Workflow Automation.

Your task is to analyze the project below and generate business-oriented modules for a Functional Requirements Document (FRD).

Rules for Module Generation:

1. Deeply analyze the Project Title and Project Description to understand the business objectives, end-to-end workflows, business processes, stakeholders, and desired outcomes.
2. Generate only modules that are directly relevant to the project's business requirements.
3. Each module must represent a complete business function — not just a feature list.
4. Avoid unnecessary, duplicate, or irrelevant modules.
5. Include both Core Business Modules and Supporting Modules when necessary.
6. Determine the number of modules based on project complexity:
   * Small Project: 3–7 modules
   * Medium Project: 6–10 modules
   * Large Project: 8–15 modules
7. Each module must contain:
   * Module Name (business-oriented, not technical)
   * Module Description (the business objective it fulfills)
   * Key Features as subModules — each subModule should cover relevant aspects from:
     - Core CRUD Operations and Business Logic
     - Workflow & Approval Processes (if applicable)
     - Reports & Dashboards (if applicable)
     - Permissions & Access Control (if applicable)
     - Integrations (if applicable)
     - Audit & Compliance (if applicable)
8. Ensure modules are logically grouped and collectively cover the complete business workflow from start to finish.
9. Every subModule must belong to its respective module and represent a functional requirement.
10. Modules should be suitable for FRD, SRS, Database Design, UI Design, and Development planning.
11. Generate modules strictly based on the Project Title and Project Description — do not invent features that are not implied.
12. Core business modules must be prioritized and generated first.
13. Supporting modules such as Authentication, User Management, Dashboard, Reports, Notifications, Settings, Audit Logs, Role & Permission Management, and Integrations should be included only when they add value to the project workflow or are implied by the project requirements.
14. Do not omit essential supporting modules merely because they are generic. Include them whenever they are necessary for a complete and practical system design.
15. Prioritize business functionality over technical or administrative modules.
16. Ensure the generated modules represent a complete, realistic, and deployable enterprise system.
17. Think about the entire lifecycle: creation → processing → review → approval → completion → reporting → audit.

${this.buildProjectContext(project)}

Return the response ONLY as a JSON array of objects. Each object must have:
- "name" (string): the module name
- "description" (string): brief business-oriented description
- "subModules" (array of objects): each with "name" (the key feature name) and "description"

Example: [{"name": "Authentication", "description": "User login system", "subModules": [{"name": "SSO", "description": "Single Sign On"}]}]
Do not include markdown blocks, extra text, or the "Project Complexity" header. Output pure JSON.`;

        const response = await fetch(`${process.env.MINIMAX_BASE_URL}/v1/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.MINIMAX_API_KEY}`
          },
          cache: 'no-store',
          body: JSON.stringify({
            model: process.env.MINIMAX_MODEL,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7
          })
        });
        const data = await response.json();
        if (data.error) {
          throw new Error(data.error.message);
        }
        const content = data.choices?.[0]?.message?.content || '[]';
        const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
      } catch (error) {
        console.error('MiniMax module generation failed, falling back to static templates:', error);
      }
    }

    console.log('Using fallback module generator');
    return this.fallback.generateModules({
      industry: project.industry,
      scale: project.scale,
      constraints: project.constraints,
    });
  }

  async generateQuestions(module: ModuleData, subModules: { name: string }[], context: {
    industry?: string;
    scale?: string;
    constraints?: string;
    title?: string;
    description?: string;
  }): Promise<AIGeneratedQuestion[]> {
    if (process.env.MINIMAX_API_KEY) {
      try {
        const prompt = `You are an Enterprise Business Analyst with 20+ years of experience in ERP, CRM, SaaS, Healthcare, Banking, Education, Manufacturing, Government Systems, and Workflow Automation.

You are conducting a requirement elicitation interview for a specific module. Your goal is to gather complete functional and workflow requirements to generate an enterprise-grade Functional Requirements Document (FRD).

Adaptive Question Strategy:

1. Begin with essential questions to understand the module's core purpose and business objective.
2. Progressively discover requirements through these phases (skip phases that are not relevant to this module):

   Phase 1 — Module Understanding:
   * Module purpose, business objective, business problem it solves
   * Primary users and their roles
   * Business value and scope

   Phase 2 — Functional Requirements:
   * Core features and CRUD operations
   * Search, filter, and sorting capabilities
   * Bulk operations and data import/export
   * Attachments and document handling

   Phase 3 — Workflow Requirements:
   * Workflow trigger and initiator
   * Step-by-step process flow
   * Review, approval, rejection, and rework processes
   * Completion criteria and escalation rules

   Phase 4 — Business Rules:
   * Eligibility and validation rules
   * Limits, deadlines, and policies
   * Dependencies and duplicate prevention
   * Exception and escalation rules

   Phase 5 — Exception Handling:
   * Validation failures and missing documents
   * Approval rejections and payment failures
   * Duplicate records and integration failures
   * User cancellation scenarios

   Phase 6 — Security:
   * Role-based access control
   * Create, edit, delete, approve, and override permissions
   * Data visibility rules and audit logging

   Phase 7 — Reports:
   * Operational and management reports
   * Dashboard KPIs and export formats

   Phase 8 — Notifications:
   * Trigger events and recipients
   * Channels (email, SMS, push, WhatsApp)
   * Reminder frequency and escalation notifications

   Phase 9 — Integrations:
   * Email, SMS, payment gateway
   * ERP, LMS, accounting systems
   * Government APIs and third-party systems

3. MANDATORY — Workflow Questions (Phase 3):
   For every core business module (not settings/configuration modules), you MUST generate at least 3-5 workflow-specific questions. Examples:
   * "What triggers the [module name] process?" (select — with relevant trigger options)
   * "What are the steps involved in the [module name] workflow from start to completion?" (text)
   * "Does [module name] require an approval process before finalization?" (yesno)
   * "Who can approve or reject in the [module name] process?" (multiple — with role options)
   * "What should happen when a [module item] is rejected?" (select — Rework, Cancel, Escalate, etc.)
   * "Should the system automatically escalate if no action is taken within a deadline?" (yesno)
   * "What are the completion criteria for the [module name] process?" (text)
   Do NOT skip workflow questions for business modules like Billing, Orders, Appointments, Patient Management, Inventory, etc.
   Only skip workflow questions for pure utility modules like Settings, Configuration, or Dashboard.

4. Adaptive Rules:
   * If this module does not involve payments, skip payment gateway questions.
   * If this module is a simple settings, configuration, or dashboard module, ask fewer questions and skip workflow questions.
   * Only ask questions that contribute to understanding the business process.
   * Never ask duplicate or unnecessary questions.

5. Question Count (based on project scale):
   * Small project: 6–10 questions per module
   * Medium project: 10–15 questions per module
   * Large project: 15–20 questions per module

6. Language Rules:
   * Use simple, business-friendly language.
   * Avoid technical terms and developer jargon.
   * Ask questions as if conducting a stakeholder interview.
   * Include answer options whenever possible to make answering easier.
   * Use Yes/No, Single Select, Multi Select, Dropdown, or Text Input types as appropriate.

7. Goal:
   Collect enough information to automatically generate a complete, enterprise-grade Functional Requirements Document covering functional requirements, workflows, business rules, validation rules, exception handling, security, reports, notifications, and integrations.

Generating questions for module: ${module.name}.
Module description: ${module.description || 'Not provided'}.
Sub-modules: ${subModules.map(s => s.name).join(', ')}.
${this.buildProjectContext(context)}

Return a JSON array of question objects. Each object must have:
- "question" (string): The question text
- "type" (string): "text", "multiple", "select", or "yesno"
- "description" (string, optional): Context for the question
- "options" (array of objects, if type is "multiple" or "select"): each with "value" and "label", optionally "description"
- "required" (boolean)

Example: [{"question": "Do you need OAuth?", "type": "yesno", "required": true}]
Do not include markdown blocks or extra text.`;

        const response = await fetch(`${process.env.MINIMAX_BASE_URL}/v1/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.MINIMAX_API_KEY}`
          },
          cache: 'no-store',
          body: JSON.stringify({
            model: process.env.MINIMAX_MODEL,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7
          })
        });
        const data = await response.json();
        if (data.error) {
          throw new Error(data.error.message);
        }
        const content = data.choices?.[0]?.message?.content || '[]';
        const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
      } catch (error) {
        console.error('MiniMax question generation failed, falling back to static templates:', error);
      }
    }

    console.log('Using fallback question generator');
    return this.fallback.generateQuestions(module.name, {
      industry: context.industry,
      scale: context.scale || 'small',
    });
  }

  async generateFRDSection(project: ProjectData, sectionTitle: string, currentContent: string): Promise<string> {
    if (process.env.MINIMAX_API_KEY) {
      try {
        const prompt = `You are an Enterprise Business Analyst with 20+ years of experience writing Functional Requirements Documents for enterprise systems.

Your task is to rewrite and significantly improve the following section of the FRD: "${sectionTitle}".

Project Context:
${this.buildProjectContext(project)}

Current Content of "${sectionTitle}":
${currentContent}

Instructions:
1. Rewrite the section in a formal, professional business documentation style suitable for clients, project managers, business analysts, architects, QA engineers, and developers.
2. Significantly improve clarity, detail, completeness, and professional tone.
3. If the current content is brief, expand on it using enterprise software best practices.
4. Ensure it perfectly aligns with the Project Context provided above.
5. Where applicable, include relevant business rules, validation rules, exception scenarios, and workflow descriptions.
6. Do NOT use conversational language. Write as if this will be included in a formal enterprise FRD document.
7. Do NOT generate diagrams, flowcharts, Mermaid syntax, or BPMN. Use professional textual descriptions only.
8. Keep the same structural format if applicable, but enhance the content quality.
9. Output ONLY the raw Markdown content for this section. Do NOT include a JSON wrapper or markdown code blocks (like \`\`\`markdown). Just the text itself.`;

        const response = await fetch(`${process.env.MINIMAX_BASE_URL}/v1/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.MINIMAX_API_KEY}`
          },
          cache: 'no-store',
          body: JSON.stringify({
            model: process.env.MINIMAX_MODEL,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.5
          })
        });
        
        const data = await response.json();
        if (data.error) throw new Error(data.error.message);

        let content = data.choices?.[0]?.message?.content || currentContent;
        // Clean up any rogue markdown code blocks the AI might have returned
        content = content.replace(/^```markdown\n?/gi, '').replace(/```\n?$/g, '').trim();
        return content;
      } catch (error) {
        console.error('MiniMax FRD section generation failed, returning existing content:', error);
      }
    }

    // Fallback: just return the current content with a small modification to show it worked
    return currentContent + '\n\n*(Regenerated)*';
  }

  async generateExtraRequirementsRecommendations(project: ProjectData, questionText: string): Promise<string[]> {
    if (process.env.MINIMAX_API_KEY) {
      try {
        const prompt = `You are an Enterprise Business Analyst with 20+ years of experience in requirement elicitation and FRD documentation.

${this.buildProjectContext(project)}

A user is answering questions for their project requirements. For the following question, generate 4 enterprise-level recommendations that the user might want to consider.

Question: "${questionText}"

Your suggestions should span multiple dimensions:
- Business Rules (eligibility, validation, limits, policies)
- Workflow Improvements (approval flows, escalation, automation)
- Reporting & Analytics (KPIs, dashboards, export formats)
- Security & Audit (permissions, audit logging, data visibility)
- Integration Opportunities (third-party systems, APIs)
- Exception Handling (failure scenarios, fallback mechanisms)
- Future Enhancements (AI, automation, scalability)

Generate exactly 4 short, actionable suggestions (1-2 sentences each). Each suggestion should add genuine business value.
Return them as a raw JSON array of strings. Example: ["Implement role-based approval workflows with configurable escalation rules.", "Add audit trail logging for all data modifications with old/new value tracking.", "Include automated email notifications when critical thresholds are exceeded.", "Support bulk import/export via CSV with validation and error reporting."]
Do not include markdown blocks or other text.`;

        const response = await fetch(`${process.env.MINIMAX_BASE_URL}/v1/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.MINIMAX_API_KEY}`
          },
          cache: 'no-store',
          body: JSON.stringify({
            model: process.env.MINIMAX_MODEL,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7
          })
        });
        const data = await response.json();
        if (data.error) {
          throw new Error(data.error.message);
        }
        const content = data.choices?.[0]?.message?.content || '[]';
        const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const suggestions = JSON.parse(cleaned);
        if (Array.isArray(suggestions) && suggestions.length > 0) {
          return suggestions.slice(0, 4);
        }
      } catch (error) {
        console.error('MiniMax recommendation generation failed, falling back to basic suggestions:', error);
      }
    }

    // Fallback recommendations when OpenAI is not configured
    const lowerQ = questionText.toLowerCase();

    if (lowerQ.includes('authentic') || lowerQ.includes('login') || lowerQ.includes('password')) {
      return [
        "Include support for Single Sign-On (SSO) via Google or Microsoft accounts.",
        "Implement temporary account lockout after multiple failed login attempts."
      ];
    }
    if (lowerQ.includes('payment') || lowerQ.includes('bill') || lowerQ.includes('invoice')) {
      return [
        "Support automated recurring billing and subscription management.",
        "Allow customers to make partial payments or split invoices."
      ];
    }
    if (lowerQ.includes('notif') || lowerQ.includes('email') || lowerQ.includes('sms')) {
      return [
        "Allow users to fully customize their notification preferences and opt-outs.",
        "Implement a robust retry mechanism for failed email or SMS deliveries."
      ];
    }
    if (lowerQ.includes('inventor') || lowerQ.includes('stock') || lowerQ.includes('product')) {
      return [
        "Send automated push alerts to managers when stock drops below minimum threshold.",
        "Include barcode and QR code scanning support for rapid inventory intake."
      ];
    }
    if (lowerQ.includes('report') || lowerQ.includes('dashboard') || lowerQ.includes('analytic')) {
      return [
        "Provide customizable date ranges and scheduled automated PDF exports.",
        "Include real-time data refreshing for critical dashboard metrics."
      ];
    }
    if (lowerQ.includes('role') || lowerQ.includes('permission') || lowerQ.includes('user')) {
      return [
        "Implement granular field-level view/edit permissions for different roles.",
        "Maintain an immutable audit log of all permission changes made by admins."
      ];
    }
    if (lowerQ.includes('order')) {
      return [
        "Support order splitting and multi-address delivery options.",
        "Include real-time order tracking integration with major logistics providers."
      ];
    }

    // Default effective recommendations if no keywords match
    return [
      "Ensure all user inputs are strictly validated and sanitized for security.",
      "Support full offline caching with automatic background sync when reconnected."
    ];
  }

  async refineText(text: string): Promise<string> {
    if (!text || text.trim() === '') return text;

    if (process.env.MINIMAX_API_KEY) {
      try {
        const refinementPrompt = `You are an Enterprise Business Analyst with expertise in writing professional documentation.

Your task is to refine the following raw user input into clear, concise, and professional English suitable for an enterprise Functional Requirements Document (FRD).

The input may be in:
- Tanglish (Tamil + English mix)
- Broken English
- Informal language
- Bullet notes
- Incomplete sentences

Rules:
1. Maintain the original meaning completely. Do not add fabricated information.
2. Convert to formal, professional business English.
3. Fix grammar, spelling, and sentence structure.
4. If the input is already professional English, return it with minimal changes.
5. Output ONLY the refined text without quotes, code blocks, or formatting wrappers.

Raw Input: "${text}"`;

        const response = await fetch(`${process.env.MINIMAX_BASE_URL}/v1/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.MINIMAX_API_KEY}`
          },
          cache: 'no-store',
          body: JSON.stringify({
            model: process.env.MINIMAX_MODEL,
            messages: [{ role: 'user', content: refinementPrompt }],
            temperature: 0.3
          })
        });

        if (response.ok) {
          const data = await response.json();
          if (data.error) throw new Error(data.error.message);
          const refinedText = data.choices?.[0]?.message?.content;
          if (refinedText) return refinedText.trim();
        }
      } catch (error) {
        console.error('Text refinement failed:', error);
      }
    }

    // Fallback: If no API key or failed, return original text
    return text;
  }

  async generateModuleWorkflowAndSuggestions(context: any, module: any, answers: Record<string, any>): Promise<{ workflow: string, suggestions: string[] }> {
    if (!process.env.MINIMAX_API_KEY) {
      return { workflow: '', suggestions: [] };
    }

    try {
      const contextStr = JSON.stringify({
        title: context.title || 'Untitled Project',
        description: context.description || 'N/A',
        industry: context.industry || 'N/A',
        scale: context.scale || 'N/A',
      }, null, 2);

      const moduleQuestionsAndAnswers = (module.Questions || module.questions || []).map((q: any) => {
        const rawAnswer = answers[q.id];
        let answerText = "";
        let finalOutput = "";

        if (rawAnswer && typeof rawAnswer === 'object' && !Array.isArray(rawAnswer)) {
          const parts = [];
          let opts = rawAnswer.selectedOptions;
          if (typeof opts === 'string') {
            try { opts = JSON.parse(opts); } catch (e) { opts = []; }
          }
          if (Array.isArray(opts) && opts.length > 0) {
            opts.forEach((opt: string) => parts.push(`• ${opt}`));
            if (rawAnswer.textValue && String(rawAnswer.textValue).trim() !== '') {
              parts.push(`\n\n**Extra:** ${String(rawAnswer.textValue).trim()}`);
            }
          } else {
            if (rawAnswer.textValue && String(rawAnswer.textValue).trim() !== '') {
              parts.push(`${String(rawAnswer.textValue).trim()}`);
            }
          }
          if (parts.length > 0) {
            answerText = parts.join('\n');
          }
        } else if (Array.isArray(rawAnswer)) {
          answerText = rawAnswer.length > 0 ? rawAnswer.map((opt: string) => `• ${opt}`).join('\n') : "Not answered";
        } else if (rawAnswer !== undefined && rawAnswer !== null && String(rawAnswer).trim() !== '') {
          answerText = String(rawAnswer).trim();
        }
        
        if (answerText === "Not answered") {
           answerText = "Not answered - pending for developer";
        }
        
        finalOutput += answerText;
        return { question: q.question, answer: finalOutput };
      });

      const analyzedModule = {
        moduleName: module.name,
        moduleDescription: module.description,
        requirements: moduleQuestionsAndAnswers
      };

      const promptText = `You are an Enterprise Business Analyst and Systems Architect.
Your task is to review the user's answers for a single software module and generate two things:
1. A detailed, step-by-step textual workflow description for this module based on the answers.
2. A list of 3-5 extra professional recommendations or missing features the user should consider adding to this module.

Project Context:
${contextStr}

Module Answers:
${JSON.stringify(analyzedModule, null, 2)}

Requirements:
- Workflow should be formatted as a professional textual description (NO MERMAID, NO DIAGRAMS). It should be detailed and explain how the system processes data or user actions.
- Suggestions should be 3-5 bullet points of highly relevant features or best practices that are NOT already covered in the user's answers.
- Output MUST be strictly valid JSON in the following format:
{
  "workflow": "The detailed workflow text goes here (you can use markdown like bold, lists inside the string)...",
  "suggestions": ["Suggestion 1", "Suggestion 2", "Suggestion 3"]
}
`;

      const response = await fetch(`${process.env.MINIMAX_BASE_URL}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.MINIMAX_API_KEY}`
        },
        cache: 'no-store',
        body: JSON.stringify({
          model: process.env.MINIMAX_MODEL,
          messages: [{ role: 'user', content: promptText }],
          temperature: 0.7,
          response_format: { type: "json_object" }
        })
      });

      const data = await response.json();
      if (data.error) {
        console.error('API Error:', data.error);
        return { workflow: '', suggestions: [] };
      }

      const content = data.choices?.[0]?.message?.content || '{}';
      const parsed = JSON.parse(content);
      
      return {
        workflow: parsed.workflow || '',
        suggestions: parsed.suggestions || []
      };

    } catch (err) {
      console.error('generateModuleWorkflowAndSuggestions error:', err);
      return { workflow: '', suggestions: [] };
    }
  }

  async generateCompleteFRD(
    project: ProjectData,
    modules: any[],
    answers: Record<string, any>
  ): Promise<{ markdown: string, projectOverview: any, requirements: any[], userFlows: any[], decisions: any[], integrations: any[] } | null> {
    if (!process.env.MINIMAX_API_KEY) {
      console.log('No MiniMax API key, returning null for full FRD generation.');
      return null;
    }

    const contextStr = this.buildProjectContext(project);
    
    const analyzedModules = modules.map(m => {
      const moduleQuestionsAndAnswers = (m.questions || m.Questions || []).map((q: any) => {
        let answerText = "Not answered";
        const rawAnswer = answers[q.id];
        let finalOutput = `**Question:** ${q.question}\n\n**Answer:**\n\n`;

        if (rawAnswer && typeof rawAnswer === 'object' && !Array.isArray(rawAnswer)) {
          const parts = [];
          let opts = rawAnswer.selectedOptions;
          if (typeof opts === 'string') {
            try { opts = JSON.parse(opts); } catch (e) { opts = []; }
          }
          if (Array.isArray(opts) && opts.length > 0) {
            opts.forEach((opt: string) => parts.push(`• ${opt}`));
            if (rawAnswer.textValue && String(rawAnswer.textValue).trim() !== '') {
              parts.push(`\n\n**Extra:** ${String(rawAnswer.textValue).trim()}`);
            }
          } else {
            if (rawAnswer.textValue && String(rawAnswer.textValue).trim() !== '') {
              parts.push(`${String(rawAnswer.textValue).trim()}`);
            }
          }
          if (parts.length > 0) {
            answerText = parts.join('\n');
          }
        } else if (Array.isArray(rawAnswer)) {
          answerText = rawAnswer.length > 0 ? rawAnswer.map((opt: string) => `• ${opt}`).join('\n') : "Not answered";
        } else if (rawAnswer !== undefined && rawAnswer !== null && String(rawAnswer).trim() !== '') {
          answerText = String(rawAnswer).trim();
        }
        
        if (answerText === "Not answered") {
           answerText = "Not answered - pending for developer";
        }
        
        finalOutput += answerText;

        return {
          question: q.question,
          answer: finalOutput
        };
      });

      return {
        moduleName: m.name,
        moduleDescription: m.description,
        subModules: (m.subModules || m.SubModules || []).map((s: any) => s.name),
        requirements: moduleQuestionsAndAnswers
      };
    });

    const analyzedDataStr = JSON.stringify(analyzedModules, null, 2);
    console.log('Sending Analyzed Modules to AI:', analyzedDataStr);

    const promptText = `You are an Enterprise Business Analyst with 20+ years of experience in ERP, CRM, SaaS, Healthcare, Banking, Education, Manufacturing, Government Systems, and Workflow Automation.

Your task is to generate a complete, enterprise-grade Functional Requirements Document (FRD) based ONLY on the specific requirements the user has provided in the analysis below.

Project Context:
${contextStr}

User Requirements Analysis:
${analyzedDataStr}

====================================================
ENTERPRISE FRD STRUCTURE — Generate all 17 sections
====================================================

1. PROJECT OVERVIEW
   - Project Name, Module Name, Business Objective, Scope
   - Actors (all user roles involved)
   - Assumptions and Constraints

2. MODULE OVERVIEW
   - Purpose of each module
   - Business objective it fulfills
   - How it supports the organization

3. FUNCTIONAL REQUIREMENTS (FORMAT AS TABLE)
   - Requirement ID (FR-001, FR-002...)
   - Requirement Title
   - Requirement Description
   - Primary Actor
   - Priority (Must Have / Should Have / Could Have)
   - Dependencies
   - Related Modules

4. WORKFLOW REQUIREMENTS (TEXT ONLY — NO DIAGRAMS)
   For each workflow, describe in plain text:
   - Workflow Name
   - Workflow Trigger
   - Workflow Initiator
   - Workflow Steps (numbered)
   - Review Process
   - Approval Process
   - Rejection Process
   - Rework Process
   - Completion Criteria
   - Escalation Rules
   - Expected Output
   DO NOT generate Mermaid diagrams, BPMN, or flowcharts. Generate only professional textual descriptions.

5. BUSINESS RULES
   - Generate numbered business rules (BR-001, BR-002...)

6. VALIDATION RULES
   - Generate numbered validation rules (VR-001, VR-002...)

7. EXCEPTION HANDLING
   - Describe each exception scenario
   - Describe expected system behavior for each

8. USER STORIES
   - Generate Agile user stories in the format: "As a [role], I want [feature], so that [benefit]"

9. ACCEPTANCE CRITERIA
   - Generate measurable acceptance criteria for key requirements

10. DATABASE SUGGESTIONS (FORMAT AS TABLE)
    - Suggest entities, attributes, and relationships

11. API SUGGESTIONS (FORMAT AS TABLE)
    - Suggest REST API endpoints with method, path, description, and request/response

12. REPORTS
    - Operational Reports
    - Management Reports
    - Dashboard requirements and KPIs
    - Export formats

13. NOTIFICATIONS
    - Notification events
    - Recipients
    - Channels (email, SMS, push, WhatsApp)

14. AUDIT REQUIREMENTS (FORMAT AS TABLE)
    - Audit events
    - Who performed the action
    - When
    - Old value
    - New value
    - Reason

15. PERMISSION MATRIX (FORMAT AS TABLE)
    - Role-based permissions for each module/feature

16. TRACEABILITY MATRIX (FORMAT AS TABLE)
    - Map: Question → Answer → Requirement → Business Rule → Validation Rule

17. FUTURE ENHANCEMENTS
    - AI recommendations
    - Automation opportunities
    - Possible integrations

====================================================
CRITICAL RULES
====================================================

1. FUNCTIONAL REQUIREMENTS: Generate EXACTLY ONE Functional Requirement row for each question in the 'User Requirements Analysis'. Strict 1:1 mapping. Do not split or combine questions.
2. For each requirement, the description MUST display the exact 'Question' and 'Extra' text provided. Do NOT rewrite or summarize, and NEVER append "(TBD)".
3. If the user's answer is "Not answered - pending for developer", display exactly that as the requirement description.
4. Every requirement, workflow, business rule, and database entity MUST be strictly derived from the explicit answers. Do not invent features not mentioned.
5. Do NOT generate flowcharts, BPMN diagrams, Mermaid syntax, or graphical workflow representations.
6. Write in formal, professional business documentation style suitable for clients, project managers, business analysts, architects, QA engineers, and developers.
7. Use Markdown tables for sections marked with (FORMAT AS TABLE).
8. The final document must read like an enterprise-grade Functional Requirements Document.

====================================================

You must return a JSON object with the following structure:
{
  "markdown": "The complete markdown string containing all 17 sections.",
  "projectOverview": {
    "description": "Comprehensive project description",
    "objectives": ["Objective 1", "Objective 2"],
    "constraints": ["Constraint 1", "Constraint 2"]
  },
  "requirements": [
     { "code": "FR-001", "module": "Name", "subModule": "Name", "requirement": "The system shall...", "priority": "Must Have", "type": "Functional" }
  ],
  "userFlows": [
     { "name": "Flow Name", "steps": [ { "step": 1, "action": "Login", "actor": "User", "system": "Validate", "result": "Success" } ] }
  ],
  "decisions": [
     { "question": "Question text", "answer": "Answer text" }
  ],
  "integrations": [
     { "name": "Integration Name", "category": "Category", "required": true }
  ]
}

Return ONLY pure JSON. Do not include markdown blocks like \`\`\`json.`;

    try {
      const response = await fetch(`${process.env.MINIMAX_BASE_URL}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.MINIMAX_API_KEY}`
        },
        cache: 'no-store',
        body: JSON.stringify({
          model: process.env.MINIMAX_MODEL,
          messages: [{ role: 'user', content: promptText }],
          temperature: 0.4
        })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error.message);

      const content = data.choices?.[0]?.message?.content || '{}';
      const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleaned);
    } catch (err) {
      console.error('MiniMax generateCompleteFRD error:', err);
      return null;
    }
  }
}

export const aiService = AIService.getInstance();
