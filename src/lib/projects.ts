export type Project = { title: string; role: string; stack: string; date: string; image: string; points: string[] };

/* The Projects section, in this order. The images show on hover and are in public/projects. */
export const PROJECTS: Project[] = [
  {
    title: "Morphix",
    role: "Image Canvas Editor",
    stack: "Next.js, Nest.js, Fabric.js, Redis, Docker",
    date: "January 2025",
    image: "/projects/genie1.webp",
    points: [
      "Built an AI-powered image editor for custom canvases with image/text generation, visual effects, dynamic templates, stickers, shapes, and real-time editing using Fabric.js.",
      "Optimized performance with Redis caching, GPU acceleration via Runpod, and scalable microservices using Docker & Nest.js.",
    ],
  },
  {
    title: "JobNest",
    role: "Job Portal Website (MERN)",
    stack: "MongoDB, Express.js, React, Node.js, Tailwind CSS",
    date: "August 2024",
    image: "/projects/jobnest1.webp",
    points: [
      "Built a job search platform with advanced filters, pagination, and real-time job listing management via RESTful APIs with MongoDB.",
      "Delivered a responsive Tailwind CSS UI and secure authentication/authorization using Firebase.",
    ],
  },
  {
    title: "Leprosy Detector",
    role: "Web Application",
    stack: "Node.js, Express.js, React.js, AI, ML",
    date: "May 2024",
    image: "/projects/leprosy-card.webp",
    points: [
      "Developed a web application to diagnose and spread awareness about leprosy, using an AI/ML model based on Convolutional Neural Networks (CNN).",
      "Built WEvolve, a microblogging site for disease awareness, with a RAG (Retrieval-Augmented Generation)-powered chatbot to accurately answer user queries related to the platform and health topics.",
    ],
  },
];
