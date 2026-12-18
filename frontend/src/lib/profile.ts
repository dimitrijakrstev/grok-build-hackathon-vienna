// The signed-in user. Mock profile until we have auth (SPEC §3: no auth today).
// Public details from imploa.ai/ueber-uns and his LinkedIn profile.

export const CURRENT_USER = {
  id: "jannek",
  name: "Jannek Drexl",
  title: "CEO & Co-founder",
  role: "CEO & Co-founder",
  company: "Imploa AI GmbH",
  location: "Freiburg im Breisgau, Germany",
  email: "jannek@imploa.ai",
  avatar: "/avatars/jannek.jpg", // photo supplied by the team
  linkedin: "https://www.linkedin.com/in/jannekdrexl/",
  about:
    "Co-founded Imploa AI in 2026 with Achilleas Summa. Imploa brings AI agents into the core processes of mid-sized companies and enterprises: they take calls, handle emails and read documents, running on Imploa's own platform in AWS Frankfurt.",
} as const;
