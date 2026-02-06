/**
 * Question Types and Configuration
 */

export interface QuestionOption {
    id: string;
    label: string;
    description?: string;
    followUpQuestions?: string[]; // Question IDs to ask if this option is selected
}

export interface Question {
    id: string;
    title: string;
    subtitle?: string;
    type: "single" | "multi" | "text" | "scale";
    options?: QuestionOption[];
    allowOther?: boolean;
    required?: boolean;
    placeholder?: string;
    condition?: { questionId: string; answers: string[] }; // Only show if condition met
}

export interface QuestionnaireConfig {
    title: string;
    questions: Question[];
}

export interface QuestionnaireAnswers {
    [questionId: string]: string | string[];
}

// Helper to detect project type from prompt
export function detectProjectType(prompt: string): string | null {
    const lower = prompt.toLowerCase();
    if (lower.includes("ecommerce") || lower.includes("store") || lower.includes("shop") || lower.includes("selling")) return "ecommerce";
    if (lower.includes("dashboard") || lower.includes("admin") || lower.includes("analytics") || lower.includes("crm") || lower.includes("cms")) return "dashboard";
    if (lower.includes("portfolio") || lower.includes("blog") || lower.includes("resume") || lower.includes("personal site")) return "portfolio";
    if (lower.includes("landing") || lower.includes("marketing") || lower.includes("waitlist") || lower.includes("business") || lower.includes("website")) return "landing";
    if (lower.includes("app") || lower.includes("platform") || lower.includes("saas") || lower.includes("software") || lower.includes("tool")) return "web_app";
    return null;
}

