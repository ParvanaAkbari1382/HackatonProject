import { createRequire } from "node:module";
import { resolve } from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const require = createRequire(resolve("prisma", "seed.ts"));
const { loadEnvConfig } = require("@next/env") as typeof import("@next/env");
loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

const mentors = [
  {
    name: "Maya Chen",
    email: "maya@bridge.demo",
    headline: "Senior Product Designer",
    company: "Figma",
    location: "San Francisco, CA",
    bio: "Helping early-career designers find their voice, build portfolios, and grow into leadership.",
    expertise: ["Product design", "Portfolio", "Leadership"],
    skills: ["Portfolio reviews", "Design systems", "Coaching"],
    yearsExperience: 9,
    sessionsCompleted: 84,
    rating: 4.9,
    accent: "peach",
  },
  {
    name: "Jordan Lee",
    email: "jordan@bridge.demo",
    headline: "Engineering Manager",
    company: "Stripe",
    location: "New York, NY",
    bio: "Making the jump from individual contributor to confident, people-first engineering leader.",
    expertise: ["Career growth", "Engineering", "Management"],
    skills: ["Team leadership", "System design", "Interviewing"],
    yearsExperience: 12,
    sessionsCompleted: 112,
    rating: 5.0,
    accent: "sky",
  },
  {
    name: "Amara Okafor",
    email: "amara@bridge.demo",
    headline: "Growth Marketing Director",
    company: "Notion",
    location: "Austin, TX",
    bio: "Turning curiosity into a clear marketing career, with a special love for early-stage teams.",
    expertise: ["Marketing", "Startups", "Strategy"],
    skills: ["Growth strategy", "Storytelling", "Analytics"],
    yearsExperience: 8,
    sessionsCompleted: 67,
    rating: 4.9,
    accent: "lilac",
  },
  {
    name: "Eli Thompson",
    email: "eli@bridge.demo",
    headline: "Staff Software Engineer",
    company: "Vercel",
    location: "Seattle, WA",
    bio: "A practical sounding board for frontend craft, system design, and finding your next challenge.",
    expertise: ["Frontend", "System design", "Interviewing"],
    skills: ["React", "TypeScript", "Technical mentoring"],
    yearsExperience: 10,
    sessionsCompleted: 95,
    rating: 4.8,
    accent: "mint",
  },
];

