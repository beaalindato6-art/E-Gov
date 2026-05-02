export interface BrochureState {
  portalMission: string;
  leftPanel: {
    title: string;
    shortDescription: string;
    benefitsForEveryone: Array<{
      category: string;
      description: string;
    }>;
    bottomIllustrationDescription: string;
    generatedImage?: string;
  };
  middlePanel: {
    header: string;
    keyFeatures: Array<{
      name: string;
      description: string;
    }>;
    howItWorksSteps: Array<{
      step: string;
      description: string;
    }>;
    contactInfoSection: string;
  };
  rightPanel: {
    largeTitle: string;
    subtitle: string;
    backgroundIllustrationDescription: string;
    foregroundIllustrationDescription: string;
    bottomIcons: Array<{
      label: string;
      description: string;
    }>;
    generatedImage?: string;
  };
  contactInfo: {
    website: string;
    email: string;
    phone: string;
    address: string;
  };
}

export const initialBrochureState: BrochureState = {
  portalMission: "The E-Governance Portal is a digital platform designed to transform the way citizens interact with local government services. It promotes transparency, improves efficiency, and ensures convenient access to essential services—anytime, anywhere.",
  leftPanel: {
    title: "Building a Smart, Transparent, and People-Centered Local Government",
    shortDescription: "The E-Governance Portal is a digital platform designed to transform the way citizens interact with local government services. It promotes transparency, improves efficiency, and ensures convenient access to essential services—anytime, anywhere.",
    benefitsForEveryone: [
      { category: "FOR CITIZENS", description: "Easy access to government services and information without the need to visit the office." },
      { category: "FOR GOVERNMENT OFFICIALS", description: "Efficient processing, accurate records, and improved service delivery." },
      { category: "FOR THE COMMUNITY", description: "Promotes transparency, accountability, and active participation in governance." }
    ],
    bottomIllustrationDescription: "Illustration of diverse people using devices in front of a government building with a flag."
  },
  middlePanel: {
    header: "KEY FEATURES",
    keyFeatures: [
      { name: "ONLINE APPLICATIONS", description: "Apply for permits and other services online with ease." },
      { name: "PUBLIC ANNOUNCEMENTS", description: "Stay updated with the latest news, events, and advisories." },
      { name: "DOCUMENT REQUESTS", description: "Request documents and certificates conveniently online." },
      { name: "FEEDBACK & INQUIRIES", description: "Send feedback or inquiries and get responses faster." },
      { name: "SECURE & TRANSPARENT", description: "Your data is safe. Transactions are tracked and transparent." }
    ],
    howItWorksSteps: [
      { step: "REGISTER", description: "Create an account on the portal." },
      { step: "CHOOSE A SERVICE", description: "Select the service you need." },
      { step: "SUBMIT & TRACK", description: "Submit your request and track its status in real-time." },
      { step: "RECEIVE", description: "Receive updates and your document online." }
    ],
    contactInfoSection: "Visit us at www.lgu-portal.gov.ph or call 09278069416"
  },
  rightPanel: {
    largeTitle: "E-GOVERNANCE PORTAL",
    subtitle: "ENHANCING TRANSPARENCY AND ACCESSIBILITY IN LOCAL GOVERNMENT TRANSACTIONS",
    backgroundIllustrationDescription: "Background image of a government building with palm trees and a national flag.",
    foregroundIllustrationDescription: "Foreground: laptop showing portal interface (permits, documents, announcements, feedback icons).",
    bottomIcons: [
      { label: "TRANSPARENCY", description: "Open and clear information for all." },
      { label: "ACCESSIBILITY", description: "Services anytime, anywhere." },
      { label: "ACCOUNTABILITY", description: "Building trust through responsible governance." }
    ]
  },
  contactInfo: {
    website: "www.lgu-portal.gov.ph",
    email: "support@lgu-portal.gov.ph",
    phone: "09278069416",
    address: "Your Local Government Office"
  }
};