// Dynamic questions based on project type
export function getQuestionsForPrompt(prompt: string): Question[] {
    const detectedType = detectProjectType(prompt);
    const baseQuestions: Question[] = [];

    // Only ask "Project Type" if we can't guess it
    if (!detectedType) {
        baseQuestions.push({
            id: "project_type",
            title: "What type of project is this?",
            subtitle: "Select the best match",
            type: "single",
            options: [
                { id: "web_app", label: "Web Application", description: "Interactive app with state, user flows" },
                { id: "landing", label: "Landing Page", description: "Marketing page, product showcase" },
                { id: "dashboard", label: "Dashboard", description: "Data visualization, admin panel" },
                { id: "ecommerce", label: "E-commerce", description: "Product listings, cart, checkout" },
                { id: "portfolio", label: "Portfolio/Blog", description: "Personal site, content-focused" },
            ],
            allowOther: true,
            required: true,
        });
    }

    // 2. Specific Questions (High Priority)

    // E-commerce specific
    if (detectedType === "ecommerce") {
        baseQuestions.push({
            id: "product_type",
            title: "What type of products will you be selling?",
            subtitle: "Select one answer",
            type: "single",
            options: [
                { id: "physical", label: "Physical products", description: "Clothing, accessories, electronics" },
                { id: "digital", label: "Digital products", description: "E-books, software, courses" },
                { id: "services", label: "Services", description: "Consulting, booking, appointments" },
            ],
            allowOther: true,
        });

        baseQuestions.push({
            id: "payment_provider",
            title: "How do you want to accept payments?",
            type: "multi",
            options: [
                { id: "stripe", label: "Stripe", description: "Credit cards, Apple Pay" },
                { id: "paypal", label: "PayPal", description: "International payments" },
                { id: "manual", label: "Manual/COD", description: "Cash on delivery or bank transfer" },
            ],
        });

        baseQuestions.push({
            id: "product_count",
            title: "How many products will you have?",
            type: "single",
            options: [
                { id: "few", label: "1-10 products", description: "Small catalog, curated selection" },
                { id: "medium", label: "10-100 products", description: "Medium catalog with categories" },
                { id: "large", label: "100+ products", description: "Large inventory with search/filters" },
            ],
        });
    }

    // Dashboard specific
    if (detectedType === "dashboard") {
        baseQuestions.push({
            id: "data_source",
            title: "Where is your data coming from?",
            type: "single",
            options: [
                { id: "mock", label: "Mock Data", description: "Generate fake data for prototype" },
                { id: "supabase", label: "Supabase Database", description: "Real database with auth" },
                { id: "api", label: "External API", description: "Connect to existing REST/GraphQL API" },
            ],
        });

        baseQuestions.push({
            id: "data_viz",
            title: "What visualisations do you need?",
            type: "multi",
            options: [
                { id: "charts", label: "Charts & Graphs", description: "Line, bar, pie charts (Recharts)" },
                { id: "tables", label: "Data Tables", description: "Sortable, filterable tables" },
                { id: "metrics", label: "KPI Cards", description: "Key numbers and stats" },
            ],
        });
    }

    // Portfolio specific
    if (detectedType === "portfolio") {
        baseQuestions.push({
            id: "content_source",
            title: "How will you manage content?",
            type: "single",
            options: [
                { id: "mdx", label: "Markdown/MDX", description: "Write content in code (Developer friendly)" },
                { id: "cms", label: "Headless CMS", description: "Sanity, Contentful, etc." },
                { id: "hardcoded", label: "Static Content", description: "Simple text right in the components" },
            ],
        });
    }

    // Web App specific (New)
    if (detectedType === "web_app") {
        baseQuestions.push({
            id: "app_type",
            title: "What is the primary function of your app?",
            type: "single",
            options: [
                { id: "saas", label: "SaaS Platform", description: "Subscription-based software tools" },
                { id: "social", label: "Social/Community", description: "Feeds, messaging, profiles" },
                { id: "tool", label: "Utility Tool", description: "Calculator, converter, generator" },
            ],
            allowOther: true,
        });
    }

    // 3. Generic Questions (Lower Priority)
    baseQuestions.push({
        id: "core_features",
        title: "What are the must-have features?",
        subtitle: "Select all that apply",
        type: "multi",
        options: [
            { id: "auth", label: "User Authentication", description: "Login, signup, profiles" },
            { id: "database", label: "Database/Storage", description: "Save and retrieve data" },
            { id: "api", label: "API Integration", description: "Connect to external services" },
            { id: "payments", label: "Payments", description: "Accept money, subscriptions" },
            { id: "realtime", label: "Real-time Updates", description: "Live data, notifications" },
            { id: "responsive", label: "Mobile Responsive", description: "Works on all devices" },
        ],
        allowOther: true,
    });

    baseQuestions.push({
        id: "design_style",
        title: "What design style do you prefer?",
        subtitle: "This affects colors, spacing, and overall feel",
        type: "single",
        options: [
            { id: "modern", label: "Modern & Minimal", description: "Clean lines, lots of whitespace" },
            { id: "bold", label: "Bold & Vibrant", description: "Bright colors, strong typography" },
            { id: "professional", label: "Professional", description: "Corporate, trustworthy feel" },
            { id: "playful", label: "Playful & Fun", description: "Rounded shapes, animations" },
            { id: "dark", label: "Dark Mode", description: "Dark backgrounds, high contrast" },
        ],
        allowOther: true,
    });

    baseQuestions.push({
        id: "complexity",
        title: "How complete should the first version be?",
        type: "single",
        options: [
            { id: "mvp", label: "MVP / Prototype", description: "Core features only, get it working fast" },
            { id: "complete", label: "Feature Complete", description: "All features, polished UI/UX" },
            { id: "production", label: "Production Ready", description: "Error handling, edge cases, optimized" },
        ],
    });

    return baseQuestions;
}