async function main() {
  const demoPasswordHash = await bcrypt.hash("BridgeDemo2026!", 12);
  const demoAdminPasswordHash = await bcrypt.hash("BridgeAdminDemo2026!", 12);
  const demoStudent = await prisma.user.upsert({
    where: { email: "alex@bridge.demo" },
    update: { role: "STUDENT", passwordHash: demoPasswordHash },
    create: {
      name: "Alex Morgan",
      email: "alex@bridge.demo",
      passwordHash: demoPasswordHash,
      role: "STUDENT",
    },
  });

  await prisma.studentProfile.upsert({
    where: { userId: demoStudent.id },
    update: {},
    create: {
      userId: demoStudent.id,
      university: "Northwestern University",
      department: "McCormick School of Engineering",
      degree: "BS Computer Science",
      skills: ["TypeScript", "Research", "Product thinking"],
      interests: ["Design", "Startups", "Accessibility"],
      careerGoals: ["Become a product engineer", "Lead an inclusive product team"],
      bio: "Curious student building useful things and learning from people who have done it before.",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@bridge.demo" },
    update: { role: "ADMIN", passwordHash: demoAdminPasswordHash },
    create: {
      name: "Bridge Demo Admin",
      email: "admin@bridge.demo",
      passwordHash: demoAdminPasswordHash,
      role: "ADMIN",
    },
  });

  for (const [index, mentor] of mentors.entries()) {
    const user = await prisma.user.upsert({
      where: { email: mentor.email },
      update: { role: "MENTOR", passwordHash: demoPasswordHash },
      create: {
        name: mentor.name,
        email: mentor.email,
        passwordHash: demoPasswordHash,
        role: "MENTOR",
        mentorProfile: {
          create: {
            headline: mentor.headline,
            company: mentor.company,
            location: mentor.location,
            bio: mentor.bio,
            expertise: mentor.expertise,
            skills: mentor.skills,
            yearsExperience: mentor.yearsExperience,
            sessionsCompleted: mentor.sessionsCompleted,
            rating: mentor.rating,
            accent: mentor.accent,
          },
        },
      },
    });

    await prisma.mentorProfile.upsert({
      where: { userId: user.id },
      update: { skills: mentor.skills },
      create: {
        userId: user.id,
        headline: mentor.headline,
        company: mentor.company,
        location: mentor.location,
        bio: mentor.bio,
        expertise: mentor.expertise,
        skills: mentor.skills,
        yearsExperience: mentor.yearsExperience,
        sessionsCompleted: mentor.sessionsCompleted,
        rating: mentor.rating,
        accent: mentor.accent,
      },
    });

    const serviceId = `demo-service-${mentor.email.split("@")[0]}`;
    await prisma.mentorshipService.upsert({
      where: { id: serviceId },
      update: {
        serviceType: index === 1 ? "PAID_ONE_TO_ONE" : "FREE_ONE_TO_ONE",
        durationMins: 45,
        priceCents: index === 1 ? 2500 : 0,
        delivery: "ONLINE",
      },
      create: {
        id: serviceId,
        mentorId: user.id,
        title: index === 0 ? "Portfolio coaching" : "Career coaching",
        description: "Practical one-to-one guidance with clear next steps and time for your questions.",
        serviceType: index === 1 ? "PAID_ONE_TO_ONE" : "FREE_ONE_TO_ONE",
        durationMins: 45,
        priceCents: index === 1 ? 2500 : 0,
        delivery: "ONLINE",
      },
    });

    const sessionId = `demo-session-${mentor.email.split("@")[0]}`;
    await prisma.availability.upsert({
      where: { id: sessionId },
      update: {},
      create: {
        id: sessionId,
        mentorId: user.id,
        serviceId,
        title: index === 0 ? "Portfolio review" : "Career coaching session",
        startsAt: new Date(`2027-01-${String(18 + index).padStart(2, "0")}T17:00:00Z`),
        durationMins: 45,
        priceCents: index === 1 ? 2500 : 0,
      },
    });
  }

  for (const group of [
    { name: "Design & Make", interest: "DESIGN", description: "Share work, swap feedback, and build a portfolio you’re proud of.", mentor: "Maya Chen" },
    { name: "Future Founders", interest: "STARTUPS", description: "Meet curious builders and turn your big idea into a first step.", mentor: "Amara Okafor" },
    { name: "Code Together", interest: "TECHNOLOGY", description: "Learn by making. Pair up on projects and get unstuck together.", mentor: "Eli Thompson" },
  ]) {
    await prisma.group.upsert({ where: { name: group.name }, update: {}, create: group });
  }

  for (const event of [
    {
      title: "Make your portfolio stand out",
      description: "A practical, hands-on portfolio workshop with feedback from a working product designer.",
      mentor: "Maya Chen",
      category: "DESIGN",
      format: "WORKSHOP",
      startsAt: new Date("2027-01-20T18:00:00Z"),
      durationMins: 60,
      priceCents: 0,
      seats: 24,
    },
    {
      title: "Your first product role",
      description: "Ask anything about getting hired, interviewing, and finding the right team.",
      mentor: "Jordan Lee",
      category: "CAREER",
      format: "GROUP MENTORING",
      startsAt: new Date("2027-01-22T17:00:00Z"),
      durationMins: 45,
      priceCents: 1500,
      seats: 12,
    },
    {
      title: "From classroom to startup",
      description: "A seminar on turning your skills into impact at a fast-moving company.",
      mentor: "Amara Okafor",
      category: "STARTUPS",
      format: "SEMINAR",
      startsAt: new Date("2027-01-25T18:30:00Z"),
      durationMins: 60,
      priceCents: 0,
      seats: 40,
    },
  ]) {
    await prisma.mentorEvent.upsert({
      where: { id: `demo-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` },
      update: {},
      create: { ...event, id: `demo-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` },
    });
  }

  console.log("Seed complete. Demo learner: alex@bridge.demo / BridgeDemo2026!");
  console.log("Demo mentor: maya@bridge.demo / BridgeDemo2026!");
  console.log("Demo administrator: admin@bridge.demo / BridgeAdminDemo2026! (local demo only)");
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
