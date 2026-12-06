
export const stats = [
  { title: "Total Projects", value: "24", change: "+12.5%", icon: "FolderKanban", color: "indigo" },
  { title: "Active Tasks", value: "48", change: "+8.2%", icon: "ListTodo", color: "blue" },
  { title: "Completed", value: "156", change: "+18.4%", icon: "CheckCircle2", color: "green" },
  { title: "Team Members", value: "12", change: "+4.6%", icon: "Users", color: "purple" },
];

export const projects = [
  {
    id: 1,
    name: "Website Redesign",
    description: "Redesign the company website.",
    progress: 75,
    color: "bg-indigo-500",
    members: ["JD", "AM", "SK"],
    due: "Dec 12, 2026",
  },
  {
    id: 2,
    name: "Mobile Application",
    description: "Develop the new mobile app.",
    progress: 45,
    color: "bg-blue-500",
    members: ["MK", "JD"],
    due: "Dec 18, 2026",
  },
  {
    id: 3,
    name: "Marketing Campaign",
    description: "Launch the winter campaign.",
    progress: 90,
    color: "bg-purple-500",
    members: ["AM", "SK", "MK"],
    due: "Dec 09, 2026",
  },
];

export const tasks = [
  {
    id: 1,
    title: "Design homepage layout",
    project: "Website Redesign",
    priority: "High",
    status: "In Progress",
    date: "Dec 06",
  },
  {
    id: 2,
    title: "Implement authentication",
    project: "Mobile Application",
    priority: "High",
    status: "Pending",
    date: "Dec 08",
  },
  {
    id: 3,
    title: "Review landing page",
    project: "Marketing Campaign",
    priority: "Medium",
    status: "Completed",
    date: "Dec 05",
  },
  {
    id: 4,
    title: "Prepare social media assets",
    project: "Marketing Campaign",
    priority: "Low",
    status: "Pending",
    date: "Dec 10",
  },
];

export const activities = [
  {
    id: 1,
    name: "John Doe",
    action: "completed a task",
    target: "Homepage design",
    time: "10 minutes ago",
    initials: "JD",
  },
  {
    id: 2,
    name: "Alex Morgan",
    action: "created a project",
    target: "Mobile Application",
    time: "1 hour ago",
    initials: "AM",
  },
  {
    id: 3,
    name: "Sarah Khan",
    action: "updated a task",
    target: "API Integration",
    time: "3 hours ago",
    initials: "SK",
  },
];
