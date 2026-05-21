const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { faker } = require("@faker-js/faker");

const User = require("../models/User");
const JobPost = require("../models/JobPost");
const Application = require("../models/Application");

dotenv.config();

// =========================================
// REALISTIC DATA
// =========================================

const firstNames = [
  "Adam",
  "Omar",
  "Youssef",
  "Ahmed",
  "Kareem",
  "Mariam",
  "Salma",
  "Nour",
  "Laila",
  "Yara",
  "Sarah",
  "Mostafa",
  "Ali",
  "Hana",
  "Ziad",
  "Mazen",
  "Karim",
  "Farah",
  "Jana",
  "Tarek",
];

const lastNames = [
  "Yasser",
  "Mohamed",
  "Hassan",
  "Khaled",
  "Ibrahim",
  "Mahmoud",
  "Samir",
  "Adel",
  "Nasser",
  "Fahmy",
  "Salem",
  "Sherif",
  "Amin",
  "Saad",
  "Ragab",
  "Mostafa",
  "Gamal",
  "Ehab",
  "Fouad",
  "Hamdy",
];

const companies = [
  "Google",
  "Microsoft",
  "Amazon",
  "Meta",
  "Apple",
  "Vodafone",
  "Orange",
  "IBM",
  "Dell",
  "Siemens",
  "Oracle",
  "Tesla",
];

const skillsList = [
  "React",
  "Node.js",
  "MongoDB",
  "Express",
  "Java",
  "Python",
  "Docker",
  "AWS",
  "Figma",
  "UI/UX",
  "Machine Learning",
  "Git",
];

const studentBios = [
  "Passionate software engineering student looking for internship opportunities.",
  "Frontend developer interested in building modern responsive web applications.",
  "Computer science student with strong problem-solving and teamwork skills.",
  "Aspiring full stack developer focused on React and backend technologies.",
  "Technology enthusiast interested in AI and data science.",
];

const jobTitles = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Software Engineer Intern",
  "UI/UX Designer",
  "Data Analyst",
  "Machine Learning Engineer",
  "Mobile App Developer",
  "DevOps Engineer",
];

const jobDescriptions = [
  "We are looking for a motivated developer to join our engineering team and help build scalable web applications.",
  "Join our fast-growing company and work on exciting real-world projects using modern technologies.",
  "The ideal candidate should be passionate about software development and eager to learn new technologies.",
  "You will collaborate with designers, developers, and product managers to deliver high-quality solutions.",
  "This role offers excellent growth opportunities in a professional and collaborative environment.",
];

const requirementsList = [
  "Strong communication skills",
  "Experience with React",
  "Knowledge of REST APIs",
  "Ability to work in teams",
  "Problem-solving mindset",
  "Basic Git knowledge",
  "Understanding of databases",
  "Willingness to learn",
];

// =========================================
// HELPER FUNCTIONS
// =========================================

const generateName = () => {
  const first = faker.helpers.arrayElement(firstNames);
  const last = faker.helpers.arrayElement(lastNames);
  return `${first} ${last}`;
};

// FIX: index appended to guarantee unique emails
const generateEmail = (name, index) => {
  return (
    name.toLowerCase().replace(/\s+/g, ".") +
    index +
    "@gmail.com"
  );
};

// =========================================
// MAIN SEEDER
// =========================================

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    // CLEAR DATABASE
    await Application.deleteMany();
    await JobPost.deleteMany();
    await User.deleteMany();

    console.log("Old Data Removed");

    // =========================================
    // CREATE USERS
    // =========================================

    const users = [];

    // STUDENTS
    for (let i = 0; i < 50; i++) {
      const name = generateName();

      users.push({
        name,
        email: generateEmail(name, i),
        password: "123456",
        role: "student",
        status: "approved",
        bio: faker.helpers.arrayElement(studentBios),
        skills: faker.helpers.arrayElements(skillsList, 4),
        profilePicture: faker.image.avatar(),
      });
    }

    // RECRUITERS
    for (let i = 0; i < 15; i++) {
      const name = generateName();

      users.push({
        name,
        email: generateEmail(name, `r${i}`),
        password: "123456",
        role: "recruiter",
        status: "approved",
        bio: "Experienced recruiter looking for talented developers.",
        skills: ["Hiring", "Recruitment"],
        profilePicture: faker.image.avatar(),
      });
    }

    // ADMIN
    users.push({
      name: "Admin User",
      email: "admin@nexus.com",
      password: "123456",
      role: "admin",
      status: "approved",
      bio: "System administrator for Nexus platform.",
      skills: ["Management"],
      profilePicture: faker.image.avatar(),
    });

    const createdUsers = await User.insertMany(users);

    console.log("Users Created");

    // =========================================
    // CREATE JOBS
    // =========================================

    const recruiters = createdUsers.filter(
      (u) => u.role === "recruiter"
    );

    const jobs = [];

    for (let i = 0; i < 60; i++) {
      const recruiter = faker.helpers.arrayElement(recruiters);

      jobs.push({
        title: faker.helpers.arrayElement(jobTitles),
        company: faker.helpers.arrayElement(companies),
        description: faker.helpers.arrayElement(jobDescriptions),
        requirements: faker.helpers.arrayElements(requirementsList, 4),
        location: faker.helpers.arrayElement([
          "Cairo",
          "Alexandria",
          "Giza",
          "Dubai",
          "Remote",
        ]),
        type: faker.helpers.arrayElement([
          "full-time",
          "part-time",
          "internship",
        ]),
        salary: faker.number.int({ min: 5000, max: 30000 }),
        category: faker.helpers.arrayElement([
          "Software",
          "AI",
          "Design",
          "Cybersecurity",
          "Data Science",
        ]),
        totalSlots: faker.number.int({ min: 1, max: 20 }),
        status: faker.helpers.arrayElement(["open", "closed"]),
        createdBy: recruiter._id,
      });
    }

    const createdJobs = await JobPost.insertMany(jobs);

    console.log("Jobs Created");

    // =========================================
    // CREATE APPLICATIONS
    // =========================================

    const students = createdUsers.filter(
      (u) => u.role === "student"
    );

    const applications = [];

    for (let i = 0; i < 40; i++) {
      const student = faker.helpers.arrayElement(students);
      const job = faker.helpers.arrayElement(createdJobs);

      applications.push({
        user: student._id,
        job: job._id,
        coverLetter:
          "I am very interested in this opportunity and believe my technical skills and passion for software development make me a strong fit for this role.",
        status: faker.helpers.arrayElement([
          "pending",
          "shortlisted",
          "rejected",
        ]),
        appliedAt: faker.date.recent(),
      });
    }

    // REMOVE DUPLICATES
    const uniqueApplications = [];
    const seen = new Set();

    for (const app of applications) {
      const key = `${app.user}-${app.job}`;

      if (!seen.has(key)) {
        seen.add(key);
        uniqueApplications.push(app);
      }
    }

    await Application.insertMany(uniqueApplications);

    console.log("Applications Created");

    // =========================================
    // ADD SAVED JOBS
    // =========================================

    for (const student of students) {
      const randomJobs = faker.helpers.arrayElements(createdJobs, 3);
      student.savedJobs = randomJobs.map((job) => job._id);
      await student.save();
    }

    console.log("Saved Jobs Added");

    console.log("DATABASE SEEDED SUCCESSFULLY");

    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedDatabase();