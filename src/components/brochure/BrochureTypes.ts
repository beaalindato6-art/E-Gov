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
    keyFeatures: string[];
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
    bottomIconsLabels: string[];
    generatedImage?: string;
  };
  contactInfo: string;
}

export const initialBrochureState: BrochureState = {
  portalMission: "The E-Governance Portal is a digital platform designed to modernize and improve how local government services are delivered to citizens. It aims to make government transactions faster, more transparent, and more accessible by shifting traditional paper-based processes into an online system. Residents can conveniently access essential services such as document requests, permits, payments, and public information without physical visits, reducing queues and processing delays. The system promotes transparency and accountability through clear tracking and enhances communication via real-time updates.",
  leftPanel: {
    title: "Building a Smart, Transparent, and People-Centered Local Government",
    shortDescription: "Our digital platform is designed to bridge the gap between citizens and their local government, providing a seamless and efficient way to interact and access vital services.",
    benefitsForEveryone: [
      { category: "For Citizens", description: "Easy access to all government services from any device." },
      { category: "For Officials", description: "Efficient processing of documents and citizen requests." },
      { category: "For Community", description: "Increased transparency and direct public participation." }
    ],
    bottomIllustrationDescription: "Illustration of diverse people using devices in front of a government building with a flag."
  },
  middlePanel: {
    header: "Key Features",
    keyFeatures: [
      "Online Applications",
      "Public Announcements",
      "Document Requests",
      "Feedback & Inquiries",
      "Secure & Transparent"
    ],
    howItWorksSteps: [
      { step: "Register", description: "Create an account on the portal." },
      { step: "Choose a Service", description: "Select from a wide range of available digital services." },
      { step: "Submit & Track", description: "Upload documents and monitor your application status." },
      { step: "Receive", description: "Get your documents or approvals digitally or via mail." }
    ],
    contactInfoSection: "Visit us at www.cityportal.gov or call (555) 123-4567"
  },
  rightPanel: {
    largeTitle: "E-Governance Portal",
    subtitle: "Enhancing Transparency and Accessibility in Local Government Transactions",
    backgroundIllustrationDescription: "Background image of a government building with palm trees and a national flag.",
    foregroundIllustrationDescription: "Foreground: laptop showing portal interface (permits, documents, announcements, feedback icons).",
    bottomIconsLabels: ["Transparency", "Accessibility", "Accountability"]
  },
  contactInfo: "Support: support@cityportal.gov\nMain: (555) 123-4567\nOffice: 123 Civic Plaza"
};
