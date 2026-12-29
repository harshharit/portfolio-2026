export type Experience = {
  id: string;
  company: string;
  role: string;
  date: string;
  location: string;
  summary: string;
  detail: string;
  status: "Ongoing" | "Completed";
};

/* Oldest first: the timeline runs from left to right. */
export const EXPERIENCE: Experience[] = [
  {
    id: "google-cloud-trainee",
    company: "Google Cloud",
    role: "Google Cloud Trainee",
    date: "Apr 2020 – Jul 2020",
    location: "Remote",
    summary: "Trained in Google Cloud services including Compute Engine, Cloud Storage, and Networking.",
    detail:
      "Gained hands-on experience with cloud deployment, resource management, and security best practices. Built and deployed small-scale projects on GCP to strengthen practical understanding.",
    status: "Completed",
  },
  {
    id: "jakson-internship",
    company: "Jakson Group Pvt. Ltd.",
    role: "Frontend Developer",
    date: "Feb 2023 – Apr 2023",
    location: "Noida",
    summary: "Completed a 3-month paid internship under Jakson's Business Unit – Information Technology.",
    detail:
      "Gained hands-on experience with component-based architecture, state management, React hooks, React Routing, and the React ecosystem.",
    status: "Completed",
  },
  {
    id: "pharynx-ai",
    company: "Pharynx AI",
    role: "Full Stack Developer",
    date: "May 2023 – Dec 2025",
    location: "Noida",
    summary: "Integrated AI models in projects like Talking Avatar, AI Image Generator, and AI LLM Chat Model.",
    detail:
      "Developed the full frontend and backend for an AI-driven platform using Next.js and Nest.js, ensuring high performance and scalability. Collaborated with cross-functional teams to deliver AI-powered features and optimize backend systems.",
    status: "Completed",
  },
];