// Analyze answers and determine if more questions needed
export function analyzeAnswers(answers: QuestionnaireAnswers, _questions: Question[]): Question[] {
    const additionalQuestions: Question[] = [];

    // Check if auth was selected - ask about providers
    if (answers.core_features && (answers.core_features as string[]).includes("auth")) {
        additionalQuestions.push({
            id: "auth_providers",
            title: "What authentication methods do you need?",
            type: "multi",
            options: [
                { id: "email", label: "Email/Password", description: "Traditional signup" },
                { id: "google", label: "Google OAuth", description: "Sign in with Google" },
                { id: "magic_link", label: "Magic Link", description: "Passwordless email login" },
            ],
        });
    }

    // Check if payments selected
    if (answers.core_features && (answers.core_features as string[]).includes("payments")) {
        additionalQuestions.push({
            id: "payment_type",
            title: "What type of payments?",
            type: "single",
            options: [
                { id: "one_time", label: "One-time payments", description: "Single purchases" },
                { id: "subscription", label: "Subscriptions", description: "Recurring billing" },
                { id: "both", label: "Both", description: "One-time and recurring" },
            ],
        });
    }

    return additionalQuestions;
}

// Generate a structured PRD from answers
// Generate a structured PRD from answers
export function generateTaskList(prompt: string, answers: QuestionnaireAnswers): TaskList {
    const projectType = answers.project_type as string;
    const features = (answers.core_features as string[]) || [];
    // const complexity = answers.complexity as string; // complexity is unused
    const design = (answers.design_style as string) || "modern";

    const tasks: Task[] = [];

    // 1. Foundation
    tasks.push({
        id: "foundation",
        title: "Project Foundation",
        status: "pending",
        subtasks: [
            { id: "setup-1", title: "Initialize React + Vite + TypeScript project", status: "pending" },
            { id: "setup-2", title: `Configure TailwindCSS with '${design}' design tokens`, status: "pending" },
            { id: "setup-3", title: "Install core dependencies (lucide-react, clsx, tailwind-merge)", status: "pending" },
            { id: "setup-4", title: "Setup React Router and basic route structure", status: "pending" },
            { id: "setup-5", title: "Create reusable UI component: Button", status: "pending" },
            { id: "setup-6", title: "Create reusable UI component: Card/Container", status: "pending" },
            { id: "setup-7", title: "Create reusable UI component: Input/Form", status: "pending" },
        ],
    });

    // 2. Core Layout
    const layoutSubtasks: Subtask[] = [
        { id: "layout-1", title: "Create MainLayout wrapper component", status: "pending" },
        { id: "layout-2", title: "Building responsive Navigation Bar", status: "pending" },
        { id: "layout-3", title: "Create Mobile Menu (Hamburger)", status: "pending" },
        { id: "layout-4", title: "Build Footer section", status: "pending" },
        { id: "layout-5", title: "Implement dark/light mode toggle", status: "pending" },
    ];

    if (projectType === "dashboard") {
        layoutSubtasks.push({ id: "layout-6", title: "Create Sidebar navigation component", status: "pending" });
    }

    tasks.push({
        id: "layout",
        title: "Layout & Navigation",
        status: "pending",
        subtasks: layoutSubtasks,
    });

    // 3. Feature: Content / Landing
    if (projectType === "landing" || projectType === "portfolio" || projectType === "web_app") {
        tasks.push({
            id: "landing_content",
            title: "Landing & Content Pages",
            status: "pending",
            subtasks: [
                { id: "content-1", title: "Design Hero Section with CTA", status: "pending" },
                { id: "content-2", title: "Create Features/Services Grid", status: "pending" },
                { id: "content-3", title: "Build About/Bio Section", status: "pending" },
                { id: "content-4", title: "Create Testimonials/Social Proof component", status: "pending" },
                { id: "content-5", title: "Implement Contact Form", status: "pending" },
            ],
        });
    }

    // 4. Feature: Blog/Portfolio specific
    if (projectType === "portfolio") {
        tasks.push({
            id: "portfolio_features",
            title: "Portfolio System",
            status: "pending",
            subtasks: [
                { id: "port-1", title: "Create Project Card component", status: "pending" },
                { id: "port-2", title: "Build Projects Grid/Gallery page", status: "pending" },
                { id: "port-3", title: "Implement Project Detail view", status: "pending" },
                { id: "port-4", title: "Add filtering via tags/categories", status: "pending" },
            ],
        });
    }

    // 5. Feature: Authentication
    if (features.includes("auth")) {
        tasks.push({
            id: "auth_sys",
            title: "Authentication System",
            status: "pending",
            subtasks: [
                { id: "auth-1", title: "Set up Auth Context/Store", status: "pending" },
                { id: "auth-2", title: "Create Login Page UI", status: "pending" },
                { id: "auth-3", title: "Create Registration Page UI", status: "pending" },
                { id: "auth-4", title: "Implement Protected Route wrapper", status: "pending" },
                { id: "auth-5", title: "Build User Profile Settings page", status: "pending" },
            ],
        });
    }

    // 6. Feature: Dashboard/Admin
    if (projectType === "dashboard" || features.includes("database")) {
        tasks.push({
            id: "data_views",
            title: "Data Visualization & Management",
            status: "pending",
            subtasks: [
                { id: "data-1", title: "Create Stats/Metrics Cards", status: "pending" },
                { id: "data-2", title: "Build Data Table with sorting/filtering", status: "pending" },
                { id: "data-3", title: "Implement CRUD Modal (Create/Edit)", status: "pending" },
                { id: "data-4", title: "Create Analytics Charts (recharts/chart.js)", status: "pending" },
            ],
        });
    }

    // 7. Feature: E-commerce
    if (projectType === "ecommerce" || features.includes("payments")) {
        tasks.push({
            id: "store_sys",
            title: "E-Commerce Functionality",
            status: "pending",
            subtasks: [
                { id: "shop-1", title: "Design Product Card component", status: "pending" },
                { id: "shop-2", title: "Build Product Catalog layout", status: "pending" },
                { id: "shop-3", title: "Create Product Single View with gallery", status: "pending" },
                { id: "shop-4", title: "Implement Shopping Cart Context", status: "pending" },
                { id: "shop-5", title: "Build Cart Slide-over/Drawer", status: "pending" },
                { id: "shop-6", title: "Create Checkout Page UI", status: "pending" },
            ],
        });
    }

    // 8. Feature: Realtime
    if (features.includes("realtime")) {
        tasks.push({
            id: "realtime_sys",
            title: "Real-time Features",
            status: "pending",
            subtasks: [
                { id: "rt-1", title: "Setup WebSocket/Socket.io connection", status: "pending" },
                { id: "rt-2", title: "Create Live Notifications toast system", status: "pending" },
                { id: "rt-3", title: "Implement Live Chat/feed component", status: "pending" },
            ],
        });
    }

    // 9. Final Steps
    tasks.push({
        id: "polish",
        title: "Polish & Launch Prep",
        status: "pending",
        subtasks: [
            { id: "polish-1", title: "Ensure mobile responsiveness on all pages", status: "pending" },
            { id: "polish-2", title: "Add loading skeletons/spinners for data states", status: "pending" },
            { id: "polish-3", title: "Implement 404 Not Found page", status: "pending" },
            { id: "polish-4", title: "Theme consistency check (Fonts/Colors)", status: "pending" },
            { id: "polish-5", title: "Clean up project (remove unused code)", status: "pending" },
        ],
    });

    return {
        projectName: prompt.slice(0, 50),
        tasks,
        currentTask: null,
        generatedFiles: [],
    };
}

export interface Subtask {
    id: string;
    title: string;
    status: "pending" | "in_progress" | "complete" | "failed";
    code?: string;
}

export interface Task {
    id: string;
    title: string;
    status: "pending" | "in_progress" | "complete" | "failed";
    subtasks: Subtask[];
}

export interface TaskList {
    projectName: string;
    tasks: Task[];
    currentTask: string | null;
    generatedFiles: string[];
}
