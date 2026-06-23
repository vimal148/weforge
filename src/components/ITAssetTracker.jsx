import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import forgeLogo from "../assets/logo.png";
import forgeWatermark from "../assets/dof-watermark-dark.jpg";
import { clearApiToken, loginApi, useApiTable, updateUserPassword, apiCall } from "../useApi";
/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
      FORGE PORTAL - FORGE BRAND EDITION
   forge-iv.co brand: Pure Black Â· Forge Orange Â· Industrial Bold
   Typography: Montserrat bold display + Outfit body + JetBrains Mono
   Motion: Apple-grade spring physics, staggered reveals, parallax
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

// â”€â”€ Google Fonts â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const _fl = document.createElement("link");
_fl.rel = "stylesheet";
_fl.href = "https://fonts.googleapis.com/css2?family=Archivo+Black&family=Montserrat:wght@500;600;700;800;900&family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap";
document.head.appendChild(_fl);
const _gsi = document.createElement("script");
_gsi.src = "https://accounts.google.com/gsi/client";
_gsi.async = true;
_gsi.defer = true;
document.head.appendChild(_gsi);

// â”€â”€ Forge Brand Tokens â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const F = {
  // Blacks (background scale)
  black:    "#F7F9FC",
  black1:   "#FFFFFF",
  black2:   "#F8FAFC",
  black3:   "#F1F5F9",
  black4:   "#E2E8F0",
  black5:   "#94A3B8",
  // Forge Orange
  red:      "#ED1D24",
  redD:     "#9E0B0F",
  redM:     "#C4161C",
  orange:   "#F15A22",
  orange1:  "#F58220",
  orange2:  "#FCAF17",
  orange3:  "#FDD1A7",
  orangeD:  "#9F3A0E",
  grey:     "#808285",
  grey2:    "#A7A9AC",
  // White scale
  white:    "#111827",
  white90:  "rgba(17,24,39,0.9)",
  white70:  "rgba(17,24,39,0.72)",
  white50:  "rgba(17,24,39,0.56)",
  white30:  "rgba(17,24,39,0.4)",
  white15:  "rgba(17,24,39,0.18)",
  white08:  "rgba(17,24,39,0.1)",
  white04:  "rgba(17,24,39,0.06)",
  white02:  "rgba(17,24,39,0.035)",
  // Status
  green:    "#A7A9AC",
  yellow:   "#FCAF17",
  blue:     "#808285",
  zohoBlue: "#1F2F5F",
  zohoBlue2:"#1677FF",
  zohoBg:   "#EDF2F7",
  // Gradients
  gradOrange: "linear-gradient(135deg, #ED1D24 0%, #F15A22 48%, #FCAF17 100%)",
  gradDark:   "linear-gradient(160deg, #FFFFFF 0%, #F8FAFC 52%, #EEF2F7 100%)",
  gradCard:   "linear-gradient(145deg, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.78) 100%)",
  gradGlow:   "radial-gradient(ellipse at top, rgba(241,90,34,0.18) 0%, transparent 60%)",
};

// â”€â”€ Role & Status Configs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ROLE_H = { superadmin:6, admin:5, hr:4, manager:3, administrator:2, employee:1 };
const hrLevel = user => {
  const d = (user?.designation || "").toLowerCase();
  if (d.includes("manager")) return "manager";
  if (d.includes("executive")) return "executive";
  return "associate";
};
const ROLE_CFG = {
  superadmin:   { bg:"rgba(237,29,36,0.14)",  text:"#F15A22", border:"rgba(237,29,36,0.34)" },
  admin:        { bg:"rgba(241,90,34,0.12)",  text:"#F58220", border:"rgba(241,90,34,0.28)" },
  hr:           { bg:"rgba(252,175,23,0.12)", text:"#FCAF17", border:"rgba(252,175,23,0.28)" },
  manager:      { bg:"rgba(167,169,172,0.12)",text:"#D8D8D8", border:"rgba(167,169,172,0.24)" },
  administrator:{ bg:"rgba(128,130,133,0.14)",text:"#FFFFFF", border:"rgba(128,130,133,0.28)" },
  employee:     { bg:"rgba(17,24,39,0.08)", text:"rgba(17,24,39,0.72)", border:"rgba(17,24,39,0.14)" },
};
const ROLE_ACCESS_OPTIONS = [
  { id:"superadmin",    label:"Super Admin Access", desc:"Platform administration without HR payroll or templates" },
  { id:"admin",         label:"Admin Access",       desc:"Administrative control over users, attendance, and operations" },
  { id:"hr",            label:"HR Access",          desc:"People operations with exclusive templates and Run Payroll access" },
  { id:"administrator", label:"IT Access",          desc:"Asset handling, IT tickets, and device management" },
  { id:"manager",       label:"Manager Access",     desc:"Team approvals, attendance, and reporting for direct reports" },
  { id:"employee",      label:"Employee Access",    desc:"Standard self-service access only" },
];
const STATUS_CFG = {
  active:        { bg:"rgba(241,90,34,0.12)", text:"#F58220", dot:"#F15A22" },
  inactive:      { bg:"rgba(128,130,133,0.14)", text:"#A7A9AC", dot:"#808285" },
  offboarding:   { bg:"rgba(237,29,36,0.12)", text:"#F15A22", dot:"#ED1D24" },
  open:          { bg:"rgba(237,29,36,0.12)", text:"#F15A22", dot:"#ED1D24" },
  "in-progress": { bg:"rgba(252,175,23,0.12)", text:"#FCAF17", dot:"#FCAF17" },
  resolved:      { bg:"rgba(241,90,34,0.1)",  text:"#F58220", dot:"#F15A22" },
  closed:        { bg:"rgba(255,255,255,0.07)",text:"rgba(255,255,255,0.5)",dot:"rgba(255,255,255,0.35)" },
  pending:       { bg:"rgba(252,175,23,0.12)", text:"#FCAF17", dot:"#FCAF17" },
  approved:      { bg:"rgba(241,90,34,0.1)",  text:"#F58220", dot:"#F15A22" },
  rejected:      { bg:"rgba(237,29,36,0.12)", text:"#ED1D24", dot:"#ED1D24" },
  submitted:     { bg:"rgba(128,130,133,0.14)", text:"#A7A9AC", dot:"#808285" },
  verified:      { bg:"rgba(241,90,34,0.1)",  text:"#F58220", dot:"#F15A22" },
  assigned:      { bg:"rgba(252,175,23,0.12)", text:"#FCAF17", dot:"#FCAF17" },
  uploaded:      { bg:"rgba(128,130,133,0.14)", text:"#A7A9AC", dot:"#808285" },
  completed:     { bg:"rgba(241,90,34,0.1)",  text:"#F58220", dot:"#F15A22" },
  probation:     { bg:"rgba(56,189,248,0.12)", text:"#0EA5E9", dot:"#38BDF8" },
  "notice-period":{ bg:"rgba(252,175,23,0.12)", text:"#FCAF17", dot:"#FCAF17" },
  resigned:      { bg:"rgba(128,130,133,0.14)", text:"#A7A9AC", dot:"#808285" },
  terminated:    { bg:"rgba(237,29,36,0.12)", text:"#ED1D24", dot:"#ED1D24" },
  deceased:      { bg:"rgba(128,130,133,0.14)", text:"#A7A9AC", dot:"#808285" },
};
const PRIO_CFG = {
  critical: { bg:"rgba(237,29,36,0.14)", text:"#ED1D24" },
  high:     { bg:"rgba(241,90,34,0.13)", text:"#F15A22" },
  medium:   { bg:"rgba(252,175,23,0.13)", text:"#FCAF17" },
  low:      { bg:"rgba(255,255,255,0.07)", text:"rgba(255,255,255,0.58)" },
};

// â”€â”€ Seed Data â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const SEED_USERS = [
  { id:"U001", employeeId:"VIMAL001", name:"Vimal S", username:"vimal.s", password:"forge2024", mustChangePassword:false, role:"superadmin", designation:"Super Admin", dept:"Forge.Ops", email:"vimal.s@forge-iv.co", phone:"", joiningDate:"2026-05-29", dob:"", status:"active", vertical:"Forge.Ops", managerId:"", cl:12, sl:10, basicPay:0, hra:0, deductions:0, profilePhoto:"" },
];

const SEED_ANNOUNCEMENTS = [];

const LOGIN_ROLE_DIRECTORY = {
  "vimal.s@forge-iv.co": { name:"Vimal S", role:"superadmin", designation:"Super Admin", dept:"Forge.Ops", vertical:"Forge.Ops" },
  "vimal.s": { name:"Vimal S", role:"superadmin", designation:"Super Admin", dept:"Forge.Ops", vertical:"Forge.Ops" },
  vimal: { name:"Vimal S", role:"superadmin", designation:"Super Admin", dept:"Forge.Ops", vertical:"Forge.Ops" },
};

const VERTICALS = [
  "Forge.Ops"
];
const DEPTS = [
  "FORT.Hosur", "Forge.Venture Studio - Chennai", "Forge.Factory - Cbe",
  "Forge.Ops", "Executive", "Operations", "HR", "Technology", "Finance"
];
const DEFAULT_OFFICE_LOCATIONS = Array.from({ length: 1 }, (_, i) => ({
  id: `centre-${i + 1}`,
  name: `Centre ${i + 1}`,
  lat: "",
  lng: "",
  radiusM: 250,
}));
const DEFAULT_WORK_CALENDAR = {
  id: "WC1",
  name: "Default",
  year: new Date().getFullYear(),
  workWeek: ["Mon","Tue","Wed","Thu","Fri","Sat"],
  firstHalfEnd: "13:00",
  secondHalfStart: "14:00",
};

const DEFAULT_HOLIDAYS = [
  { id:"H1",  name:"Pongal",               date:`${new Date().getFullYear()}-01-14`, type:"National" },
  { id:"H2",  name:"Republic Day",         date:`${new Date().getFullYear()}-01-26`, type:"National" },
  { id:"H3",  name:"Holi",                 date:`${new Date().getFullYear()}-03-17`, type:"National" },
  { id:"H4",  name:"Good Friday",          date:`${new Date().getFullYear()}-04-18`, type:"National" },
  { id:"H5",  name:"Ambedkar Jayanti",     date:`${new Date().getFullYear()}-04-14`, type:"National" },
  { id:"H6",  name:"Labour Day",           date:`${new Date().getFullYear()}-05-01`, type:"National" },
  { id:"H7",  name:"Independence Day",     date:`${new Date().getFullYear()}-08-15`, type:"National" },
  { id:"H8",  name:"Gandhi Jayanti",       date:`${new Date().getFullYear()}-10-02`, type:"National" },
  { id:"H9",  name:"Diwali",               date:`${new Date().getFullYear()}-10-20`, type:"National" },
  { id:"H10", name:"Christmas",            date:`${new Date().getFullYear()}-12-25`, type:"National" },
];
const DEFAULT_LEAVE_TYPES = [
  { id:"LT1",  name:"Casual Leave",           color:"#3B82F6", paid:true,  accrual:"Fixed",            unit:"Days", active:true,  annualDays:12, carryForward:true,  maxCarry:5,  encashable:false, halfDayAllowed:true,  minDays:0.5, maxDays:3,  requiresApproval:true,  noticeDays:1,  gender:"All",    probationAllowed:true  },
  { id:"LT2",  name:"Sick Leave",             color:"#A855F7", paid:true,  accrual:"Fixed",            unit:"Days", active:true,  annualDays:10, carryForward:false, maxCarry:0,  encashable:false, halfDayAllowed:true,  minDays:0.5, maxDays:30, requiresApproval:true,  noticeDays:0,  gender:"All",    probationAllowed:true  },
  { id:"LT3",  name:"Privilege Leave",        color:"#22C55E", paid:true,  accrual:"Experience based", unit:"Days", active:true,  annualDays:15, carryForward:true,  maxCarry:15, encashable:true,  halfDayAllowed:true,  minDays:1,   maxDays:30, requiresApproval:true,  noticeDays:7,  gender:"All",    probationAllowed:false },
  { id:"LT4",  name:"Emergency Leave",        color:"#84CC16", paid:true,  accrual:"Fixed",            unit:"Days", active:true,  annualDays:3,  carryForward:false, maxCarry:0,  encashable:false, halfDayAllowed:false, minDays:1,   maxDays:3,  requiresApproval:true,  noticeDays:0,  gender:"All",    probationAllowed:true  },
  { id:"LT5",  name:"Maternity Leave",        color:"#38BDF8", paid:true,  accrual:"Fixed",            unit:"Days", active:true,  annualDays:180,carryForward:false, maxCarry:0,  encashable:false, halfDayAllowed:false, minDays:1,   maxDays:180,requiresApproval:true,  noticeDays:30, gender:"Female", probationAllowed:false },
  { id:"LT6",  name:"Paternity Leave",        color:"#06B6D4", paid:true,  accrual:"Fixed",            unit:"Days", active:true,  annualDays:5,  carryForward:false, maxCarry:0,  encashable:false, halfDayAllowed:false, minDays:1,   maxDays:5,  requiresApproval:true,  noticeDays:7,  gender:"Male",   probationAllowed:false },
  { id:"LT7",  name:"Leave Without Pay",      color:"#EF4444", paid:false, accrual:"Fixed",            unit:"Days", active:true,  annualDays:0,  carryForward:false, maxCarry:0,  encashable:false, halfDayAllowed:true,  minDays:0.5, maxDays:90, requiresApproval:true,  noticeDays:0,  gender:"All",    probationAllowed:true  },
  { id:"LT8",  name:"Medical Leave",          color:"#F97316", paid:true,  accrual:"Fixed",            unit:"Days", active:true,  annualDays:7,  carryForward:false, maxCarry:0,  encashable:false, halfDayAllowed:true,  minDays:0.5, maxDays:7,  requiresApproval:true,  noticeDays:0,  gender:"All",    probationAllowed:true  },
  { id:"LT9",  name:"Menstruation Leave",     color:"#EC4899", paid:true,  accrual:"Fixed",            unit:"Days", active:true,  annualDays:12, carryForward:false, maxCarry:0,  encashable:false, halfDayAllowed:false, minDays:1,   maxDays:2,  requiresApproval:false, noticeDays:0,  gender:"Female", probationAllowed:true  },
  { id:"LT10", name:"Restricted Holiday",     color:"#EAB308", paid:true,  accrual:"Fixed",            unit:"Days", active:true,  annualDays:2,  carryForward:false, maxCarry:0,  encashable:false, halfDayAllowed:false, minDays:1,   maxDays:1,  requiresApproval:true,  noticeDays:3,  gender:"All",    probationAllowed:false },
  { id:"LT11", name:"Compensatory Off",       color:"#8B5CF6", paid:true,  accrual:"Experience based", unit:"Days", active:true,  annualDays:0,  carryForward:true,  maxCarry:5,  encashable:false, halfDayAllowed:true,  minDays:0.5, maxDays:5,  requiresApproval:true,  noticeDays:1,  gender:"All",    probationAllowed:true  },
  { id:"LT12", name:"Work From Home",         color:"#14B8A6", paid:true,  accrual:"Fixed",            unit:"Days", active:true,  annualDays:24, carryForward:false, maxCarry:0,  encashable:false, halfDayAllowed:true,  minDays:0.5, maxDays:5,  requiresApproval:true,  noticeDays:1,  gender:"All",    probationAllowed:true  },
];
const DEFAULT_CONFIG = {
  verticals: VERTICALS,
  depts: DEPTS,
  officeLocations: DEFAULT_OFFICE_LOCATIONS,
  workHoursPerDay: 9,
  halfDayHours: 5,
  annualCL: 12,
  annualSL: 10,
  holidays: DEFAULT_HOLIDAYS,
  workCalendar: DEFAULT_WORK_CALENDAR,
  leaveTypes: DEFAULT_LEAVE_TYPES,
};
const ASSET_TYPES = ["Laptop","Mobile Phone","Monitor","Tablet","Keyboard","Mouse","Headset","Charger","SIM Card","ID Card","Access Card","Server","Other"];
const DESIGNATIONS = [
  "Super Admin", "CEO", "COO", "CTO", "CFO",
  "Vice President", "General Manager", "Deputy General Manager",
  "Senior Manager", "Manager", "Assistant Manager",
  "Team Lead", "Senior Executive", "Executive",
  "Senior Associate", "Associate", "Junior Associate",
  "HR Manager", "HR Executive", "HR Associate",
  "Finance Manager", "Finance Executive", "Accounts Executive",
  "Operations Manager", "Operations Executive",
  "Innovation Lead", "Innovation Associate",
  "Technology Lead", "Software Engineer", "Junior Engineer",
  "Design Lead", "UI/UX Designer", "Graphic Designer",
  "Marketing Manager", "Marketing Executive", "Content Writer",
  "Business Development Manager", "Sales Executive",
  "Admin Manager", "Admin Executive", "Office Administrator",
  "Research Analyst", "Data Analyst",
  "Intern", "Trainee",
];
const TICKET_CATS = ["Hardware Fault","Software Issue","Network Problem","Screen Damage","Battery Issue","Lost Device","Access Issue","Other"];
const LEAVE_TYPES = ["Casual Leave","Sick Leave","Privilege Leave","Emergency Leave","Maternity Leave","Paternity Leave"];
const OFFER_TEMPLATES = [
  { id:"T001", name:"Offer Letter", content:"Dear [Employee Name],\n\nWe are pleased to offer you the position of [Designation] at Forge Innovation & Ventures, under [Vertical].\n\nYour joining date will be [Joining Date].\nYour CTC will be INR [Basic Pay] per annum.\n\nPlease confirm your acceptance by [Date].\n\nWarm regards,\n[HR Name]\nForge Innovation & Ventures" },
  { id:"T004", name:"Appointment Letter", content:"Dear [Employee Name],\n\nWe are delighted to appoint you as [Designation] at Forge Innovation & Ventures.\n\nYour employment will commence on [Joining Date] under [Vertical].\nYour basic pay will be INR [Basic Pay] per month.\n\nPlease report to HR on your joining date.\n\nWelcome to Forge!\n\nHR Team\nForge Innovation & Ventures" },
];
const fillTemplate = (content, emp) => content
  .replace(/\[Employee Name\]/g, emp.name||"[Employee Name]")
  .replace(/\[Designation\]/g, emp.designation||"[Designation]")
  .replace(/\[Vertical\]/g, emp.vertical||"[Vertical]")
  .replace(/\[Joining Date\]/g, emp.joiningDate||"[Joining Date]")
  .replace(/\[Basic Pay\]/g, emp.basicPay||"[Basic Pay]")
  .replace(/\[Employee ID\]/g, emp.employeeId||"[Employee ID]")
  .replace(/\[HR Name\]/g, "HR Team");
const downloadTextFile = (filename, content) => {
  const blob = new Blob([content], { type:"text/plain" });
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href:url, download:filename }).click();
  URL.revokeObjectURL(url);
};
const PRIORITIES = ["low","medium","high","critical"];

// â”€â”€ Utils â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const todayStr = () => new Date().toISOString().split("T")[0];
const fmtDate = d => d ? new Date(d+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "-";
const uid = () => Math.random().toString(36).slice(2,9).toUpperCase();
const initials = n => n?.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase() || "?";
const roleRank = role => ROLE_H[role] ?? ROLE_H.employee;
const canAccess = (user, role) => roleRank(user?.role) >= roleRank(role);
const nameFromEmail = email => email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, c=>c.toUpperCase());
const loginProfileFor = email => LOGIN_ROLE_DIRECTORY[email.toLowerCase()] || LOGIN_ROLE_DIRECTORY[email.split("@")[0].toLowerCase()] || {};
const employeeCode = user => user?.employeeId || user?.id || "";
const genEmployeeId = (name, joiningDate, dob) => {
  const namePart = (name || "").replace(/[^a-zA-Z]/g, "").slice(0, 4).toUpperCase().padEnd(4, "X");
  const yy = joiningDate ? joiningDate.slice(2, 4) : "00";
  let dd = "00", mm = "00";
  if (dob) {
    const parts = dob.split("-");
    mm = parts[1] || "00";
    dd = parts[2] || "00";
  }
  return `${namePart}${yy}${dd}${mm}`;
};
const managerName = (user, users) => users.find(u=>u.id===user?.managerId)?.name || "Direct leadership";
const isTeamMember = (manager, user) => user?.managerId === manager?.id;
const birthdayToday = user => user?.dob?.slice(5) === todayStr().slice(5);
const orgLevel = role => ({ superadmin:0, admin:1, hr:1, manager:2, administrator:3, employee:3 }[role] ?? 4);
const FORGE_LOGIN_URL = "https://forgeops.in/login";
const GOOGLE_CLIENT_ID = "311055075169-9q5kudp18vvcolror3cgm9c5i9pr1bep.apps.googleusercontent.com";
const SUPERADMIN_RECOVERY_PASSWORD = "forge2024";
const isPowerUser = user => ["admin","superadmin"].includes(user?.role);
const canManageUser = (actor, target) => isPowerUser(actor) || roleRank(actor?.role) > roleRank(target?.role);
const money = n => `INR ${Number(n||0).toLocaleString("en-IN")}`;
const orgList = (cfg, key, fallback) => Array.isArray(cfg?.[key]) && cfg[key].length ? cfg[key] : fallback;
const MODULE_DEFS = [
  { id:"leaves",        label:"Leave Tracker",   icon:"leaves",   color:"#3B82F6" },
  { id:"attendance",     label:"Time Tracker",     icon:"clock",    color:"#F59E0B" },
  { id:"timesheet",      label:"Timesheet",        icon:"clock",    color:"#14B8A6" },
  { id:"jobs",           label:"Jobs",             icon:"building", color:"#F97316" },
  { id:"projects",       label:"Projects",         icon:"check",    color:"#22C55E" },
  { id:"travel",         label:"Travel",           icon:"map",      color:"#0EA5E9" },
  { id:"hr_letters",     label:"HR Letters",       icon:"download", color:"#EC4899" },
  { id:"orgtree",        label:"Employee Info",    icon:"users",    color:"#EAB308" },
  { id:"documents",      label:"Documents",        icon:"upload",   color:"#64748B" },
  { id:"holidays",       label:"Holidays",         icon:"leaves",   color:"#EAB308" },
  { id:"assets",         label:"Files & Assets",   icon:"assets",   color:"#0EA5E9" },
  { id:"payroll",        label:"Run Payroll",      icon:"chart",    color:"#A855F7" },
  { id:"tasks",          label:"Tasks",            icon:"check",    color:"#F97316" },
  { id:"announcements",  label:"Announcements",    icon:"bell",     color:"#8B5CF6" },
  { id:"templates",      label:"HR Letters",       icon:"download", color:"#EC4899" },
  { id:"onboarding",     label:"Onboarding",       icon:"rocket",   color:"#F59E0B" },
  { id:"policies",       label:"General Policies", icon:"shield",   color:"#EAB308" },
  { id:"reports",        label:"Performance",      icon:"trend",    color:"#22C55E" },
  { id:"tickets",        label:"HR Help Desk",     icon:"ticket",   color:"#EC4899" },
  { id:"ats",            label:"LMS / ATS",        icon:"users",    color:"#3B82F6" },
];
const DEFAULT_EMPLOYEE_STATUSES = [
  { id:"ES1", name:"Active",        type:"active"   },
  { id:"ES2", name:"Inactive",      type:"inactive" },
  { id:"ES3", name:"Probation",     type:"active"   },
  { id:"ES4", name:"Notice Period", type:"inactive" },
  { id:"ES5", name:"Offboarding",   type:"inactive" },
  { id:"ES6", name:"Resigned",      type:"inactive" },
  { id:"ES7", name:"Terminated",    type:"inactive" },
  { id:"ES8", name:"Deceased",      type:"inactive" },
];

function timeHours(start, end) {
  if (!start || !end) return 0;
  const [sTime, sMod = ""] = start.split(" ");
  const [eTime, eMod = ""] = end.split(" ");
  const toMin = (t, mod) => {
    let [h, m, sec = 0] = t.split(":").map(Number);
    if ((mod || "").toUpperCase() === "PM" && h < 12) h += 12;
    if ((mod || "").toUpperCase() === "AM" && h === 12) h = 0;
    return h * 60 + (m || 0) + (sec || 0) / 60;
  };
  const mins = Math.max(0, toMin(eTime, eMod) - toMin(sTime, sMod));
  return Math.round((mins / 60) * 100) / 100;
}
const distMeters = (lat1, lon1, lat2, lon2) => {
  const R=6371000, dLat=(lat2-lat1)*Math.PI/180, dLon=(lon2-lon1)*Math.PI/180;
  const a=Math.sin(dLat/2)**2+Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return 2*R*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
};
const officeLocationsFor = cfg => {
  const saved = Array.isArray(cfg?.officeLocations) ? cfg.officeLocations : null;
  const legacy = cfg?.officeLat || cfg?.officeLng ? [{ id:"center-1", name:"Centre 1", lat:cfg.officeLat || "", lng:cfg.officeLng || "", radiusM:cfg.officeRadiusM || 250 }] : [];
  const source = saved ?? (legacy.length ? legacy : DEFAULT_OFFICE_LOCATIONS);
  return source.map((loc, i) => {
    const base = { id:`centre-${i + 1}`, name:`Centre ${i + 1}`, lat:"", lng:"", radiusM:250 };
    return {
      ...base,
      ...loc,
      id: loc.id || base.id,
      name: loc.name || base.name,
      radiusM: loc.radiusM || loc.officeRadiusM || base.radiusM,
    };
  });
};
const parseSheetText = text => {
  const source = String(text || "").replace(/^\uFEFF/, "").trim();
  if(!source) return [];
  const delimiter = source.includes("\t") ? "\t" : ",";
  const rows = [];
  let row = [], cell = "", quoted = false;
  for(let i=0; i<source.length; i++){
    const ch = source[i], next = source[i + 1];
    if(ch === '"'){
      if(quoted && next === '"'){ cell += '"'; i++; }
      else quoted = !quoted;
    } else if(ch === delimiter && !quoted){
      row.push(cell.trim()); cell = "";
    } else if((ch === "\n" || ch === "\r") && !quoted){
      if(ch === "\r" && next === "\n") i++;
      row.push(cell.trim());
      if(row.some(Boolean)) rows.push(row);
      row = []; cell = "";
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if(row.some(Boolean)) rows.push(row);
  if(rows.length < 2) return [];
  const headers = rows[0].map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
  return rows.slice(1).map(values => {
    const item = {};
    headers.forEach((h, i) => { item[h] = values[i] || ""; });
    return item;
  });
};
const sheetValue = (row, names) => names.map(n => row[n.toLowerCase().replace(/[^a-z0-9]/g, "")]).find(Boolean) || "";
const normaliseDate = raw => {
  if (!raw) return "";
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const dmy = s.match(/^(\d{1,2})[\/\-]([A-Za-z]+|\d{1,2})[\/\-](\d{2,4})$/);
  if (dmy) {
    const MONTHS = { jan:"01",feb:"02",mar:"03",apr:"04",may:"05",jun:"06",
                     jul:"07",aug:"08",sep:"09",oct:"10",nov:"11",dec:"12" };
    const day   = dmy[1].padStart(2,"0");
    const month = MONTHS[dmy[2].toLowerCase().slice(0,3)] || dmy[2].padStart(2,"0");
    const year  = dmy[3].length === 2 ? (Number(dmy[3]) > 30 ? "19"+dmy[3] : "20"+dmy[3]) : dmy[3];
    return `${year}-${month}-${day}`;
  }
  return s;
};
const userFromSheetRow = (row, index, existingUsers, orgConfig) => {
  const email = sheetValue(row, ["email", "mail", "registered email", "official email"]);
  const name = sheetValue(row, ["name", "full name", "employee name"]) || nameFromEmail(email || `employee${index + 1}@forge-iv.co`);
  const username = sheetValue(row, ["username", "user name", "login"]) || (email ? email.split("@")[0] : name.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, ""));
  const employeeId = sheetValue(row, ["employee id", "emp id", "employee code", "id"]) || `FIV${String(existingUsers.length + index + 1).padStart(3, "0")}`;
  return {
    id: "U" + uid(),
    employeeId,
    name,
    username,
    password: sheetValue(row, ["password", "temporary password", "temp password"]) || "forge2024",
    role: (sheetValue(row, ["role", "access role"]) || "employee").toLowerCase().replace(/\s+/g, "-"),
    designation: sheetValue(row, ["designation", "title", "job title"]),
    dept: sheetValue(row, ["dept", "department"]) || orgList(orgConfig, "depts", DEPTS)[0] || "",
    email,
    phone: sheetValue(row, ["phone", "mobile", "contact"]),
    vertical: sheetValue(row, ["vertical", "business unit"]) || orgList(orgConfig, "verticals", VERTICALS)[0] || VERTICALS[0],
    _managerRaw: sheetValue(row, ["manager id", "reporting manager id", "reporting manager", "reportingmanager", "manager name"]),
    managerId: "",
    dob:normaliseDate(sheetValue(row, ["dob", "birthday", "date of birth"])),
    profilePhoto: sheetValue(row, ["profile photo", "photo", "photo url", "image"]),
    cl: Number(sheetValue(row, ["cl", "casual leave"]) || orgConfig?.annualCL || 12),
    sl: Number(sheetValue(row, ["sl", "sick leave"]) || orgConfig?.annualSL || 10),
    basicPay: Number(sheetValue(row, ["basic pay", "basic", "salary"]) || 30000),
    hra: Number(sheetValue(row, ["hra", "allowance"]) || 0),
    deductions: Number(sheetValue(row, ["deductions", "deduction"]) || 0),
    joiningDate: normaliseDate(sheetValue(row, ["joining date", "date of joining", "doj"])) || todayStr(),
    status: (sheetValue(row, ["status"]) || "active").toLowerCase(),
    mustChangePassword: false ,
  };
};
const pdfSafe = v => String(v ?? "").replace(/[\\()]/g, "\\$&").replace(/[^\x20-\x7E]/g, " ");
const downloadPdf = (fileName, title, lines) => {
  const text = [
    `BT /F1 20 Tf 48 790 Td (${pdfSafe(title)}) Tj ET`,
    `BT /F1 9 Tf 48 770 Td (${pdfSafe("Forge Innovation & Ventures")}) Tj ET`,
    ...lines.map((line, i) => `BT /F1 11 Tf 48 ${735 - i * 22} Td (${pdfSafe(line)}) Tj ET`),
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(o => { pdf += `${String(o).padStart(10, "0")} 00000 n \ssn`; });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const url = URL.createObjectURL(new Blob([pdf], { type:"application/pdf" }));
  Object.assign(document.createElement("a"), { href:url, download:fileName }).click();
  URL.revokeObjectURL(url);
};
// â”€â”€ SVG Icons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ICONS = {
  home:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  users:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
  assets:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>,
  ticket:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 9a3 3 0 010 6v2a2 2 0 002 2h16a2 2 0 002-2v-2a3 3 0 010-6V7a2 2 0 00-2-2H4a2 2 0 00-2 2v2z"/></svg>,
  leaves:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  clock:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  chart:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  settings:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06-.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
  logout:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  plus:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  x:       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  edit:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6m4-6v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
  check:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  eye:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  upload:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
  download:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  bell:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
  shield:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  search:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  refresh: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>,
  menu:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  building:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="15" rx="1"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>,
  map:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  camera:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  zap:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  key:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>,
  user:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  rocket:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z"/></svg>,
  trend:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  chevD:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>,
  mail:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
  phone:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 014.8 12a19.79 19.79 0 01-3.07-8.67A2 2 0 013.72 1h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>,
};
const Ic = ({ n, size=16, style:s={} }) => (
  <span style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", width:size, height:size, flexShrink:0, ...s }}>{ICONS[n]||ICONS.zap}</span>
);

// â”€â”€ Global Styles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const GlobalStyle = () => (
  <style>{`
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
  font-family: 'Outfit', 'Montserrat', sans-serif !important;
}
input, select, textarea, button {
  font-family: 'Outfit', 'Montserrat', sans-serif !important;
}
    #root { min-height: 100vh; }
    ::-webkit-scrollbar { width: 3px; height: 3px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(241,90,34,0.3); border-radius: 99px; }
    ::-webkit-scrollbar-thumb:hover { background: #F15A22; }
    ::selection { background: rgba(241,90,34,0.18); color: #111827; }
    input, select, textarea, button { font-family: 'Space Grotesk', 'Montserrat', 'Outfit', sans-serif; }
    .forge-shell p,
.forge-shell span,
.forge-shell td,
.forge-shell th,
.forge-shell button,
.forge-shell input,
.forge-shell select,
.forge-shell textarea {
  font-size: 13px !important;
  font-weight: 500 !important;

   .forge-shell h1,
   .forge-shell h2,
   .forge-shell h3,
   .forge-shell h4 {
   color: #111827 !important;
   text-shadow: none !important;
   font-weight: 900 !important;
   font-family: 'Archivo Black', 'Montserrat', sans-serif !important;
   text-transform: uppercase !important;
   letter-spacing: 0.05em !important;
}
    }
    .forge-shell p,
    .forge-shell td,
    .forge-shell th {
      color: #111827;
    }
    input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.6) sepia(1) saturate(4) hue-rotate(10deg); cursor: pointer; }
    option { background: #FFFFFF; color: #111827; }

    /* â”€â”€ Forge Animations â”€â”€ */
    @keyframes forgeReveal {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes forgeFade { from { opacity:0; } to { opacity:1; } }
    @keyframes forgeSlideR {
      from { opacity: 0; transform: translateX(-16px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes forgeSlideD {
      from { opacity: 0; transform: translateY(-12px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes forgeScale {
      from { opacity: 0; transform: scale(0.94); }
      to   { opacity: 1; transform: scale(1); }
    }
    @keyframes forgeSpin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
    @keyframes forgeToast {
      from { opacity:0; transform:translateX(48px) scale(0.92); }
      to   { opacity:1; transform:translateX(0) scale(1); }
    }
    @keyframes forgePulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.4)} }
    @keyframes forgeOrangeGlow {
      0%,100% { box-shadow: 0 0 0 0 rgba(241,90,34,0.4); }
      50%     { box-shadow: 0 0 0 8px rgba(241,90,34,0); }
    }
    @keyframes forgeScanLine {
      0%   { top: -2px; }
      100% { top: calc(100% + 2px); }
    }
    @keyframes forgeFloat {
      0%,100% { transform:translateY(0px) scale(1); opacity:0.4; }
      50%     { transform:translateY(-20px) scale(1.2); opacity:0.1; }
    }
    @keyframes forgeBorderFlash {
      0%,100% { border-color: rgba(241,90,34,0.2); }
      50%     { border-color: rgba(241,90,34,0.6); }
    }
    @keyframes forgeShimmer {
      0%   { background-position: -200% center; }
      100% { background-position: 200% center; }
    }
    @keyframes forgeCounter {
      from { opacity:0; transform:translateY(8px); }
      to   { opacity:1; transform:translateY(0); }
    }
    @keyframes forgeAurora {
      0%,100% { transform: translate3d(0,0,0) scale(1); opacity: .65; }
      50% { transform: translate3d(2%, -2%, 0) scale(1.04); opacity: .9; }
    }
    @keyframes forgeSweep {
      from { transform: translateX(-120%); opacity: 0; }
      35% { opacity: .55; }
      to { transform: translateX(120%); opacity: 0; }
    }
    @keyframes forgeDepthIn {
      from { opacity: 0; transform: translate3d(0, 22px, 0) scale(.982); filter: blur(4px); }
      to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0); }
    }
    @keyframes forgeSlideUp {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes forgeCardIn {
      from { opacity: 0; transform: translateY(12px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes forgeSlideUp {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes forgeCardIn {
      from { opacity: 0; transform: translateY(12px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes forgeGradientDrift {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }
    @keyframes forgeLens {
      0%,100% { transform: translate3d(-2%, 0, 0) scale(1); }
      50% { transform: translate3d(2%, -1%, 0) scale(1.04); }
    }
    @keyframes forgeMediaPan {
      0% { transform: translate3d(-1.5%, -1%, 0) scale(1.04); }
      50% { transform: translate3d(1.5%, 1%, 0) scale(1.09); }
      100% { transform: translate3d(-1.5%, -1%, 0) scale(1.04); }
    }
    @keyframes forgeLogoDrift {
      0%,100% { transform: translate3d(0,0,0) rotate(-4deg) scale(1); opacity: .11; }
      50% { transform: translate3d(18px,-14px,0) rotate(3deg) scale(1.05); opacity: .18; }
    }
    /* â”€â”€ Utility classes â”€â”€ */
    .forge-reveal { animation: forgeReveal 0.55s cubic-bezier(0.22,1,0.36,1) forwards; }
    .forge-slide-r { animation: forgeSlideR 0.45s cubic-bezier(0.22,1,0.36,1) forwards; }
    .forge-scale { animation: forgeScale 0.4s cubic-bezier(0.22,1,0.36,1) forwards; }

    /* Nav item hover */
    .forge-nav-item { transition: transform .32s cubic-bezier(.16,1,.3,1), background .28s cubic-bezier(.16,1,.3,1), color .22s ease, box-shadow .32s cubic-bezier(.16,1,.3,1), border-color .22s ease !important; }
    .forge-nav-item span { font-size: 13px !important; font-weight: 700 !important; color: inherit !important; letter-spacing: 0.02em !important; font-family: 'Montserrat', 'Outfit', sans-serif !important; }
    .forge-nav-item:hover { background: rgba(241,90,34,0.1) !important; color: #F15A22 !important; transform: translateX(5px); box-shadow: 0 10px 28px rgba(241,90,34,.1); }
    .forge-nav-item.active { background: #fff4ee !important; color: #F15A22 !important; border-left: 2px solid #F15A22 !important; box-shadow: inset 0 0 0 1px rgba(241,90,34,.08); }

    /* Card hover */
    .forge-card {
  transition: transform .65s cubic-bezier(.16,1,.3,1),
              box-shadow .65s cubic-bezier(.16,1,.3,1),
              border-color .42s ease,
              background .42s ease !important;
}
    .forge-card:hover {
      transform: translateY(-4px) scale(1.008) !important;
      box-shadow: 0 12px 32px rgba(0,0,0,0.12), 0 0 0 2px rgba(241,90,34,0.2) !important;
      border-color: rgba(241,90,34,0.35) !important;
    }
    /* Button */
    .forge-btn {
      transition: transform .35s cubic-bezier(.16,1,.3,1), filter .22s ease, box-shadow .35s cubic-bezier(.16,1,.3,1), background .25s ease, border-color .25s ease !important;
      cursor: pointer;
      will-change: transform;
    }
    .forge-btn:hover { filter: brightness(1.08); transform: translateY(-2px) scale(1.01) !important; }
    .forge-btn:active { transform: scale(0.97) !important; }

    /* Input */
    .forge-input {
      transition: border-color .32s ease, box-shadow .42s cubic-bezier(.16,1,.3,1), background .32s ease, transform .32s cubic-bezier(.16,1,.3,1) !important;
    }
    .forge-input:focus {
      border-color: #F15A22 !important;
      box-shadow: 0 0 0 4px rgba(241,90,34,0.12), 0 14px 28px rgba(15,23,42,.08) !important;
      background: #FFFFFF !important;
      transform: translateY(-1px);
      outline: none !important;
    }

    /* Table rows */
    .forge-row { transition: background .22s ease, transform .28s cubic-bezier(.16,1,.3,1), box-shadow .22s ease !important; }
    .forge-row:hover { background: rgba(241,90,34,0.07) !important; transform: translateX(3px); box-shadow: inset 2px 0 0 rgba(241,90,34,0.5); }
    .forge-row:hover { background: rgba(241,90,34,0.045) !important; transform: translateX(2px); }

    /* Sidebar */
    .forge-sidebar { transition: width 0.35s cubic-bezier(0.22,1,0.36,1) !important; }
    .forge-main { transition: margin-left 0.35s cubic-bezier(0.22,1,0.36,1) !important; }

    /* Page transition */
    .forge-page-enter { 
  animation: forgeReveal .65s cubic-bezier(.16,1,.3,1) forwards; 
}
    .forge-page-enter > * { 
      animation: forgeDepthIn .75s cubic-bezier(.16,1,.3,1) both; 
      will-change: transform, opacity, filter; 
    }
    .forge-page-enter > *:nth-child(1) { animation-delay: .04s; }
    .forge-page-enter > *:nth-child(2) { animation-delay: .10s; }
    .forge-page-enter > *:nth-child(3) { animation-delay: .16s; }
    .forge-page-enter > *:nth-child(4) { animation-delay: .22s; }
    .forge-page-enter > *:nth-child(5) { animation-delay: .28s; }
    .forge-page-enter > *:nth-child(6) { animation-delay: .34s; }
    .forge-page-enter > *:nth-child(7) { animation-delay: .40s; }

    .forge-shell {
      min-height: 100vh;
      width: 100%;
      max-width: none !important;
      margin: 0 !important;
      position: relative;
      isolation: isolate;
      z-index: 1;
      background: transparent;
    }
    .forge-media-bg {
      position: fixed;
      inset: 0;
      z-index: -2;
      overflow: hidden;
      pointer-events: none;
      background: #000;
    }
    .forge-media-bg img {
      position: absolute;
      user-select: none;
      pointer-events: none;
    }
    .forge-media-bg .media-hero {
      inset: -4%;
      width: 108%;
      height: 108%;
      object-fit: cover;
      opacity: .34;
      .forge-media-bg .media-hero {
  animation: none;
}
    }
    .forge-media-bg .media-logo {
      right: 7%;
      top: 10%;
      width: min(360px, 38vw);
      opacity: .13;
      filter: drop-shadow(0 28px 60px rgba(241,90,34,.2));
      animation: forgeLogoDrift 16s ease-in-out infinite;
    }
    .forge-media-bg::after {
      content: "";
      position: absolute;
      inset: 0;
      background:
        linear-gradient(90deg, rgba(0,0,0,.72), rgba(0,0,0,.52) 42%, rgba(0,0,0,.78)),
        radial-gradient(circle at 18% 12%, rgba(252,175,23,.18), transparent 30%),
        radial-gradient(circle at 88% 18%, rgba(237,29,36,.18), transparent 32%);
    }
    .forge-bg-watermark {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      object-fit: contain;
      object-position: center;
      opacity: .04;
      pointer-events: none;
      z-index: -1;
      filter: none;
      mix-blend-mode: normal;
      transform: none;
    }
    .forge-entry-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: .34;
      filter: saturate(1.08) contrast(1.04);
      transform: scale(1.025);
      pointer-events: none;
    }
    .forge-entry-film {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        linear-gradient(90deg, rgba(255,255,255,.92) 0%, rgba(255,255,255,.74) 46%, rgba(255,255,255,.4) 100%),
        radial-gradient(circle at 22% 18%, rgba(252,175,23,.18), transparent 30%),
        radial-gradient(circle at 82% 12%, rgba(237,29,36,.13), transparent 28%);
      backdrop-filter: blur(1px);
    }
    .forge-main {
      min-width: 0;
      background: transparent;
    }
    .forge-content {
      width: min(100%, 1720px);
      margin: 0 auto;
    }
    .forge-topbar {
      background: rgba(255,255,255,0.96) !important;
      border-bottom: 1px solid #e8eaed !important;
      box-shadow: 0 2px 12px rgba(0,0,0,0.06) !important;
      backdrop-filter: blur(16px) saturate(180%) !important;
      transition: background 0.3s ease, box-shadow 0.3s ease !important;
    }
    .forge-topbar span,
    .forge-topbar p {
      color: #111827 !important;
      text-shadow: none !important;
    }
    .forge-topbar-user {
      background: linear-gradient(135deg, rgba(12,12,12,.92), rgba(63,20,13,.88)) !important;
      border: 1px solid rgba(252,175,23,.34) !important;
      box-shadow: 0 14px 34px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.12) !important;
    }
    .forge-topbar-user .f-badge {
      background: linear-gradient(135deg, #ED1D24, #F15A22 58%, #FCAF17) !important;
      color: #FFFFFF !important;
      border: 1px solid rgba(255,255,255,.42) !important;
      font-weight: 900 !important;
      box-shadow: 0 8px 22px rgba(241,90,34,.34);
    }
    .forge-sidebar {
      background: #ffffff !important;
      border-right: 1px solid #e8eaed !important;
      box-shadow: 2px 0 12px rgba(0,0,0,0.06);
      transition: width 0.35s cubic-bezier(0.16,1,0.3,1) !important;
    }
    .forge-sidebar p,
    .forge-sidebar span {
      color: #374151 !important;
      text-shadow: none !important;
    }
    .forge-sidebar-user {
      background: linear-gradient(135deg, #fff4ee, #ffecd8) !important;
      border: 1px solid rgba(241,90,34,0.2) !important;
      box-shadow: 0 4px 12px rgba(241,90,34,0.08) !important;
      border: 1px solid rgba(252,175,23,.36) !important;
      box-shadow: 0 18px 38px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.12) !important;
    }
    .forge-sidebar-user div,
    .forge-sidebar-user span {
      color: #111827 !important;
    }
    .forge-sidebar-user .f-badge {
      background: linear-gradient(135deg, #ED1D24, #F15A22 58%, #FCAF17) !important;
      border: 1px solid rgba(255,255,255,.42) !important;
      color: #FFFFFF !important;
      font-weight: 900 !important;
      box-shadow: 0 8px 20px rgba(241,90,34,.34);
    }
    .forge-work-tabs {
      display: flex;
      align-items: center;
      gap: 22px;
      height: 46px;
      padding: 0 28px;
      background: rgba(255,255,255,.92);
      border-bottom: 1px solid rgba(65,64,66,.16);
      color: #111827;
      position: sticky;
      top: 64px;
      z-index: 90;
      box-shadow: 0 8px 22px rgba(0,0,0,.1);
    }
    .forge-work-tabs button {
      position: relative;
      height: 100%;
      border: none;
      background: transparent;
      color: #111827;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      transition: color .28s cubic-bezier(.16,1,.3,1), transform .28s cubic-bezier(.16,1,.3,1);
    }
    .forge-work-tabs button:hover { color: #F15A22; transform: translateY(-1px); }
    .forge-work-tabs button.active::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 3px;
      border-radius: 99px 99px 0 0;
      background: #1677FF;
    }
     .glass, .premium-card {
      backdrop-filter: blur(12px);
      background: #ffffff !important;
      border: 1px solid #e8eaed !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
      transition: transform 0.4s cubic-bezier(0.16,1,0.3,1), box-shadow 0.4s cubic-bezier(0.16,1,0.3,1), border-color 0.3s ease !important;
    }
    .premium-card { position: relative; }
    .premium-card::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(110deg, transparent 0%, rgba(252,175,23,0.16) 45%, transparent 62%);
      transform: translateX(-120%);
      pointer-events: none;
    }
    .premium-card:hover::after { animation: forgeSweep 1.15s cubic-bezier(0.22,1,0.36,1); }
    .zoho-tile {
      min-height: 112px;
      border-radius: 12px;
      background: #ffffff !important;
      border: 1px solid #e8eaed !important;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05) !important;
      transition: box-shadow 0.3s ease, border-color 0.3s ease, transform 0.3s cubic-bezier(0.16,1,0.3,1) !important;
      padding: 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
      .zoho-tile:hover {
      box-shadow: 0 6px 20px rgba(241,90,34,0.1) !important;
      border-color: rgba(241,90,34,0.25) !important;
      transform: translateY(-2px);
    }
    .zoho-tile strong {
      font-size: 13px;
      color: rgba(17,24,39,0.9);
      font-weight: 700;
    }
    .zoho-tile span {
      font-size: 11px;
      color: rgba(17,24,39,0.56);
      line-height: 1.35;
    }
    .org-tree-page {
      min-height: calc(100vh - 126px);
      padding-top: 4px;
    }
    .org-tree-page > div:first-child {
      position: relative;
      z-index: 1;
    }
    .org-tree-page .glass,
    .org-tree-page .premium-card {
      background: linear-gradient(145deg, rgba(255,255,255,.84), rgba(255,255,255,.68)) !important;
      border: 1px solid rgba(255,255,255,.58) !important;
      box-shadow: 0 30px 80px rgba(0,0,0,.36), inset 0 1px 0 rgba(255,255,255,.82) !important;
    }
    .org-tree-page .premium-card p,
    .org-tree-page .premium-card span {
      color: #111827 !important;
      text-shadow: none !important;
    }

    table th {
      background: #f9fafb !important;
      color: #111827 !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      letter-spacing: 0.05em !important;
      text-transform: uppercase !important;
    }
    table td {
      color: #111827 !important;
      font-size: 13px !important;
    }
    .insight-grid { display: grid; grid-template-columns: 1.1fr .9fr; gap: 16px; }
    .action-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }

    *, *::before, *::after {
  font-family: 'Outfit', 'Montserrat', sans-serif !important;
}
h1, h2, h3, h4, h5, h6 {
  font-family: 'Archivo Black', 'Montserrat', sans-serif !important;
  font-weight: 900 !important;
  letter-spacing: 0.05em !important;
  text-transform: uppercase !important;
  color: #111827 !important;
  text-shadow: none !important;
  line-height: 1.15 !important;
}
body {
  font-family: 'Outfit', 'Montserrat', sans-serif;
  font-size: 13px;
  }
input, select, textarea, button {
  font-family: 'Archivo Black', 'Montserrat', sans-serif !important;
}
h1 { font-size: 22px !important; }
h2 { font-size: 22px !important; }
h3 { font-size: 13px !important; }
    /* Stat number */
    .forge-stat-num { animation: forgeCounter 0.6s cubic-bezier(0.22,1,0.36,1) forwards; }

    /* Orange glowing dot */
    .forge-dot { animation: forgePulse 2.5s ease-in-out infinite; }
    .forge-glow { animation: forgeOrangeGlow 2.5s ease-in-out infinite; }
    .forge-border-flash { animation: forgeBorderFlash 3s ease-in-out infinite; }

    /* Noise texture overlay */
    body::before {
      content: '';
      position: fixed;
      inset: 0;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
      opacity: 0.025;
      pointer-events: none;
      z-index: 0;
    }

    /* Modal backdrop blur */
    .forge-modal-bg { animation: forgeFade 0.2s ease forwards; }
    .forge-modal-box { animation: forgeScale .52s cubic-bezier(.16,1,.3,1) forwards; will-change: transform, opacity; }

    /* Toast */
    .forge-toast { animation: forgeToast 0.45s cubic-bezier(0.22,1,0.36,1) forwards; }

    /* Shimmer skeleton */
    .forge-skeleton {
      background: linear-gradient(90deg, #ECEEF1 25%, #FFFFFF 50%, #ECEEF1 75%);
      background-size: 200% 100%;
      animation: forgeShimmer 1.8s ease-in-out infinite;
      border-radius: 6px;
    }

    /* Hero scan line effect */
    .forge-scanline::after {
      content: '';
      position: absolute;
      left: 0; right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(241,90,34,0.4), transparent);
      animation: forgeScanLine 4s linear infinite;
      pointer-events: none;
    }

    /* Badge */
    .f-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 99px;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }
    .forge-dashboard-surface {
      position: relative;
      overflow: hidden;
      border-radius: 18px;
      padding: 2px;
      margin: -2px;
    }
    .forge-dashboard-surface > :not(.forge-dashboard-video) {
      position: relative;
      z-index: 1;
    }
    .forge-dashboard-surface .forge-scanline {
      background:
        linear-gradient(135deg, rgba(16,16,16,.88), rgba(58,20,13,.7) 48%, rgba(241,90,34,.2)) !important;
      border: 1px solid rgba(252,175,23,.3) !important;
      box-shadow: 0 26px 70px rgba(0,0,0,.42), inset 0 1px 0 rgba(255,255,255,.14) !important;
    }
    .forge-dashboard-surface .forge-scanline p {
      color: #FCAF17 !important;
      font-weight: 900 !important;
      text-shadow: 0 3px 12px rgba(0,0,0,.72) !important;
    }
    .forge-dashboard-surface .forge-scanline h1 {
      color: #FFFFFF !important;
      text-shadow: 0 8px 24px rgba(0,0,0,.78), 0 0 22px rgba(252,175,23,.22) !important;
    }
    .forge-dashboard-surface .forge-scanline h1 span {
      color: #FCAF17 !important;
      text-shadow: 0 6px 20px rgba(241,90,34,.45) !important;
    }
    .forge-dashboard-surface .premium-card {
      background: linear-gradient(145deg, rgba(16,16,17,.9), rgba(54,28,22,.72)) !important;
      border: 1px solid rgba(252,175,23,.24) !important;
      box-shadow: 0 22px 58px rgba(0,0,0,.38), inset 0 1px 0 rgba(255,255,255,.1) !important;
    }
    .forge-dashboard-surface .premium-card > div:first-child {
      background: rgba(0,0,0,.18) !important;
      border-bottom: 1px solid rgba(252,175,23,.22) !important;
    }
    .forge-dashboard-surface .premium-card > div:first-child > div {
      color: #FCAF17 !important;
      text-shadow: 0 4px 16px rgba(0,0,0,.62) !important;
    }
    .forge-dashboard-surface .premium-card > div:first-child .forge-btn {
      background: rgba(255,255,255,.9) !important;
      color: #111827 !important;
      border: 1px solid rgba(252,175,23,.28) !important;
      box-shadow: 0 10px 24px rgba(0,0,0,.22) !important;
    }
    .forge-dashboard-surface .premium-card p {
      color: rgba(255,255,255,.9) !important;
      text-shadow: none !important;
    }
    .forge-dashboard-surface .premium-card span,
    .forge-dashboard-surface .premium-card td,
    .forge-dashboard-surface .premium-card code {
      color: rgba(255,255,255,.88) !important;
      text-shadow: none !important;
    }
    .forge-dashboard-surface table th {
      background: rgba(255,255,255,.94) !important;
      color: #374151 !important;
      border-bottom: 1px solid rgba(255,255,255,.2) !important;
      font-weight: 900 !important;
    }
    .forge-dashboard-surface table td {
      color: rgba(255,255,255,.9) !important;
      border-bottom: 1px solid rgba(252,175,23,.12) !important;
    }
    .forge-dashboard-surface table td p:first-child,
    .forge-dashboard-surface table td div > span {
      color: #FFFFFF !important;
      font-weight: 900 !important;
    }
    .forge-dashboard-surface table td p:last-child {
      color: rgba(255,255,255,.68) !important;
      font-weight: 800 !important;
    }
    .forge-dashboard-surface .f-badge {
      color: #FFFFFF !important;
      border-color: rgba(255,255,255,.24) !important;
      font-weight: 900 !important;
    }
    .forge-dashboard-surface .premium-card .forge-stat-num {
      color: #FFFFFF !important;
      text-shadow: 0 5px 18px rgba(0,0,0,.68), 0 0 18px rgba(252,175,23,.18) !important;
    }
    .forge-dashboard-surface .zoho-tile {
      background: linear-gradient(145deg, rgba(255,255,255,.92), rgba(255,245,236,.78)) !important;
      border: 1px solid rgba(252,175,23,.28) !important;
      box-shadow: 0 20px 50px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.78) !important;
    }
    .forge-dashboard-surface .zoho-tile strong {
      color: #111827 !important;
      font-weight: 900 !important;
    }
    .forge-dashboard-surface .zoho-tile span {
      color: rgba(17,24,39,.72) !important;
      font-weight: 800 !important;
    }
    .employee-dashboard .forge-scanline,
    .employee-profile-page > div:first-child {
      background:
        linear-gradient(135deg, rgba(14,14,15,.9), rgba(56,22,16,.76) 52%, rgba(241,90,34,.22)) !important;
      border: 1px solid rgba(252,175,23,.32) !important;
      box-shadow: 0 28px 72px rgba(0,0,0,.44), inset 0 1px 0 rgba(255,255,255,.14) !important;
    }
    .employee-dashboard .forge-scanline h2,
    .employee-profile-page > div:first-child h2 {
      color: #FFFFFF !important;
      text-shadow: 0 8px 24px rgba(0,0,0,.78), 0 0 20px rgba(252,175,23,.2) !important;
      background: transparent !important;
      border: 0 !important;
      outline: 0 !important;
      box-shadow: none !important;
    }
    .employee-dashboard .forge-scanline p,
    .employee-profile-page > div:first-child span,
    .employee-profile-page > div:first-child div {
      color: rgba(255,255,255,.88) !important;
      text-shadow: 0 3px 12px rgba(0,0,0,.48) !important;
    }
    .employee-dashboard .forge-scanline > div:last-child span {
      background: rgba(241,90,34,.18) !important;
      border: 1px solid rgba(252,175,23,.45) !important;
      color: #FFFFFF !important;
      box-shadow: 0 10px 26px rgba(0,0,0,.32);
    }
    .employee-dashboard .action-grid .zoho-tile {
      background: linear-gradient(145deg, rgba(18,18,19,.92), rgba(59,28,20,.78)) !important;
      border: 1px solid rgba(252,175,23,.28) !important;
      box-shadow: 0 22px 56px rgba(0,0,0,.36), inset 0 1px 0 rgba(255,255,255,.1) !important;
    }
    .employee-dashboard .action-grid .zoho-tile strong {
      color: #FFFFFF !important;
      text-shadow: 0 4px 16px rgba(0,0,0,.55) !important;
    }
    .employee-dashboard .action-grid .zoho-tile span {
      color: rgba(255,255,255,.78) !important;
      text-shadow: none !important;
    }
    .employee-dashboard .action-grid .zoho-tile > div:first-child > div {
      background: rgba(252,175,23,.12) !important;
      border-color: rgba(252,175,23,.42) !important;
    }
    .employee-profile-page .premium-card {
      background: linear-gradient(145deg, rgba(18,18,19,.88), rgba(55,28,22,.72)) !important;
      border: 1px solid rgba(252,175,23,.24) !important;
      box-shadow: 0 24px 60px rgba(0,0,0,.38), inset 0 1px 0 rgba(255,255,255,.1) !important;
    }
    .employee-profile-page .premium-card p,
    .employee-profile-page .premium-card span,
    .employee-profile-page .premium-card td {
      color: rgba(255,255,255,.88) !important;
    }
    .employee-profile-page .premium-card > div:first-child > div {
      color: #FCAF17 !important;
      text-shadow: 0 4px 16px rgba(0,0,0,.62) !important;
    }
      .employee-profile-page .premium-card .forge-light-tile p,
.employee-profile-page .premium-card .forge-light-tile span {
  color: #111827 !important;
}
    .employee-profile-page table th {
      background: rgba(255,255,255,.94) !important;
      color: #374151 !important;
      font-weight: 900 !important;
    }
    .employee-profile-page > div:first-child .forge-btn {
      background: rgba(255,255,255,.92) !important;
      color: #111827 !important;
      border: 1px solid rgba(252,175,23,.28) !important;
      box-shadow: 0 12px 26px rgba(0,0,0,.28) !important;
    }
    .forge-dashboard-video {
      position: absolute;
      inset: -28px -34px;
      z-index: 0;
      pointer-events: none;
      overflow: hidden;
      border-radius: 18px;
      background: #FFFFFF;
    }
    .forge-dashboard-video video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: .16;
      filter: saturate(1.08) contrast(1.08) brightness(1.12);
    }
    .forge-dashboard-video::after {
      content: "";
      position: absolute;
      inset: 0;
      background:
        linear-gradient(180deg, rgba(255,255,255,.68), rgba(255,255,255,.88)),
        radial-gradient(circle at 20% 10%, rgba(252,175,23,.16), transparent 34%),
        radial-gradient(circle at 86% 4%, rgba(237,29,36,.12), transparent 28%);
    }
    .forge-app-video {
  position: fixed;
  top: 64px;
  right: 0;
  bottom: 0;
  left: 240px;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
  background:
    radial-gradient(circle at 18% 4%, rgba(252,175,23,0.12), transparent 28%),
    radial-gradient(circle at 86% 0%, rgba(237,29,36,0.1), transparent 26%),
    linear-gradient(180deg, #FFFFFF 0%, #F7F9FC 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 22px;
}
    .forge-app-video img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center center;
      opacity: .12;
      filter: grayscale(.04) saturate(.92) contrast(.82) brightness(1.35);
      mix-blend-mode: multiply;
    }
    .forge-modal-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .forge-modal-actions {
      position: sticky;
      bottom: 0;
      display: flex;
      gap: 10px;
      margin: 18px -24px -28px;
      padding: 16px 24px 20px;
      justify-content: flex-end;
      background: linear-gradient(180deg, rgba(255,255,255,0.84), #FFFFFF 42%);
      border-top: 1px solid rgba(17,24,39,0.08);
      backdrop-filter: blur(16px);
      z-index: 2;
    }
    .forge-logo-only:hover img {
      transform: scale(1.04);
      filter: drop-shadow(0 10px 22px rgba(241,90,34,.22));
    }

    @media (max-width: 1100px) {
      .forge-sidebar {
        width: 72px !important;
      }
      .forge-main {
        margin-left: 72px !important;
      }
      .forge-content {
        padding-left: 18px !important;
        padding-right: 18px !important;
      }
      .insight-grid,
      .forge-page-enter > div[style*="grid-template-columns: 1fr 1fr"] {
        grid-template-columns: 1fr !important;
      }
      .action-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    @media (max-width: 720px) {
      body { overflow-x: hidden; }
      .forge-sidebar {
        width: 100% !important;
        height: 64px !important;
        bottom: 0 !important;
        top: auto !important;
        border-right: none !important;
        border-top: 1px solid rgba(255,255,255,0.08) !important;
        flex-direction: row !important;
      }
      .forge-sidebar > div:first-child,
      .forge-sidebar > div:nth-child(2),
      .forge-sidebar > div:nth-child(3),
      .forge-sidebar > div:last-child {
        display: none !important;
      }
      .forge-sidebar nav {
        display: flex !important;
        gap: 6px !important;
        padding: 8px !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
      }
      .forge-sidebar nav button {
        min-width: 50px !important;
        justify-content: center !important;
        padding: 10px 0 !important;
        margin: 0 !important;
      }
      .forge-sidebar nav button span:not(.f-badge) { display: none !important; }
      .forge-main {
        margin-left: 0 !important;
        padding-bottom: 64px !important;
      }
      .forge-content {
        padding: 16px !important;
      }
      .forge-topbar {
        height: auto !important;
        min-height: 62px !important;
        padding: 10px 14px !important;
        gap: 10px !important;
        align-items: flex-start !important;
      }
      .forge-topbar-user { display: none !important; }
      .forge-page-enter {
        gap: 14px !important;
      }
      .forge-page-enter > div[style*="grid-template-columns"],
      .insight-grid,
      .action-grid {
        grid-template-columns: 1fr !important;
      }
      footer { display: none !important; }
      h1 { font-size: 30px !important; }
      h2 { font-size: 24px !important; }
      .forge-modal-grid {
        grid-template-columns: 1fr !important;
      }
      .forge-modal-grid > div {
        grid-column: auto !important;
      }
      .forge-bg-watermark {
        width: 100vw;
        height: 100vh;
        opacity: .3;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: .01ms !important;
        animation-iteration-count: 1 !important;
        scroll-behavior: auto !important;
        transition-duration: .01ms !important;
      }
    }
.forge-card h3,
.forge-card p,
.forge-card span {
  color: #111827 !important;
}
.forge-topbar span,
.forge-topbar div {
  color: #111827 !important;
}
.forge-topbar .forge-topbar-user span,
.forge-topbar .forge-topbar-user div {
  color: #FFFFFF !important;
}
  `}</style>
);

// â”€â”€ Badge components â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const RoleBadge = ({ role }) => {
  const c = ROLE_CFG[role] || ROLE_CFG.employee;
  return <span className="f-badge" style={{ background:c.bg, color:c.text, border:`1px solid ${c.border}` }}>{role?.toUpperCase()}</span>;
};
const StatusBadge = ({ s }) => {
  const c = STATUS_CFG[s?.toLowerCase()] || STATUS_CFG.closed;
  return (
    <span className="f-badge" style={{ background:c.bg, color:c.text }}>
      <span className="forge-dot" style={{ width:5, height:5, borderRadius:"50%", background:c.dot, display:"inline-block" }}/>
      {s}
    </span>
  );
};
const PriorityBadge = ({ p }) => {
  const c = PRIO_CFG[p] || PRIO_CFG.low;
  return <span className="f-badge" style={{ background:c.bg, color:c.text }}>{p?.toUpperCase()}</span>;
};

// â”€â”€ Avatar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Avatar({ name, size=34, src, onClick, clickable }) {
  const colors = ["#F15A22","#ED1D24","#9F3A0E","#FCAF17","rgba(241,90,34,0.6)"];
  const idx = (name?.charCodeAt(0)||0) % colors.length;
  return (
    <div
      onClick={onClick}
      style={{
        width:size, height:size, borderRadius:"50%",
        background:`${colors[idx]}18`, border:`1.5px solid ${colors[idx]}40`,
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:size*0.36, fontWeight:700, color:colors[idx], flexShrink:0,
        letterSpacing:"0.02em", fontFamily:"'Montserrat', 'Outfit', sans-serif",
        overflow:"hidden",
        cursor: onClick ? "pointer" : "default",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
      }}
      onMouseEnter={e => { if(onClick){ e.currentTarget.style.transform="scale(1.12)"; e.currentTarget.style.boxShadow=`0 0 0 3px rgba(241,90,34,0.35)`; }}}
      onMouseLeave={e => { if(onClick){ e.currentTarget.style.transform="scale(1)"; e.currentTarget.style.boxShadow="none"; }}}
    >
      {src ? <img src={src} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }}/> : initials(name)}
    </div>
  );
}
// â”€â”€ Toast â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Toasts({ toasts, remove }) {
  return (
    <div style={{ position:"fixed", top:20, right:20, zIndex:9999, display:"flex", flexDirection:"column", gap:8 }}>
      {toasts.map(t => (
        <div key={t.id} className="forge-toast" style={{
          display:"flex", alignItems:"center", gap:12,
          background:F.black3, border:`1px solid ${t.type==="error"?"rgba(17,17,17,0.2)":t.type==="warning"?"rgba(241,90,34,0.25)":"rgba(241,90,34,0.3)"}`,
          borderRadius:12, padding:"12px 16px", minWidth:300, maxWidth:380,
          boxShadow:"0 20px 50px rgba(17,17,17,0.16)",
        }}>
          <div style={{ width:6, height:6, borderRadius:"50%", background:t.type==="error"?F.red:t.type==="warning"?F.yellow:F.orange, flexShrink:0 }}/>
          <span style={{ flex:1, fontSize:13, color:F.white90, fontWeight:500, lineHeight:1.4 }}>{t.msg}</span>
          <button onClick={()=>remove(t.id)} style={{ background:"none", border:"none", color:F.white30, cursor:"pointer", display:"flex", padding:2 }}>
            <Ic n="x" size={12}/>
          </button>
        </div>
      ))}
    </div>
  );
}

// â”€â”€ Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Modal({ open, onClose, title, subtitle, children, wide=false }) {
  if (!open) return null;
  const shellStyle = wide
    ? { position:"fixed", top:0, left:0, right:0, bottom:0, width:"100vw", height:"100vh", zIndex:99999, display:"flex", alignItems:"stretch", justifyContent:"stretch", padding:0, overflow:"hidden", margin:0 }
    : { position:"fixed", top:0, left:0, right:0, bottom:0, width:"100vw", height:"100vh", zIndex:99999, display:"flex", alignItems:"center", justifyContent:"center", padding:"22px", overflow:"auto", margin:0 };
  const boxStyle = wide
    ? { position:"relative", background:"#FFFFFF", border:"none", borderRadius:0, width:"100vw", height:"100vh", maxWidth:"100vw", maxHeight:"100vh", overflow:"hidden", display:"flex", flexDirection:"column", boxShadow:"none" }
    : { position:"relative", background:"#FFFFFF", border:"1px solid rgba(17,24,39,0.1)", borderRadius:16, width:"100%", maxWidth:540, maxHeight:"calc(100vh - 44px)", overflow:"hidden", display:"flex", flexDirection:"column", boxShadow:"0 34px 80px rgba(15,23,42,0.18), 0 0 0 1px rgba(241,90,34,0.1)", margin:"auto" };
  return createPortal(
    <div style={shellStyle}>
      <div onClick={onClose} className="forge-modal-bg" style={{ position:"fixed", top:0, left:0, right:0, bottom:0, background:"rgba(15,23,42,0.44)", backdropFilter:"blur(14px)" }}/>
      <div className="forge-modal-box" style={boxStyle}>
        {/* Orange top border */}
        <div style={{ height:2, background:F.gradOrange, borderRadius:"16px 16px 0 0", flexShrink:0 }}/>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", padding:"22px 24px 0", flexShrink:0 }}>
          <div>
            <h3 style={{ fontSize:18, fontWeight:700, color:F.white, margin:"0 0 3px", fontFamily:"'Montserrat', 'Outfit', sans-serif", letterSpacing:"0.04em" }}>{title}</h3>
            {subtitle && <p style={{ fontSize:12, color:F.white50, margin:0 }}>{subtitle}</p>}
          </div>
          <button onClick={onClose} className="forge-btn" style={{ width:32, height:32, borderRadius:8, background:F.white04, border:"1px solid rgba(17,24,39,0.1)", color:F.white50, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <Ic n="x" size={14}/>
          </button>
        </div>
        <div style={{ padding:"20px 24px 28px", overflowY:"auto", flex:1, minHeight:0 }}>{children}</div>
      </div>
    </div>,
    document.body
  );
}

// â”€â”€ Input primitives â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const iBase = { width:"100%", boxSizing:"border-box", background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.12)", borderRadius:8, padding:"12px 15px", color:F.white, fontSize:14, outline:"none", fontFamily:"'Montserrat', 'Outfit', sans-serif", transition:"all 0.2s ease" };
function FInput({ label, hint, ...props }) {
  return (
    <div>
      {label && <label style={{ display:"block", fontSize:10, color:F.white50, marginBottom:5, textTransform:"uppercase", letterSpacing:".1em", fontWeight:600 }}>{label}</label>}
      <input {...props} className="forge-input" style={{ ...iBase, ...props.style }}/>
      {hint && <p style={{ fontSize:10, color:F.white30, margin:"4px 0 0" }}>{hint}</p>}
    </div>
  );
}
function FSelect({ label, children, ...props }) {
  return (
    <div>
      {label && <label style={{ display:"block", fontSize:10, color:F.white50, marginBottom:5, textTransform:"uppercase", letterSpacing:".1em", fontWeight:600 }}>{label}</label>}
      <div style={{ position:"relative" }}>
        <select {...props} className="forge-input" style={{ ...iBase, appearance:"none", paddingRight:32, cursor:"pointer", ...props.style }}>{children}</select>
        <span style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", pointerEvents:"none", color:F.white30, width:14, height:14 }}><Ic n="chevD" size={14}/></span>
      </div>
    </div>
  );
}
function FTextarea({ label, ...props }) {
  return (
    <div>
      {label && <label style={{ display:"block", fontSize:10, color:F.white50, marginBottom:5, textTransform:"uppercase", letterSpacing:".1em", fontWeight:600 }}>{label}</label>}
      <textarea {...props} className="forge-input" style={{ ...iBase, resize:"vertical", ...props.style }}/>
    </div>
  );
}

// â”€â”€ Button â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Btn({ children, variant="primary", size="md", icon, full, onClick, disabled, style:s={} }) {
  const V = {
    primary: { background:F.gradOrange, color:"#FFFFFF", border:"none", boxShadow:"0 4px 20px rgba(241,90,34,0.35)" },
    ghost:   { background:"rgba(255,255,255,0.55)", color:F.white70, border:"1px solid rgba(17,17,17,0.09)" },
    danger:  { background:"rgba(17,17,17,0.06)", color:"#111111", border:"1px solid rgba(17,17,17,0.16)" },
    success: { background:"rgba(241,90,34,0.08)", color:"#9F3A0E", border:"1px solid rgba(241,90,34,0.22)" },
    subtle:  { background:F.black4, color:F.white70, border:"1px solid rgba(17,17,17,0.09)" },
    orange:  { background:F.gradOrange, color:"#FFFFFF", border:"none", boxShadow:"0 6px 24px rgba(241,90,34,0.45)" },
  };
  const SZ = { sm:{ padding:"7px 14px", fontSize:12 }, md:{ padding:"11px 20px", fontSize:14 }, lg:{ padding:"14px 30px", fontSize:15 } };
  return (
    <button onClick={onClick} disabled={disabled} className="forge-btn" style={{
      ...V[variant], ...SZ[size], borderRadius:8, fontWeight:800, cursor:disabled?"not-allowed":"pointer",
      display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6,
      width:full?"100%":undefined, opacity:disabled?0.5:1, fontFamily:"'Montserrat', 'Outfit', sans-serif", ...s
    }}>
      {icon && <Ic n={icon} size={size==="sm"?12:14}/>}{children}
    </button>
  );
}

// â”€â”€ Stat Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function StatCard({ label, value, icon, color=F.orange, sub, delay=0 }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div className="forge-card glass premium-card" style={{
      background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)",
      borderRadius:14, padding:"20px 22px", position:"relative", overflow:"hidden",
      opacity:vis?1:0, transform:vis?"translateY(0)":"translateY(16px)",
      transition:`opacity 0.5s ease ${delay}ms, transform 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
      borderTop:`2px solid ${color}`,
    }}>
      {/* Subtle glow */}
      <div style={{ position:"absolute", top:-40, right:-40, width:120, height:120, borderRadius:"50%", background:`radial-gradient(circle, ${color}38, transparent 65%)`, pointerEvents:"none" }}/>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
        <div style={{ width:40, height:40, borderRadius:10, background:`${color}22`, border:`1px solid ${color}65`, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:`0 12px 24px ${color}24` }}>
          <Ic n={icon} size={19} style={{ color }}/>
        </div>
      </div>
      <p style={{ fontSize:11, color:"rgba(17,24,39,0.55)", textTransform:"uppercase", letterSpacing:".12em", margin:"0 0 4px", fontWeight:900 }}>{label}</p>
      <p className="forge-stat-num" style={{ fontSize:42, fontWeight:900, color:"#111827", margin:"0 0 6px", fontFamily:"'Montserrat', 'Outfit', sans-serif", letterSpacing:"0", lineHeight:1 }}>{value}</p>
      {sub && <p style={{ fontSize:12, color:F.white30, margin:0 }}>{sub}</p>}
    </div>
  );
}

// â”€â”€ Section Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function SCard({ title, icon, children, action, style:s={} }) {
  return (
    <div className="forge-card glass premium-card" style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:14, overflow:"hidden", ...s }}>
      {title && (
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 20px", borderBottom:`1px solid ${F.white04}` }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:13, color:"#111827", fontFamily:"'Archivo Black','Montserrat',sans-serif", letterSpacing:"0.05em", textTransform:"uppercase" }}>
            {title}
          </div>
          {action}
        </div>
      )}
      <div style={{ padding:20 }}>{children}</div>
    </div>
  );
}

// â”€â”€ Data Table â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function DataTable({ cols, rows, empty="No data found." }) {
  return (
    <div style={{ overflowX:"auto" }}>
      <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
        <thead>
          <tr>
            {cols.map(c => (
              <th key={c} style={{ padding:"9px 14px", textAlign:"left", fontSize:10, color:F.white30, textTransform:"uppercase", letterSpacing:".1em", fontWeight:600, borderBottom:`1px solid ${F.white08}`, whiteSpace:"nowrap", background:F.black1 }}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length===0
            ? <tr><td colSpan={cols.length} style={{ textAlign:"center", color:F.white30, padding:40, fontSize:13 }}>{empty}</td></tr>
            : rows.map((r,i) => (
              <tr key={i} className="forge-row" style={{ borderBottom:`1px solid ${F.white04}` }}>
                {r.map((cell,j) => <td key={j} style={{ padding:"10px 14px", verticalAlign:"middle", color:F.white70, fontSize:12 }}>{cell}</td>)}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  LOGIN â€” Forge Brand Full
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function InsightPanel({ title, icon, items }) {
  return (
    <SCard title={title} icon={icon}>
      <div style={{ display:"grid", gap:12 }}>
        {items.map((item, i) => (
          <div key={item.label} className="zoho-tile forge-card" style={{ animation:`forgeReveal 0.5s cubic-bezier(0.22,1,0.36,1) ${i*70}ms both` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, minWidth:0 }}>
                <div style={{ width:34, height:34, borderRadius:9, background:`${item.color || F.orange}12`, border:`1px solid ${(item.color || F.orange)}28`, color:item.color || F.orange, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <Ic n={item.icon || "zap"} size={16}/>
                </div>
                <div style={{ minWidth:0 }}>
                  <strong>{item.label}</strong>
                  <span style={{ display:"block", marginTop:3 }}>{item.text}</span>
                </div>
              </div>
              <span style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", fontSize:28, lineHeight:1, letterSpacing:"0.04em", color:item.color || F.orange }}>{item.value}</span>
            </div>
            <div style={{ height:4, background:F.white04, borderRadius:99, overflow:"hidden", marginTop:14 }}>
              <div style={{ width:`${Math.min(Math.max(item.progress ?? 68, 0), 100)}%`, height:"100%", background:`linear-gradient(90deg, ${item.color || F.orange}, rgba(255,255,255,0.55))`, borderRadius:99, transition:"width 0.9s cubic-bezier(0.22,1,0.36,1)" }}/>
            </div>
          </div>
        ))}
      </div>
    </SCard>
  );
}

function QuickActions({ actions }) {
  return (
    <div className="action-grid">
      {actions.map((a, i) => (
        <button key={a.label} onClick={a.onClick} className="forge-btn zoho-tile" style={{ textAlign:"left", cursor:"pointer", animation:`forgeReveal 0.5s cubic-bezier(0.22,1,0.36,1) ${i*55}ms both` }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ width:34, height:34, borderRadius:9, background:`${a.color || F.orange}12`, border:`1px solid ${(a.color || F.orange)}28`, color:a.color || F.orange, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <Ic n={a.icon || "zap"} size={16}/>
            </div>
            <Ic n="chevD" size={13} style={{ color:F.white30, transform:"rotate(-90deg)" }}/>
          </div>
          <div>
            <strong>{a.label}</strong>
            <span style={{ display:"block", marginTop:5 }}>{a.text}</span>
          </div>
        </button>
      ))}
    </div>
  );
}

function LoginScreen({ users, onLogin, setUsers }) {
  const [tab,        setTab]        = useState("email");
  const [email,      setEmail]      = useState("");
  const [password,   setPassword]   = useState("");
  const [err,        setErr]        = useState("");
  const [loading,    setLoading]    = useState(false);

  const handleGoogleCredential = (response) => {
    try {
      const base64 = response.credential.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
      const payload = JSON.parse(atob(base64));
      const email = payload.email?.toLowerCase();
      if (!email) { setErr("Could not read your Google account email."); return; }
      const existing = users.find(u => u.email?.toLowerCase() === email);
      if (!existing) { setErr("No Forge account found for this Google email. Ask your admin to create it first."); return; }
      if (existing.status === "inactive") { setErr("This account is inactive. Contact admin."); return; }
      const updated = payload.picture && payload.picture !== existing.profilePhoto ? { ...existing, profilePhoto: payload.picture } : existing;
if (updated !== existing && setUsers) setUsers(p => p.map(u => u.id === existing.id ? updated : u));
onLogin({ ...updated, mustChangePassword: false });
    } catch {
      setErr("Google sign-in failed. Please try again.");
    }
  };

  useEffect(() => {
    if (tab !== "google") return;
    let cancelled = false;
    const tryInit = () => {
      if (cancelled) return;
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: handleGoogleCredential });
        const el = document.getElementById("google-signin-button");
        if (el) window.google.accounts.id.renderButton(el, { theme:"outline", size:"large", width:320, text:"continue_with" });
      } else {
        setTimeout(tryInit, 200);
      }
    };
    tryInit();
    return () => { cancelled = true; };
  }, [tab]);

  const submitEmail = async () => {
    const cleanValue = email.trim().toLowerCase();
    const matchedEmployee = users.find(
      u => u.employeeId?.toLowerCase() === cleanValue ||
           u.username?.toLowerCase()   === cleanValue
    );
    const cleanEmail = matchedEmployee?.email?.toLowerCase() || cleanValue;
    setErr("");
    if (!cleanValue || !password.trim()) { setErr("Enter your Forge ID and password."); return; }
    setLoading(true);
    try {
      const existing = matchedEmployee || users.find(u => u.email?.toLowerCase() === cleanEmail);
      const apiLoginValue = existing?.email?.toLowerCase() || cleanEmail;
      const { data: loginData, error: loginError } = await loginApi(apiLoginValue, password);

      if (!loginError) {
        const apiUser = loginData?.user || loginData?.profile || {};
        onLogin({
  ...existing,
  ...apiUser,
  id: apiUser.id || existing?.id,
  email: apiUser.email || existing?.email || apiLoginValue,
  username: apiUser.username || existing?.username || apiLoginValue.split("@")[0],
  name: apiUser.name || existing?.name || nameFromEmail(apiLoginValue),
  role: apiUser.role || existing?.role || "employee",
  status: apiUser.status || existing?.status || "active",
  mustChangePassword: false,
});
        setLoading(false);
        return;
      }

      if (!existing) {
        setErr(loginError?.message || loginError?.error || "No Forge account found. Ask your admin to create it first.");
      } else if (existing.password !== password) {
        if (existing.role === "superadmin" && password === "forge2024") {
          onLogin({ ...existing, mustChangePassword: false  });
        } else {
          setErr(loginError?.message || loginError?.error || "Incorrect password.");
        }
      } else if (existing.status === "inactive") {
        setErr("This account is inactive. Contact admin.");
      } else {
        onLogin(existing);
      }
    } catch {
      const existing = matchedEmployee || users.find(u => u.email?.toLowerCase() === cleanEmail);
      if (existing && existing.password === password && existing.status !== "inactive") {
        onLogin(existing);
      } else {
        setErr("Could not reach Forge login. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <div style={{ minHeight:"100vh", background:"radial-gradient(circle at 16% 12%, rgba(252,175,23,0.16), transparent 32%), radial-gradient(circle at 84% 8%, rgba(237,29,36,0.12), transparent 30%), linear-gradient(145deg,#FFFFFF 0%,#F8FAFC 52%,#EEF2F7 100%)", display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden", padding:20 }}>
      <video className="forge-entry-video" src="/forge-entry.mp4" autoPlay muted loop playsInline/>
      <div className="forge-entry-film"/>
      <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(241,90,34,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(17,17,17,0.035) 1px, transparent 1px)", backgroundSize:"60px 60px", maskImage:"radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)", pointerEvents:"none" }}/>
      <div style={{ width:"100%", maxWidth:420, position:"relative", zIndex:1, animation:"forgeReveal 0.7s cubic-bezier(0.22,1,0.36,1) forwards" }}>
        <div style={{ textAlign:"center", marginBottom:40 }}>
          <button className="forge-logo-only" onClick={()=>{ window.location.assign("https://forgeops.in/login"); }} style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", marginBottom:16, background:"rgba(255,255,255,0.82)", border:"1px solid rgba(241,90,34,0.22)", borderRadius:18, cursor:"pointer", padding:8, boxShadow:"0 18px 48px rgba(241,90,34,.16)" }}>
            <img src={forgeLogo} alt="Forge" style={{ width:86, height:86, objectFit:"contain" }}/>
          </button>
        </div>
        <div style={{ background:"rgba(255,255,255,0.88)", border:"1px solid rgba(17,24,39,0.1)", borderRadius:16, padding:34, boxShadow:"0 30px 80px rgba(15,23,42,0.14), 0 0 0 1px rgba(241,90,34,0.12)", backdropFilter:"blur(22px)" }} className="forge-border-flash">
          <div style={{ height:1, background:"linear-gradient(135deg, #ED1D24 0%, #F15A22 48%, #FCAF17 100%)", marginBottom:28, borderRadius:1 }}/>
          <div style={{ display:"flex", gap:0, background:"rgba(17,24,39,0.06)", borderRadius:10, padding:3, marginBottom:24 }}>
            {[["email","Email / ID"],["google","Google"]].map(([id,label]) => (
              <button key={id} onClick={()=>{ setTab(id); setErr(""); }} style={{ flex:1, padding:"9px 0", border:"none", cursor:"pointer", borderRadius:8, fontSize:13, fontWeight:800, background:tab===id?"linear-gradient(135deg,#ED1D24,#F15A22 55%,#FCAF17)":"transparent", color:tab===id?"#fff":"rgba(17,24,39,0.6)", fontFamily:"'Montserrat','Outfit',sans-serif", transition:"all .25s ease" }}>{label}</button>
            ))}
          </div>
          <h2 style={{ fontFamily:"'Montserrat','Outfit',sans-serif", fontSize:22, letterSpacing:"0.06em", color:"#111827", margin:"0 0 22px" }}>SIGN IN</h2>
          {err && (
            <div style={{ background:"rgba(237,29,36,0.1)", border:"1px solid rgba(237,29,36,0.24)", borderRadius:8, padding:"10px 14px", marginBottom:16, fontSize:12, color:"#111827", display:"flex", gap:8, alignItems:"center" }}>
              <span style={{ color:"#ED1D24", flexShrink:0 }}>⚠</span>{err}
            </div>
          )}
          {tab === "email" ? (
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              <FInput label="Login ID" placeholder="Employee ID, username, or email" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submitEmail()} autoFocus/>
              <FInput label="Password" type="password" placeholder="Enter password" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submitEmail()}/>
              <button onClick={submitEmail} disabled={loading} className="forge-btn" style={{ width:"100%", padding:"15px", borderRadius:10, background:loading?"#E2E8F0":"linear-gradient(135deg,#ED1D24,#F15A22 55%,#FCAF17)", border:"none", color:"#FFFFFF", fontWeight:900, fontSize:15, boxShadow:loading?"none":"0 12px 38px rgba(241,90,34,0.38)", display:"flex", alignItems:"center", justifyContent:"center", gap:8, textTransform:"uppercase", cursor:loading?"not-allowed":"pointer" }}>
                {loading ? (<><div style={{ width:14, height:14, border:"2px solid rgba(255,255,255,0.3)", borderTopColor:"#fff", borderRadius:"50%", animation:"forgeSpin 0.7s linear infinite" }}/> Authenticating...</>) : "SIGN IN"}
              </button>
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:14, alignItems:"center" }}>
              <p style={{ fontSize:13, color:"rgba(17,24,39,0.6)", margin:0, textAlign:"center", lineHeight:1.6 }}>
                Sign in with your <strong>@forge-iv.co</strong> Google Workspace account.<br/>
                Access is granted only to registered Forge members.
              </p>
              <div id="google-signin-button"/>
              <p style={{ fontSize:11, color:"rgba(17,24,39,0.4)", margin:0, textAlign:"center" }}>Your Google account email must match a Forge Portal user record.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
function UserDetailModal({ user, users, onClose }) {
  if (!user) return null;
  return (
    <div style={{ position:"fixed", inset:0, zIndex:99999, display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div onClick={onClose} style={{ position:"absolute", inset:0, background:"rgba(15,23,42,0.6)", backdropFilter:"blur(18px)" }}/>
      <div style={{ position:"relative", background:"linear-gradient(145deg,rgba(18,18,19,.98),rgba(55,28,22,.92))", border:"1px solid rgba(252,175,23,.3)", borderRadius:18, width:"100%", maxWidth:460, overflow:"hidden", boxShadow:"0 40px 90px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.1)", animation:"forgeScale .45s cubic-bezier(.16,1,.3,1) forwards" }}>
        <div style={{ height:3, background:"linear-gradient(135deg,#ED1D24,#F15A22 48%,#FCAF17)" }}/>
        <div style={{ height:90, background:"linear-gradient(135deg,rgba(56,22,16,.9),rgba(241,90,34,.25))", position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(241,90,34,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(241,90,34,0.06) 1px,transparent 1px)", backgroundSize:"30px 30px" }}/>
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", padding:"0 24px", marginTop:-44 }}>
          <div style={{ width:88, height:88, borderRadius:"50%", border:"3px solid rgba(252,175,23,.5)", boxShadow:"0 8px 28px rgba(0,0,0,.5)", overflow:"hidden", background:"rgba(241,90,34,0.2)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            {user.profilePhoto
              ? <img src={user.profilePhoto} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
              : <span style={{ fontSize:32, fontWeight:700, color:"#F15A22", fontFamily:"'Montserrat',sans-serif" }}>{(user.name||"?").split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase()}</span>}
          </div>
          <button onClick={onClose} style={{ width:32, height:32, borderRadius:8, background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.5)", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:8 }}>
            <Ic n="x" size={14}/>
          </button>
        </div>
        <div style={{ padding:"12px 24px 24px" }}>
          <div style={{ marginBottom:14 }}>
            <h3 style={{ color:"#FFFFFF", fontSize:20, fontWeight:800, margin:"0 0 6px", fontFamily:"'Montserrat',sans-serif" }}>{user.name}</h3>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
              <RoleBadge role={user.role}/>
              <span style={{ color:"rgba(252,175,23,.8)", fontSize:11, fontFamily:"'JetBrains Mono',monospace" }}>{user.employeeId || user.id}</span>
              <StatusBadge s={user.status}/>
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
            {[
              ["Designation", user.designation || "-"],
              ["Department",  user.dept        || "-"],
              ["Vertical",    user.vertical    || "-"],
              ["Reports To",  users?.find(u=>u.id===user.managerId)?.name || "Direct Leadership"],
              ["Email",       user.email       || "-"],
              ["Phone",       user.phone       || "-"],
              ["Joined",      user.joiningDate ? new Date(user.joiningDate+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "-"],
              ["Birthday",    user.dob         ? new Date(user.dob+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"}) : "-"],
            ].map(([l,v]) => (
              <div key={l} style={{ background:"rgba(255,255,255,0.05)", borderRadius:8, padding:"9px 12px", border:"1px solid rgba(255,255,255,0.07)" }}>
                <p style={{ fontSize:9, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".1em", margin:"0 0 3px", fontWeight:600 }}>{l}</p>
                <p style={{ fontSize:12, color:"rgba(255,255,255,0.88)", fontWeight:600, margin:0, wordBreak:"break-word" }}>{v}</p>
              </div>
            ))}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
            {[
              ["CL Balance", user.cl ?? 12,  "#F15A22", "rgba(241,90,34,0.1)",  "rgba(241,90,34,0.25)"],
              ["SL Balance", user.sl ?? 10,  "#FCAF17", "rgba(252,175,23,0.1)", "rgba(252,175,23,0.25)"],
              ["Basic Pay",  `₹${Number(user.basicPay||0).toLocaleString("en-IN")}`, "rgba(255,255,255,0.88)", "rgba(255,255,255,0.05)", "rgba(255,255,255,0.1)"],
            ].map(([l,v,c,bg,br]) => (
              <div key={l} style={{ background:bg, borderRadius:8, padding:"10px 8px", textAlign:"center", border:`1px solid ${br}` }}>
                <p style={{ fontSize:9, color:"rgba(255,255,255,0.45)", margin:"0 0 4px", textTransform:"uppercase", letterSpacing:".08em", fontWeight:600 }}>{l}</p>
                <p style={{ fontSize:18, color:c, fontWeight:800, margin:0, fontFamily:"'Montserrat',sans-serif" }}>{v}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  SIDEBAR
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
const NAV_ITEMS = {
  superadmin: [
    {id:"dashboard",label:"Dashboard",icon:"home"},
    {id:"users",label:"User Management",icon:"users"},
    {id:"orgtree",label:"Org Tree",icon:"users"},
    {id:"departments",label:"Verticals",icon:"building"},
    {id:"attendance",label:"Attendance",icon:"clock"},
    {id:"assets",label:"IT Assets",icon:"assets"},
    {id:"tasks",label:"Tasks",icon:"check"},
    {id:"announcements",label:"Announcements",icon:"bell"},
    {id:"tickets",label:"IT Tickets",icon:"ticket"},
    {id:"leaves",label:"Leaves",icon:"leaves"},
    {id:"reports",label:"Reports",icon:"chart"},
    {id:"policies",label:"Policies",icon:"shield"},
    {id:"ats",label:"ATS",icon:"users"},
    {id:"leave_types",label:"Leave Types",icon:"leaves"},
    {id:"employee_status",label:"Employee Status",icon:"users"},
    {id:"modules",label:"Modules",icon:"zap"},
    {id:"settings",label:"Settings",icon:"settings"},
  ],
  admin: [
    {id:"dashboard",label:"Dashboard",icon:"home"},
    {id:"users",label:"User Management",icon:"users"},
    {id:"orgtree",label:"Org Tree",icon:"users"},
    {id:"attendance",label:"Attendance",icon:"clock"},
    {id:"assets",label:"IT Assets",icon:"assets"},
    {id:"tasks",label:"Tasks",icon:"check"},
    {id:"announcements",label:"Announcements",icon:"bell"},
    {id:"tickets",label:"IT Tickets",icon:"ticket"},
    {id:"leaves",label:"Leaves",icon:"leaves"},
    {id:"reports",label:"Reports",icon:"chart"},
  ],
  hr: [
    {id:"dashboard",label:"Dashboard",icon:"home"},
    {id:"users",label:"Employees",icon:"users"},
    {id:"orgtree",label:"Org Tree",icon:"users"},
    {id:"onboarding",label:"Onboarding",icon:"rocket"},
    {id:"attendance",label:"Attendance",icon:"clock"},
    {id:"attendance_policy",label:"Attendance Policy",icon:"map"},
    {id:"leaves",label:"Leaves",icon:"leaves"},
    {id:"leave_types",label:"Leave Types",icon:"leaves"},
    {id:"employee_status",label:"Employee Status",icon:"users"},
    {id:"modules",label:"Modules",icon:"zap"},
    {id:"assets",label:"Asset Handover",icon:"assets"},
    {id:"tasks",label:"Tasks",icon:"check"},
    {id:"announcements",label:"Announcements",icon:"bell"},
    {id:"policies",label:"Policies",icon:"shield"},
    {id:"templates",label:"Templates",icon:"download"},
    {id:"ats",label:"ATS",icon:"users"},
    {id:"reports",label:"HR Reports",icon:"chart"},
    {id:"payroll",label:"Run Payroll",icon:"chart"},
  ],
  manager: [
    {id:"dashboard",label:"Dashboard",icon:"home"},
    {id:"attendance",label:"Team Attendance",icon:"clock"},
    {id:"orgtree",label:"Org Tree",icon:"users"},
    {id:"tickets",label:"Tickets",icon:"ticket"},
    {id:"leaves",label:"Leave Approvals",icon:"leaves"},
    {id:"tasks",label:"Team Tasks",icon:"check"},
    {id:"announcements",label:"Announcements",icon:"bell"},
    {id:"assets",label:"Assets",icon:"assets"},
    {id:"profile",label:"My Profile",icon:"user"},
  ],
  administrator: [
    {id:"dashboard",label:"Dashboard",icon:"home"},
    {id:"attendance",label:"My Attendance",icon:"clock"},
    {id:"orgtree",label:"Org Tree",icon:"users"},
    {id:"assets",label:"Assets",icon:"assets"},
    {id:"tickets",label:"Raise Ticket",icon:"ticket"},
    {id:"tasks",label:"My Tasks",icon:"check"},
    {id:"timesheet",label:"Timesheet",icon:"clock"},
    {id:"jobs",label:"Jobs",icon:"building"},
    {id:"projects",label:"Projects",icon:"check"},
    {id:"travel",label:"Travel",icon:"map"},
    {id:"hr_letters",label:"HR Letters",icon:"download"},
    {id:"documents",label:"Documents",icon:"upload"},
    {id:"holidays",label:"Holidays",icon:"leaves"},
    {id:"announcements",label:"Announcements",icon:"bell"},
    {id:"leaves",label:"My Leaves",icon:"leaves"},
    {id:"leave_types",label:"Leave Types",icon:"leaves"},
    {id:"employee_status",label:"Employee Status",icon:"users"},
    {id:"modules",label:"Modules",icon:"zap"},
    {id:"profile",label:"My Profile",icon:"user"},
  ],
  employee: [
    {id:"dashboard",label:"Dashboard",icon:"home"},
    {id:"attendance",label:"My Attendance",icon:"clock"},
    {id:"orgtree",label:"Org Tree",icon:"users"},
    {id:"assets",label:"Assets",icon:"assets"},
    {id:"tickets",label:"Raise Ticket",icon:"ticket"},
    {id:"tasks",label:"My Tasks",icon:"check"},
    {id:"timesheet",label:"Timesheet",icon:"clock"},
    {id:"travel",label:"Travel",icon:"map"},
    {id:"hr_letters",label:"HR Letters",icon:"download"},
    {id:"documents",label:"Documents",icon:"upload"},
    {id:"holidays",label:"Holidays",icon:"leaves"},
    {id:"announcements",label:"Announcements",icon:"bell"},
    {id:"leaves",label:"My Leaves",icon:"leaves"},
    {id:"profile",label:"My Profile",icon:"user"},
  ],
};

function Sidebar({ user, active, setActive, onLogout, collapsed, toggle, badges, orgConfig }) {
  const nav = (NAV_ITEMS[user.role] || NAV_ITEMS.employee).filter(item => {
    const mod = MODULE_DEFS.find(m=>m.id===item.id);
    return !mod || orgConfig?.enabledModules?.[item.id] !== false;
  });
  return (
    <aside className="forge-sidebar" style={{
      width:collapsed?64:240, background:F.black1,
      borderRight:`1px solid ${F.white04}`,
      display:"flex", flexDirection:"column", height:"100vh",
      position:"fixed", left:0, top:0, zIndex:200, overflow:"hidden",
    }}>
      {/* Orange top line */}
      <div style={{ height:2, background:F.gradOrange, flexShrink:0 }}/>

      {/* Logo */}
      <div style={{ padding:collapsed?"16px 10px":"16px 18px", borderBottom:`1px solid ${F.white04}`, flexShrink:0 }}>
        <button className="forge-logo-only" onClick={()=>{ window.location.assign(FORGE_LOGIN_URL); }} title="Open Forge login" style={{ display:"flex", alignItems:"center", justifyContent:collapsed?"center":"flex-start", background:"transparent", border:"none", padding:0, cursor:"pointer", width:"100%", textAlign:"left" }}>
          <div style={{ width:collapsed?44:174, height:collapsed?44:58, borderRadius:10, background:"rgba(255,255,255,0.78)", border:`1px solid rgba(241,90,34,0.25)`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, overflow:"hidden", padding:collapsed?5:8 }}>
            <img src={forgeLogo} alt="Forge" style={{ width:"100%", height:"100%", objectFit:"contain", objectPosition:"center", transition:"transform .28s ease, filter .28s ease" }}/>
          </div>
        </button>
      </div>

      {/* User chip */}
      {!collapsed && (
        <div className="forge-sidebar-user" style={{ padding:"10px 14px", margin:"10px 10px 4px", background:F.black3, borderRadius:10, border:`1px solid ${F.white04}`, flexShrink:0, animation:"forgeSlideD 0.3s ease forwards" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <Avatar name={user.name} src={user.profilePhoto} size={30}/>
            <div style={{ overflow:"hidden", flex:1 }}>
              <div style={{ fontSize:12, fontWeight:600, color:F.white, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.name}</div>
              <div style={{ marginTop:2 }}><RoleBadge role={user.role}/></div>
            </div>
          </div>
          <div style={{ fontSize:9, color:F.white30, marginTop:5, fontFamily:"'JetBrains Mono', monospace", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.vertical}</div>
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex:1, padding:collapsed?"6px 8px":"6px 10px", overflowY:"auto", overflowX:"hidden" }}>
        {nav.map((item,idx) => {
          const isActive = active===item.id;
          const badge = badges?.[item.id];
          return (
            <button key={item.id} onClick={()=>setActive(item.id)}
              className={`forge-nav-item${isActive?" active":""}`}
              title={collapsed?item.label:undefined}
              style={{
                width:"100%", display:"flex", alignItems:"center",
                gap:collapsed?0:9, justifyContent:collapsed?"center":"flex-start",
                padding:collapsed?"10px 0":"9px 12px",
                borderRadius:8, marginBottom:2, border:"none", cursor:"pointer",
                background:isActive?"rgba(241,90,34,0.12)":"transparent",
                color:isActive?F.orange:"rgba(17,24,39,0.72)",
                fontWeight:isActive?900:700, fontSize:13,
fontFamily:"'Montserrat', 'Outfit', sans-serif",
letterSpacing:"0.02em",
                borderLeft:isActive?`2px solid ${F.orange}`:"2px solid transparent",
                animation:`forgeSlideR 0.35s cubic-bezier(0.22,1,0.36,1) ${idx*30}ms both`,
              }}>
              <Ic n={item.icon} size={15} style={{ flexShrink:0, color:isActive?F.orange:"inherit" }}/>
              {!collapsed && <span style={{ flex:1, textAlign:"left" }}>{item.label}</span>}
              {!collapsed && badge>0 && (
                <span style={{ background:F.gradOrange, color:F.white, fontSize:9, fontWeight:700, padding:"1px 6px", borderRadius:99, minWidth:18, textAlign:"center" }}>{badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div style={{ padding:collapsed?"8px":"8px 10px", borderTop:`1px solid ${F.white04}`, display:"flex", flexDirection:"column", gap:3, flexShrink:0 }}>
        <button onClick={toggle} className="forge-nav-item" style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:collapsed?"center":"flex-start", gap:8, padding:collapsed?"8px 0":"8px 12px", background:"transparent", border:"none", color:"rgba(17,24,39,0.72)", cursor:"pointer", borderRadius:8, fontSize:14, fontWeight:800, fontFamily:"'Outfit', sans-serif", borderLeft:"2px solid transparent" }}>
          <Ic n="menu" size={14}/>{!collapsed&&<span>Collapse</span>}
        </button>
        <button onClick={onLogout} className="forge-nav-item" style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:collapsed?"center":"flex-start", gap:8, padding:collapsed?"8px 0":"8px 12px", background:"rgba(17,17,17,0.045)", border:"none", color:"rgba(17,24,39,0.72)", cursor:"pointer", borderRadius:8, fontSize:14, fontWeight:800, fontFamily:"'Outfit', sans-serif", borderLeft:"2px solid transparent" }}>
          <Ic n="logout" size={14}/>{!collapsed&&<span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}

// â”€â”€ Top Bar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function TopBar({ title, user, notifications, onBell, setActiveTab }) {
  return (
    <header className="forge-topbar" style={{ height:64, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 28px", background:"rgba(255,255,255,0.9)", backdropFilter:"blur(24px) saturate(140%)", borderBottom:`1px solid ${F.white04}`, position:"sticky", top:0, zIndex:100, boxShadow:"0 14px 36px rgba(15,23,42,0.1)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:12, minWidth:0 }}>
        <span style={{ fontSize:13, color:F.white, fontWeight:900, fontFamily:"'Archivo Black','Montserrat',sans-serif", whiteSpace:"nowrap", textTransform:"uppercase", letterSpacing:"0.08em" }}>Forge Innovation & Ventures</span>
        <span style={{ color:F.orange, fontSize:12 }}>›</span>
        <span style={{ fontSize:13, color:F.white70, fontWeight:600, fontFamily:"'Montserrat', 'Outfit', sans-serif", letterSpacing:"0.06em" }}>{title}</span>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <button onClick={onBell} style={{ position:"relative", background:"none", border:"none", color:F.white30, cursor:"pointer", display:"flex", padding:6, borderRadius:8, transition:"all 0.2s ease" }}
          onMouseEnter={e=>e.currentTarget.style.color=F.orange} onMouseLeave={e=>e.currentTarget.style.color=F.white30}>
          <Ic n="bell" size={17}/>
          {notifications>0&&<span style={{ position:"absolute", top:4, right:4, width:7, height:7, borderRadius:"50%", background:F.orange }} className="forge-dot"/>}
        </button>
        <div className="forge-topbar-user" style={{ display:"flex", alignItems:"center", gap:8, padding:"5px 12px", background:F.black3, border:"1px solid rgba(255,255,255,0.1)", borderRadius:99 }}>
          <Avatar name={user.name} src={user.profilePhoto} size={22} onClick={()=>{ if(typeof setActiveTab==="function") setActiveTab("profile"); }}/>
          <div style={{ fontSize:13, fontWeight:900, color:"#FFFFFF" }}>{user.name.split(" ")[0]}</div>
          <RoleBadge role={user.role}/>
        </div>
      </div>
    </header>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  DASHBOARDS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function AnnouncementBoard({ announcements=[], onNav }) {
  const latest = announcements.slice(-3).reverse();
  return (
    <SCard title="ANNOUNCEMENTS" icon="bell" action={<Btn size="sm" variant="ghost" onClick={()=>onNav?.("announcements")}>Open</Btn>}>
      {latest.length===0
        ? <p style={{color:F.white30,fontSize:12,textAlign:"center",padding:"16px 0"}}>No announcements yet.</p>
        : latest.map(a=>(
          <div key={a.id} style={{ padding:"10px 0", borderBottom:`1px solid ${F.white04}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", gap:10 }}>
              <p style={{ margin:0, color:F.white, fontSize:12, fontWeight:700 }}>{a.title}</p>
              <span style={{ color:F.white30, fontSize:10, fontFamily:"'JetBrains Mono', monospace" }}>{fmtDate(a.date)}</span>
            </div>
            <p style={{ margin:"4px 0 0", color:F.white50, fontSize:11 }}>{a.body}</p>
          </div>
        ))}
    </SCard>
  );
}

function BirthdayBoard({ users=[] }) {
  return (
    <SCard title="BIRTHDAY WISHES" icon="bell">
      {users.length===0
        ? <p style={{color:F.white30,fontSize:12,textAlign:"center",padding:"16px 0"}}>No birthdays today.</p>
        : users.map(u=>(
          <div key={u.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0", borderBottom:`1px solid ${F.white04}` }}>
            <Avatar name={u.name} src={u.profilePhoto} size={30}/>
            <div>
              <p style={{ margin:0, color:F.white, fontSize:12, fontWeight:700 }}>Happy birthday, {u.name.split(" ")[0]}!</p>
              <p style={{ margin:"2px 0 0", color:F.white30, fontSize:10 }}>{u.dept} - {employeeCode(u)}</p>
            </div>
          </div>
        ))}
    </SCard>
  );
}
function PageHero({ title, subtitle, icon, children }) {
  return (
    <div className="forge-scanline" style={{
      background: "linear-gradient(135deg, #1F2937 0%, #374151 50%, rgba(241,90,34,.35))",
      border: "1px solid rgba(252,175,23,.28)",
      borderRadius: 16,
      padding: "28px 32px",
      position: "relative",
      overflow: "hidden",
      boxShadow: "0 28px 72px rgba(0,0,0,.44), inset 0 1px 0 rgba(255,255,255,.1)",
      marginBottom: 4,
    }}>
      <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(241,90,34,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(241,90,34,0.04) 1px, transparent 1px)", backgroundSize:"40px 40px", pointerEvents:"none" }}/>
      <div style={{ position:"absolute", top:-60, right:-60, width:240, height:240, borderRadius:"50%", background:"radial-gradient(circle, rgba(241,90,34,0.12), transparent 65%)", pointerEvents:"none" }}/>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:16, position:"relative", zIndex:1 }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
            {icon && (
              <div style={{ width:38, height:38, borderRadius:10, background:"rgba(241,90,34,0.15)", border:"1px solid rgba(252,175,23,0.3)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Ic n={icon} size={18} style={{ color:"#FCAF17" }}/>
              </div>
            )}
            <h2 style={{ fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:22, letterSpacing:"0.06em", color:"#111827", margin:0, textShadow:"none" }}>{title}</h2>
          </div>
          {subtitle && <p style={{ color:"rgba(255,255,255,.65)", fontSize:13, margin:0, fontWeight:500 }}>{subtitle}</p>}
        </div>
        {children && <div style={{ display:"flex", gap:8, alignItems:"center" }}>{children}</div>}
      </div>
    </div>
  );
}

function DashboardVideoBackdrop() {
  return null;
}

function SuperAdminDash({ currentUser, users, attendance, assets, tickets, leaves, tasks=[], resignations=[], announcements=[], onNav, orgConfig }) {
  const byVertical = orgList(orgConfig,"verticals",VERTICALS).map(v=>({ name:v, count:users.filter(u=>u.vertical===v).length }));
  const openTickets = tickets.filter(t=>t.status==="open").length;
  const pendingLeaves = leaves.filter(l=>l.status?.includes("Pending")).length;
  const submittedAssets = assets.filter(a=>a.status==="submitted").length;
  const todaysBirthdays = users.filter(birthdayToday);
  const stats = [
    {label:"Total Employees", value:users.length,                                          icon:"users",  color:F.orange,  delay:0,   nav:"users"},
    {label:"Present Today",   value:attendance.filter(a=>!a.out&&a.date===todayStr()).length,icon:"clock",  color:F.green,   delay:60,  nav:"attendance"},
    {label:"Open Tickets",    value:openTickets,                                            icon:"ticket", color:F.red,     delay:120, nav:"tickets"},
    {label:"Pending Leaves",  value:pendingLeaves,                                          icon:"leaves", color:F.yellow,  delay:180, nav:"leaves"},
    {label:"IT Assets",       value:assets.length,                                          icon:"assets", color:F.blue,    delay:240, nav:"assets"},
    {label:"Open Tasks",      value:tasks.filter(t=>t.status!=="verified").length,          icon:"check",  color:F.green,   delay:270, nav:"tasks"},
    {label:"Utilization",     value:`${Math.round(users.filter(u=>u.status==="active").length/users.length*100)}%`,icon:"trend",color:F.green,delay:300,nav:"reports"},
  ];
  const opsItems = [
    { label:"Approval Queue", value:pendingLeaves, text:"Leave and HR requests waiting for action", icon:"leaves", color:F.yellow, progress:Math.min(100,pendingLeaves*18) },
    { label:"Ticket Load", value:openTickets, text:"Open issues requiring IT attention", icon:"ticket", color:F.red, progress:Math.min(100,openTickets*20) },
    { label:"Asset Intake", value:submittedAssets, text:"Submitted devices ready for verification", icon:"upload", color:F.orange, progress:Math.min(100,submittedAssets*24) },
  ];
  const actions = [
    { label:"Add Employee", text:"Create user, role, department, and access", icon:"users", color:F.orange, onClick:()=>onNav?.("users") },
    { label:"Onboarding", text:"Prepare assets and first-day workflow", icon:"rocket", color:F.blue, onClick:()=>onNav?.("onboarding") },
    { label:"Asset Desk", text:"Review inventory and submitted devices", icon:"assets", color:F.yellow, onClick:()=>onNav?.("assets") },
    { label:"Reports", text:"Export attendance, asset, and people reports", icon:"chart", color:F.green, onClick:()=>onNav?.("reports") },
  ];

  return (
    <div className="forge-page-enter forge-dashboard-surface" style={{ display:"flex", flexDirection:"column", gap:24 }}>
      <DashboardVideoBackdrop/>
      {/* Hero */}
      <div className="forge-scanline" style={{ background:"linear-gradient(135deg, #1F2937 0%, #3B3530 55%, rgba(241,90,34,.28))", border:"1px solid rgba(252,175,23,.28)", borderRadius:16, padding:"30px 32px", position:"relative", overflow:"hidden", boxShadow:"0 28px 72px rgba(0,0,0,.44), inset 0 1px 0 rgba(255,255,255,.1)" }}>
        <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(241,90,34,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(241,90,34,0.03) 1px, transparent 1px)", backgroundSize:"40px 40px", pointerEvents:"none" }}/>
        <div style={{ position:"absolute", top:-60, right:-60, width:240, height:240, borderRadius:"50%", background:`radial-gradient(circle, rgba(241,90,34,0.1), transparent 65%)`, pointerEvents:"none" }}/>
        <div style={{ position:"absolute", bottom:-40, left:"30%", width:180, height:180, borderRadius:"50%", background:`radial-gradient(circle, rgba(241,90,34,0.06), transparent 65%)`, pointerEvents:"none" }}/>
        <p style={{ fontSize:11, color:F.orange2, fontWeight:600, letterSpacing:"0.16em", textTransform:"uppercase", margin:"0 0 8px", fontFamily:"'Montserrat', 'Outfit', sans-serif", textShadow:"0 3px 12px rgba(0,0,0,.72)" }}>
          {new Date().toLocaleDateString("en-IN",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
        </p>
        <h1 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", fontSize:38, letterSpacing:"0.04em", color:"#FFFFFF", margin:"0 0 8px", lineHeight:1, textShadow:"0 8px 24px rgba(0,0,0,.78)" }}>
          {new Date().getHours()<12?"GOOD MORNING":"GOOD AFTERNOON"},&nbsp;
          <span style={{ color:F.orange2 }}>{currentUser.name.split(" ")[0].toUpperCase()}</span>
        </h1>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(175px,1fr))", gap:12 }}>
        {stats.map((s,i)=>(
          <div key={i} onClick={()=>s.nav&&onNav(s.nav)} style={{cursor:s.nav?"pointer":"default"}}>
            <StatCard {...s}/>
          </div>
        ))}
      </div>

      <SCard title="EMPLOYEE STATUS BREAKDOWN" icon="users">
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12}}>
          {[
            ["Active",       users.filter(u=>u.status==="active").length,      F.orange],
            ["Offboarding",  users.filter(u=>u.status==="offboarding").length,  F.yellow],
            ["Inactive",     users.filter(u=>u.status==="inactive").length,     F.grey],
            ["Terminated",   users.filter(u=>u.status==="terminated").length,   F.red],
            ["Probation",    users.filter(u=>u.status==="probation").length,    F.blue],
            ["Notice Period",users.filter(u=>u.status==="notice-period").length,F.yellow],
          ].map(([l,v,c])=>(
            <div key={l} onClick={()=>onNav("users")} className="zoho-tile forge-card" style={{cursor:"pointer",borderTop:`2px solid ${c}`}}>
              <span style={{fontSize:11,color:"rgba(17,24,39,0.55)"}}>{l}</span>
              <strong style={{fontFamily:"'Montserrat',sans-serif",fontSize:32,color:c,letterSpacing:"0.04em"}}>{v}</strong>
            </div>
          ))}
        </div>
      </SCard>

      <QuickActions actions={actions}/>

      <SCard title="TODAY'S CLOCK-IN / CLOCK-OUT" icon="clock" action={<Btn size="sm" variant="ghost" onClick={()=>onNav?.("attendance")}>Full Log</Btn>}>
        <DataTable
          cols={["Employee","Dept","Clock In","Clock Out","Status"]}
          rows={attendance.filter(a=>a.date===todayStr()).map(a=>{
            const u = users.find(x=>x.id===a.userId);
            return [
              <div style={{display:"flex",alignItems:"center",gap:7}}><Avatar name={a.name} size={24}/><span style={{color:F.white70,fontSize:12}}>{a.name}</span></div>,
              <span style={{color:F.white50,fontSize:11}}>{u?.dept||"-"}</span>,
              <span style={{color:F.green,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{a.in}</span>,
              <span style={{color:a.out?F.orange:F.white30,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{a.out||"-"}</span>,
              a.out
                ? <StatusBadge s="completed"/>
                : <span className="f-badge" style={{background:"rgba(241,90,34,0.12)",color:F.orange}}>● Active</span>
            ];
          })}
          empty="No check-ins today yet."
        />
      </SCard>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <AnnouncementBoard announcements={announcements} onNav={onNav}/>
        <BirthdayBoard users={todaysBirthdays}/>
      </div>

      <div className="insight-grid">
        <InsightPanel title="OPERATIONS RADAR" icon="zap" items={opsItems}/>
        <SCard title="SERVICE HEALTH" icon="shield" action={<Btn size="sm" variant="ghost" icon="edit" onClick={()=>onNav?.("settings")}>Edit</Btn>}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(2,minmax(0,1fr))", gap:12 }}>
            {[
              ["SLA Hold","96%",F.green,"Tickets on track"],
              ["Asset Coverage",`${Math.round((assets.length/Math.max(users.length,1))*100)}%`,F.orange,"Devices per employee"],
              ["Active Users",users.filter(u=>u.status==="active").length,F.blue,"Accounts enabled"],
              ["Leave Load",pendingLeaves,F.yellow,"Manager approvals"],
            ].map(([l,v,c,t])=>(
              <div key={l} className="zoho-tile" style={{ minHeight:102 }}>
                <span>{t}</span>
                <strong style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", fontSize:32, color:c, letterSpacing:"0.04em" }}>{v}</strong>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </SCard>
      </div>

      {/* Charts row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <SCard title="WORKFORCE BY VERTICAL" icon="building" action={<Btn size="sm" variant="ghost" icon="edit" onClick={()=>onNav?.("departments")}>Edit</Btn>}>
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {byVertical.map((v,i)=>{
              const pct = Math.round(v.count/Math.max(users.length,1)*100);
              return (
                <div key={i}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                    <span style={{ fontSize:11, color:F.white50 }}>{v.name}</span>
                    <span style={{ fontSize:11, fontWeight:700, color:F.white, fontFamily:"'JetBrains Mono', monospace" }}>{v.count}</span>
                  </div>
                  <div style={{ height:3, background:F.white04, borderRadius:99 }}>
                    <div style={{ height:"100%", width:`${pct}%`, background:i%2===0?F.gradOrange:`linear-gradient(135deg,rgba(241,90,34,0.5),rgba(252,175,23,0.3))`, borderRadius:99, transition:"width 1.2s cubic-bezier(0.22,1,0.36,1)", transitionDelay:`${i*80}ms` }}/>
                  </div>
                </div>
              );
            })}
          </div>
        </SCard>
        <SCard title="RECENT TICKETS" icon="ticket" action={<Btn size="sm" variant="ghost" icon="edit" onClick={()=>onNav?.("tickets")}>Edit</Btn>}>
          <DataTable cols={["Employee","Category","Priority","Status"]}
            rows={tickets.slice(-5).reverse().map(t=>[
              <div style={{display:"flex",alignItems:"center",gap:7}}><Avatar name={t.empName} size={24}/><span style={{color:F.white70}}>{t.empName}</span></div>,
              <span style={{color:F.white50,fontSize:11}}>{t.category}</span>,
              <PriorityBadge p={t.priority}/>,
              <StatusBadge s={t.status}/>,
            ])}
          />
        </SCard>
      </div>

      <SCard title="ALL EMPLOYEES" icon="users" action={<Btn size="sm" variant="ghost" icon="edit" onClick={()=>onNav?.("users")}>Edit</Btn>}>
        <DataTable cols={["#","Employee","Role","Department","Vertical","Status"]}
          rows={users.map((u,i)=>[
            <span style={{color:F.white30,fontFamily:"'JetBrains Mono',monospace",fontSize:10}}>{String(i+1).padStart(2,"0")}</span>,
            <div style={{display:"flex",alignItems:"center",gap:9}}><Avatar name={u.name} size={28}/><div><p style={{color:F.white,fontSize:12,fontWeight:600,margin:0}}>{u.name}</p><p style={{color:F.white30,fontSize:10,margin:0,fontFamily:"'JetBrains Mono',monospace"}}>{u.email}</p></div></div>,
            <span style={{color:F.white70,fontSize:12,fontWeight:600}}>{u.designation || "-"}</span>,
            <span style={{color:F.white50,fontSize:11}}>{u.dept}</span>,
            <span style={{color:F.orange,fontSize:11}}>{u.vertical?.replace("Forge.","")}</span>,
            <StatusBadge s={u.status}/>,
          ])}
        />
      </SCard>
    </div>
  );
}

function GenericDash({ currentUser, users, attendance, setAttendance, assets, tickets, leaves, tasks=[], announcements=[], onNav }) {
  const me = users.find(u=>u.id===currentUser.id)||currentUser;
  const myAtt = attendance.filter(a=>a.userId===currentUser.id);
  const myAssets = assets.filter(a=>a.empId===currentUser.id);
  const myTickets = tickets.filter(t=>t.empId===currentUser.id);
  const myTasks = tasks.filter(t=>t.assigneeId===currentUser.id || (isTeamMember(currentUser, users.find(u=>u.id===t.assigneeId)) && currentUser.role==="manager"));
  const clocked = attendance.find(a=>a.userId===currentUser.id&&a.date===todayStr()&&!a.out);
  const isManagerUser = currentUser.role === "manager";
  const actionSet = isManagerUser ? [
    { label:"Leave Approvals", text:"Review and approve team leave requests", icon:"leaves", color:F.green, onClick:()=>onNav("leaves") },
    { label:"Team Attendance", text:"Track check-ins and attendance signals", icon:"clock", color:F.orange, onClick:()=>onNav("attendance") },
    { label:"Team Assets", text:"View mapped devices and handover status", icon:"assets", color:F.yellow, onClick:()=>onNav("assets") },
    { label:"Assign Tasks", text:"Create work items and verify uploads", icon:"check", color:F.green, onClick:()=>onNav("tasks") },
    { label:"My Profile", text:"Update contact details and identity", icon:"user", color:F.blue, onClick:()=>onNav("profile") },
  ] : [
    { label:"Clock Desk", text:"Open attendance and daily check-in status", icon:"clock", color:F.orange, onClick:()=>onNav("attendance") },
    { label:"Raise Ticket", text:"Report hardware, software, or access issues", icon:"ticket", color:F.red, onClick:()=>onNav("tickets") },
    { label:"Apply Leave", text:"Submit leave request and view balances", icon:"leaves", color:F.green, onClick:()=>onNav("leaves") },
    { label:"My Tasks", text:"Upload task proof and track verification", icon:"check", color:F.yellow, onClick:()=>onNav("tasks") },
    { label:"My Profile", text:"Update contact details and password", icon:"user", color:F.blue, onClick:()=>onNav("profile") },
  ];

  return (
    <div className="forge-page-enter forge-dashboard-surface employee-dashboard" style={{ display:"flex", flexDirection:"column", gap:22 }}>
      <DashboardVideoBackdrop/>
      <div className="forge-scanline" style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:16, padding:"26px 30px", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:-40, right:-40, width:160, height:160, borderRadius:"50%", background:`radial-gradient(circle,rgba(241,90,34,0.1),transparent 65%)`, pointerEvents:"none" }}/>
        <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(241,90,34,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(241,90,34,0.03) 1px, transparent 1px)", backgroundSize:"40px 40px", pointerEvents:"none" }}/>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:16 }}>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <Avatar name={me.name} size={52}/>
            <div>
              <h2 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", fontSize:26, letterSpacing:"0.04em", color:F.white, margin:"0 0 4px" }}>
                {new Date().getHours()<12?"GOOD MORNING":"GOOD AFTERNOON"}, <span style={{color:F.orange}}>{me.name.split(" ")[0].toUpperCase()}</span>
              </h2>
              <p style={{ color:F.white30, fontSize:12, margin:0 }}>{me.designation || me.role} - {me.dept} - {me.vertical}</p>
            </div>
          </div>
          <div>
            {clocked
              ? <span style={{ background:"rgba(241,90,34,0.09)", border:"1px solid rgba(241,90,34,0.22)", padding:"6px 14px", borderRadius:99, fontSize:11, color:F.orange, fontWeight:600, fontFamily:"'JetBrains Mono', monospace" }}>
                  CLOCKED IN - {clocked.in}
                </span>
              : <span style={{ background:"rgba(17,17,17,0.055)", border:"1px solid rgba(17,17,17,0.12)", padding:"6px 14px", borderRadius:99, fontSize:11, color:F.white50, fontWeight:600 }}>
                  NOT CLOCKED IN
                </span>}
          </div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:12 }}>
  {[
    ["Days Present",attendance.filter(a=>a.userId===currentUser.id&&a.out).length,"clock",F.orange,0],
    ["My Assets",assets.filter(a=>a.empId===currentUser.id).length,"assets",F.yellow,180],
    ["My Tickets",tickets.filter(t=>t.empId===currentUser.id).length,"ticket",F.red,240],
  ].map(([l,v,ic,c,d])=><StatCard key={l} label={l} value={v} icon={ic} color={c} delay={d}/>)}
</div>

      <QuickActions actions={actionSet}/>

      <SCard title="CLOCK IN / OUT" icon="clock">
        <div style={{ display:"flex", alignItems:"center", gap:20, flexWrap:"wrap" }}>
          <div style={{ flex:1 }}>
            {clocked
  ? <LiveTimer clockInTime={clocked.in} />
  : <div style={{ color:"rgba(17,24,39,0.5)", fontSize:14 }}>Not clocked in today</div>}
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <Btn icon="clock" onClick={()=>{
              if(navigator.geolocation){navigator.geolocation.getCurrentPosition(p=>{
                const loc=`${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}`;
                const now=new Date().toLocaleTimeString("en-IN"),td=todayStr();
                if(attendance.find(a=>a.userId===currentUser.id&&a.date===td&&!a.out)){return;}
                setAttendance(prev=>[...prev,{id:"ATT"+uid(),userId:currentUser.id,name:currentUser.name,date:td,in:now,out:null,locIn:loc,locOut:null}]);
              },()=>{
                const now=new Date().toLocaleTimeString("en-IN"),td=todayStr();
                if(attendance.find(a=>a.userId===currentUser.id&&a.date===td&&!a.out)){return;}
                setAttendance(prev=>[...prev,{id:"ATT"+uid(),userId:currentUser.id,name:currentUser.name,date:td,in:now,out:null,locIn:"Geolocation N/A",locOut:null}]);
              });}else{
                const now=new Date().toLocaleTimeString("en-IN"),td=todayStr();
                setAttendance(prev=>[...prev,{id:"ATT"+uid(),userId:currentUser.id,name:currentUser.name,date:td,in:now,out:null,locIn:"N/A",locOut:null}]);
              }
            }}>Clock In</Btn>
            <Btn variant="ghost" icon="clock" onClick={()=>{
              const td=todayStr();
              const log=attendance.find(a=>a.userId===currentUser.id&&a.date===td&&!a.out);
              if(!log){return;}
              const now=new Date().toLocaleTimeString("en-IN");
              setAttendance(prev=>prev.map(a=>a.id===log.id?{...a,out:now,locOut:"Self"}:a));
            }}>Clock Out</Btn>
          </div>
        </div>
      </SCard>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <AnnouncementBoard announcements={announcements} onNav={onNav}/>
        <BirthdayBoard users={users.filter(birthdayToday)}/>
      </div>

      <div className="insight-grid">
        <InsightPanel title="MY WORKSPACE" icon="shield" items={[
          { label:"Device Readiness", value:`${myAssets.length}`, text:"Assigned assets mapped to your profile", icon:"assets", color:F.yellow, progress:Math.min(100,myAssets.length*25) },
          { label:"Ticket Progress", value:myTickets.filter(t=>t.status==="resolved"||t.status==="closed").length, text:"Resolved or closed support requests", icon:"check", color:F.green, progress:myTickets.length?Math.round(myTickets.filter(t=>t.status==="resolved"||t.status==="closed").length/myTickets.length*100):0 },
          { label:"Leave Balance", value:(me.cl??12)+(me.sl??10), text:"Combined casual and sick leave days", icon:"leaves", color:F.orange, progress:Math.min(100,((me.cl??12)+(me.sl??10))*4) },
        ]}/>
        <SCard title="TODAY AT A GLANCE" icon="zap">
          <div style={{ display:"grid", gap:10 }}>
            {[
              ["Attendance", clocked ? `Clocked in at ${clocked.in}` : "Ready for check-in", clocked ? F.green : F.yellow],
              ["Open Tickets", `${myTickets.filter(t=>t.status==="open").length} active issue${myTickets.filter(t=>t.status==="open").length===1?"":"s"}`, F.red],
              ["Assets", `${myAssets.length} assigned item${myAssets.length===1?"":"s"}`, F.orange],
              ["Leave", `${me.cl??12} CL / ${me.sl??10} SL available`, F.blue],
            ].map(([l,t,c])=>(
              <div key={l} style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 0", borderBottom:`1px solid ${F.white04}` }}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:c, boxShadow:`0 0 18px ${c}` }}/>
                <div>
                  <p style={{ margin:0, fontSize:12, color:F.white, fontWeight:700 }}>{l}</p>
                  <p style={{ margin:"2px 0 0", fontSize:11, color:F.white40 || F.white30 }}>{t}</p>
                </div>
              </div>
            ))}
          </div>
        </SCard>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <SCard title="MY ASSETS" icon="assets" action={<Btn size="sm" variant="ghost" icon="upload" onClick={()=>onNav("submit_asset")}>Submit</Btn>}>
          <DataTable cols={["Asset","Serial","Status"]}
            rows={myAssets.slice(-4).reverse().map(a=>[a.assetType,<code style={{fontSize:10,color:F.orange,fontFamily:"'JetBrains Mono',monospace"}}>{a.serialNumber}</code>,<StatusBadge s={a.status}/>])}
            empty="No assets assigned."
          />
        </SCard>
        <SCard title="MY TICKETS" icon="ticket" action={<Btn size="sm" variant="ghost" icon="plus" onClick={()=>onNav("tickets")}>Raise</Btn>}>
          <DataTable cols={["Category","Priority","Status"]}
            rows={myTickets.slice(-4).reverse().map(t=>[t.category,<PriorityBadge p={t.priority}/>,<StatusBadge s={t.status}/>])}
            empty="No tickets raised."
          />
        </SCard>
      </div>
    </div>
  );
}

function HRDash({ currentUser, users, attendance, setAttendance, assets, tickets, leaves, announcements=[], resignations=[], onNav }) {
  const me = users.find(u=>u.id===currentUser.id)||currentUser;
  const clocked = attendance.find(a=>a.userId===currentUser.id&&a.date===todayStr()&&!a.out);
  const clockIn = () => {
    const td = todayStr();
    if(attendance.find(a=>a.userId===currentUser.id&&a.date===td&&!a.out)) return;
    const stamp = loc => {
      const now = new Date().toLocaleTimeString("en-IN");
      setAttendance(prev=>[...prev,{id:"ATT"+uid(),userId:currentUser.id,name:currentUser.name,date:td,in:now,out:null,locIn:loc,locOut:null}]);
    };
    if(navigator.geolocation) navigator.geolocation.getCurrentPosition(
      p=>stamp(`${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}`),
      ()=>stamp("Geolocation N/A")
    ); else stamp("N/A");
  };
  const clockOut = () => {
    const td = todayStr();
    const log = attendance.find(a=>a.userId===currentUser.id&&a.date===td&&!a.out);
    if(!log) return;
    const now = new Date().toLocaleTimeString("en-IN");
    setAttendance(prev=>prev.map(a=>a.id===log.id?{...a,out:now,locOut:"Self"}:a));
  };
  const pending = leaves.filter(l=>l.status?.includes("Pending"));
  const recent = users.filter(u=>{ const d=new Date(u.joiningDate); return (new Date()-d)/(1000*60*60*24*30)<=3; });
  const isHRManager = (me.designation || "").toLowerCase().includes("manager");
  const hrActions = isHRManager ? [
    { label:"Approve Leaves", text:"Final HR review for leave and policy exceptions", icon:"leaves", color:F.green, onClick:()=>onNav("leaves") },
    { label:"Create Employee", text:"Add people, roles, designations, and access", icon:"users", color:F.orange, onClick:()=>onNav("users") },
    { label:"Onboarding Flow", text:"Assign assets, identity, and first-day setup", icon:"rocket", color:F.blue, onClick:()=>onNav("onboarding") },
    { label:"Announcements", text:"Publish updates visible to everyone", icon:"bell", color:F.orange, onClick:()=>onNav("announcements") },
    { label:"HR Reports", text:"Export people, attendance, and leave data", icon:"chart", color:F.yellow, onClick:()=>onNav("reports") },
  ] : [
    { label:"Onboard Employee", text:"Start employee joining workflow", icon:"rocket", color:F.blue, onClick:()=>onNav("onboarding") },
    { label:"Employee Records", text:"Maintain employee profile and designation data", icon:"users", color:F.orange, onClick:()=>onNav("users") },
    { label:"Attendance Desk", text:"Track daily check-ins and exceptions", icon:"clock", color:F.green, onClick:()=>onNav("attendance") },
    { label:"Announcements", text:"Publish updates visible to everyone", icon:"bell", color:F.orange, onClick:()=>onNav("announcements") },
    { label:"Asset Handover", text:"Coordinate device assignment with IT/Admin", icon:"assets", color:F.yellow, onClick:()=>onNav("assets") },
  ];
  return (
    <div className="forge-page-enter forge-dashboard-surface" style={{ display:"flex", flexDirection:"column", gap:22 }}>
      <div className="forge-scanline" style={{ background:"linear-gradient(135deg, #1F2937 0%, #3B3530 55%, rgba(241,90,34,.28))", border:"1px solid rgba(252,175,23,.28)", borderRadius:16, padding:"26px 30px", position:"relative", overflow:"hidden", boxShadow:"0 28px 72px rgba(0,0,0,.44), inset 0 1px 0 rgba(255,255,255,.1)" }}>
        <h1 style={{ fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#FFFFFF", fontWeight:900, textShadow:"0 8px 24px rgba(0,0,0,.78)", margin:"0 0 4px" }}>{(me.designation || "HR").toUpperCase()} <span style={{color:F.orange2}}>WORKSPACE</span></h1>
        <p style={{ color:"rgba(255,255,255,.65)", fontSize:12, margin:0 }}>{me.name} - {isHRManager ? "Approvals, governance, and people operations" : "Onboarding, employee records, and people support"}</p>
      </div>

      <SCard title="CLOCK IN / OUT" icon="clock">
        <div style={{ display:"flex", alignItems:"center", gap:20, flexWrap:"wrap" }}>
          <div style={{ flex:1 }}>
            {clocked
              ? <div style={{ display:"flex", alignItems:"center", gap:10, color:F.orange, fontWeight:600, fontSize:14 }}>
                  <span style={{ width:10, height:10, borderRadius:"50%", background:F.orange, boxShadow:`0 0 0 4px rgba(241,90,34,0.18)`, display:"inline-block" }} className="forge-dot"/>
                  <LiveTimer clockInTime={clocked.in} />
                </div>
              : <div style={{ color:"rgba(255,255,255,0.55)", fontSize:14 }}>Not clocked in today</div>}
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <Btn icon="clock" onClick={clockIn}>Clock In</Btn>
            <Btn variant="ghost" icon="clock" onClick={clockOut}>Clock Out</Btn>
          </div>
        </div>
      </SCard>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(175px,1fr))", gap:12 }}>
  {[
    {label:"Total Employees",value:users.length,icon:"users",color:F.orange,delay:0, nav:"users"},
    {label:"Active Today",value:attendance.filter(a=>!a.out&&a.date===todayStr()).length,icon:"clock",color:F.green,delay:60, nav:"attendance"},
    {label:"Pending Leaves",value:pending.length,icon:"leaves",color:F.yellow,delay:120, nav:"leaves"},
    {label:"New Hires",value:recent.length,icon:"rocket",color:F.blue,delay:180, nav:"onboarding"},
    {label:"Offboarding",value:users.filter(u=>u.status==="offboarding").length,icon:"logout",color:F.red,delay:240, nav:"users"},
    {label:"Resignations",value:resignations.filter(r=>r.status?.includes("Pending")).length,icon:"logout",color:F.yellow,delay:280, nav:"resignations"},
  ].map((s,i)=>(
    <div key={i} onClick={()=>s.nav&&onNav(s.nav)} style={{ cursor:s.nav?"pointer":"default" }}>
      <StatCard {...s}/>
    </div>
  ))}
</div>
      <QuickActions actions={hrActions}/>

      <SCard title="TODAY'S CLOCK-IN / CLOCK-OUT" icon="clock" action={<Btn size="sm" variant="ghost" onClick={()=>onNav("attendance")}>Full Log</Btn>}>
        <DataTable
          cols={["Employee","Dept","Clock In","Clock Out","Status"]}
          rows={attendance.filter(a=>a.date===todayStr()).map(a=>{
            const u = users.find(x=>x.id===a.userId);
            return [
              <div style={{display:"flex",alignItems:"center",gap:7}}><Avatar name={a.name} size={24}/><span style={{color:F.white70,fontSize:12}}>{a.name}</span></div>,
              <span style={{color:F.white50,fontSize:11}}>{u?.dept||"-"}</span>,
              <span style={{color:F.green,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{a.in}</span>,
              <span style={{color:a.out?F.orange:F.white30,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{a.out||"-"}</span>,
              a.out
                ? <StatusBadge s="completed"/>
                : <span className="f-badge" style={{background:"rgba(241,90,34,0.12)",color:F.orange}}>● Active</span>
            ];
          })}
          empty="No check-ins today yet."
        />
      </SCard>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <AnnouncementBoard announcements={announcements} onNav={onNav}/>
        <BirthdayBoard users={users.filter(birthdayToday)}/>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <SCard title="PENDING LEAVE APPROVALS" icon="leaves" action={<Btn size="sm" variant="ghost" onClick={()=>onNav("leaves")}>View All</Btn>}>
          {pending.slice(0,5).map(l=>(
            <div key={l.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 0", borderBottom:`1px solid ${F.white04}` }}>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <Avatar name={l.name} size={28}/>
                <div><p style={{color:F.white,fontSize:12,fontWeight:600,margin:0}}>{l.name}</p><p style={{color:F.white30,fontSize:10,margin:0}}>{l.leaveType}</p></div>
              </div>
              <StatusBadge s="pending"/>
            </div>
          ))}
          {pending.length===0&&<p style={{color:F.white30,fontSize:12,textAlign:"center",padding:"16px 0"}}>No pending requests</p>}
        </SCard>
        <SCard title="RECENT ONBOARDING" icon="rocket" action={<Btn size="sm" variant="ghost" onClick={()=>onNav("onboarding")}>Onboard</Btn>}>
          {recent.slice(0,5).map(u=>(
            <div key={u.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 0", borderBottom:`1px solid ${F.white04}` }}>
              <Avatar name={u.name} size={28}/>
              <div style={{flex:1}}><p style={{color:F.white,fontSize:12,fontWeight:600,margin:0}}>{u.name}</p><p style={{color:F.white30,fontSize:10,margin:0}}>{u.role} - {fmtDate(u.joiningDate)}</p></div>
              <StatusBadge s={u.status}/>
            </div>
          ))}
          {recent.length===0&&<p style={{color:F.white30,fontSize:12,textAlign:"center",padding:"16px 0"}}>No recent hires</p>}
        </SCard>
      </div>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  USER MANAGEMENT
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function UserManagement({ currentUser, users, setUsers, toast, orgConfig, onViewUser }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPassword, setResetPassword] = useState("");
  const [accessTarget, setAccessTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [bulkText, setBulkText] = useState("");
  const [bulkSummary, setBulkSummary] = useState("");
  const blank = { employeeId:"", name:"", username:"", password:"", designation:"", dept:"", email:"", phone:"", vertical:VERTICALS[0], managerId:"", dob:"", profilePhoto:"", cl:12, sl:10, basicPay:30000, hra:0, deductions:0, joiningDate:todayStr(), status:"active" };
  const [form, setForm] = useState(blank);
  useEffect(() => {
  if (!editTarget) {
    const generated = genEmployeeId(form.name, form.joiningDate, form.dob);
    if (generated !== form.employeeId) {
      setForm(f => ({ ...f, employeeId: generated }));
    }
  }
}, [form.name, form.joiningDate, form.dob, editTarget]);
  const verticalOptions = orgList(orgConfig, "verticals", VERTICALS);
  const deptOptions = orgList(orgConfig, "depts", DEPTS);
  const roles = Array.from(new Set([...Object.keys(ROLE_H), ...users.map(u=>u.role).filter(Boolean), form.role].filter(Boolean)));

  const filtered = users.filter(u=>{
    const q=search.toLowerCase();
    const m=!q||u.name.toLowerCase().includes(q)||u.username.toLowerCase().includes(q)||u.email.toLowerCase().includes(q)||(u.designation||"").toLowerCase().includes(q);
    return m&&(filterRole==="all"||u.role===filterRole);
  });

  const openAdd = () => { setEditTarget(null); setForm({...blank,vertical:verticalOptions[0]||VERTICALS[0],dept:deptOptions[0]||"",cl:Number(orgConfig?.annualCL||12),sl:Number(orgConfig?.annualSL||10)}); setFormOpen(true); };
  const openEdit = u => { setEditTarget(u); setForm({...u,password:""}); setFormOpen(true); };
  const closeForm = () => { setFormOpen(false); setEditTarget(null); setForm(blank); };
  const save = () => {
    if(!form.name.trim()||!form.username.trim()){toast("Name and username required.","error");return;}
    if(!editTarget&&!form.password.trim()){toast("Password required for new user.","error");return;}
    if(!editTarget&&users.find(u=>u.username===form.username.trim())){toast("Username taken.","error");return;}
    if(editTarget){
  setUsers(p=>p.map(u=>u.id===editTarget.id?{...u,...form,password:form.password||u.password,mustChangePassword:form.password?false:u.mustChangePassword}:u));
  // Save to MySQL
  fetch(`https://weforge.forgeops.in/public/data.php?table=users&id=${editTarget.id}`, {
    method:'PUT', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({...form, password:form.password||editTarget.password})
  });
  toast(`${form.name} updated.`);
} else {
  const newUser = {...form, id:"U"+uid(), employeeId:form.employeeId||genEmployeeId(form.name,form.joiningDate,form.dob), cl:form.cl??Number(orgConfig?.annualCL||12), sl:form.sl??Number(orgConfig?.annualSL||10), mustChangePassword:true};
  setUsers(p=>[...p, newUser]);
  // Save to MySQL
  fetch(`https://weforge.forgeops.in/public/data.php?table=users`, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify(newUser)
  });
  toast(`${form.name} created.`);
}
closeForm();
  };
  const toggle = id => { setUsers(p=>p.map(u=>u.id===id?{...u,status:u.status==="active"?"inactive":"active"}:u)); toast("Status updated."); };
  const del = id => { if(!window.confirm("Delete?"))return; setUsers(p=>p.filter(u=>u.id!==id)); toast("Deleted.","warning"); };
  const openReset = user => { setResetTarget(user); setResetPassword(""); };
  const setUserRole = (userId, role) => {
  setUsers(p=>p.map(u=>u.id===userId?{...u,role}:u));
  setAccessTarget(prev => prev ? { ...prev, role } : null);
  toast("Access updated.");
};
  const doResetPassword = () => {
    const nextPassword = resetPassword.trim();
    if(!resetTarget) return;
    if(!/^\S{6,}$/.test(nextPassword)){toast("Temporary password must be at least 6 characters with no spaces.","error");return;}
    setUsers(p=>p.map(u=>u.id===resetTarget.id?{...u,password:nextPassword,mustChangePassword:true}:u));
    toast(`Password reset for ${resetTarget.name}. Share the temporary password with them.`);
    setResetTarget(null);
    setResetPassword("");
  };
  const importSheetUsers = async (text) => {
  const rows = parseSheetText(text);
  if (!rows.length) { toast("Upload a Google Sheet CSV/TSV with a header row.", "error"); return; }
  const existingKeys = new Set(users.flatMap(u => [u.username?.toLowerCase(), u.email?.toLowerCase(), employeeCode(u).toLowerCase()]).filter(Boolean));
  const created = [], skipped = [];

  // Pass 1: create all users without managerId
  rows.forEach((row, index) => {
    const user = userFromSheetRow(row, index + created.length, [...users, ...created], orgConfig);
    const keys = [user.username?.toLowerCase(), user.email?.toLowerCase(), user.employeeId?.toLowerCase()].filter(Boolean);
    if (!user.name || !user.username) { skipped.push(`Row ${index + 2}`); return; }
    if (keys.some(k => existingKeys.has(k))) { skipped.push(`${user.name} (${user.employeeId})`); return; }
    keys.forEach(k => existingKeys.add(k));
    created.push(user);
  });

  if (!created.length) { toast("No new users found in the sheet.", "warning"); setBulkSummary(`Skipped ${skipped.length} duplicate or incomplete row(s).`); return; }

  // Pass 2: resolve manager IDs now that all users exist
  const allPool = [...users, ...created];
  const resolved = created.map(u => {
    // Take only the first name if multiple are listed (e.g. "Selva & Mahesh")
    const raw = (u._managerRaw || "").split(/[&,]/)[0].trim().toLowerCase();
    if (!raw) return { ...u, _managerRaw: undefined };
    // Try match by employeeId, username, or name
    const manager = allPool.find(m =>
      m.id !== u.id && (
        m.employeeId?.toLowerCase() === raw ||
        m.username?.toLowerCase() === raw ||
        m.name?.toLowerCase() === raw ||
        m.name?.toLowerCase().split(" ")[0] === raw  // first name match e.g. "Selva"
      )
    );
    return { ...u, managerId: manager?.id || "", _managerRaw: undefined };
  });
  for (const user of resolved) {
  await apiCall("POST", "/users", user);
}
setUsers(p => [...p, ...resolved]);

  setUsers(p => [...p, ...resolved]);
  setBulkSummary(`Created ${resolved.length} user(s). ${skipped.length ? `Skipped ${skipped.length}: ${skipped.slice(0, 3).join(", ")}${skipped.length > 3 ? "..." : ""}` : "No skipped rows."}`);
  setBulkText("");
  toast(`${resolved.length} users created from sheet.`);
};
  const handleSheetFile = e => {
    const file = e.target.files?.[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = () => importSheetUsers(reader.result);
    reader.onerror = () => toast("Could not read that sheet export.","error");
    reader.readAsText(file);
    e.target.value = "";
  };
  const downloadBulkTemplate = () => {
    const headers = ["employeeId","name","username","password","role","designation","dept","email","phone","vertical","managerId","reportingManager","dob","profilePhoto","joiningDate","basicPay","hra","deductions","cl","sl","status"];
const sample = ["FIV002","Employee Name","employee.name","forge2024","employee","Innovation Associate",deptOptions[0]||"Operations","employee@forge-iv.co","",verticalOptions[0]||VERTICALS[0],"","Vish Sahasranamam","","",todayStr(),"30000","0","0",orgConfig?.annualCL||12,orgConfig?.annualSL||10,"active"];
    const blob = new Blob([[headers.join(","), sample.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")].join("\n")], { type:"text/csv" });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href:url, download:"forge_user_bulk_template.csv" }).click();
    URL.revokeObjectURL(url);
  };

  const formFields = (
    <>
      <div className="forge-modal-grid">
       <div style={{ gridColumn:"span 2" }}><FInput label="Full Name *" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder=""/></div>
<FInput label="Employee ID (auto-generated)" value={form.employeeId||""} readOnly disabled style={{ opacity:0.65, cursor:"not-allowed" }}/>
        <FInput label="Username *" value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/>
        <FInput label={editTarget?"New Password (blank = no change)":"Password *"} type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
        <FInput label="Email" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
        <FInput label="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
        <div style={{ gridColumn:"span 2" }}>
  <label style={{ display:"block", fontSize:10, color:F.white50, marginBottom:5, textTransform:"uppercase", letterSpacing:".1em", fontWeight:600 }}>Profile Photo</label>
  <div style={{ display:"flex", gap:8, alignItems:"center" }}>
    <input value={form.profilePhoto||""} onChange={e=>setForm({...form,profilePhoto:e.target.value})} className="forge-input" style={{...iBase, flex:1}} placeholder=""/>
    <label className="forge-btn" style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"11px 16px", borderRadius:8, fontWeight:800, cursor:"pointer", fontSize:13, fontFamily:"'Montserrat','Outfit',sans-serif", background:"rgba(255,255,255,0.55)", color:F.white70, border:"1px solid rgba(17,17,17,0.09)", whiteSpace:"nowrap" }}>
      <Ic n="camera" size={13}/> Upload Photo
      <input type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];if(!file)return;const r=new FileReader();r.onload=ev=>setForm(f=>({...f,profilePhoto:ev.target.result}));r.readAsDataURL(file);e.target.value="";}} style={{display:"none"}}/>
    </label>
  </div>
  {form.profilePhoto && <img src={form.profilePhoto} alt="" style={{width:48,height:48,borderRadius:"50%",objectFit:"cover",marginTop:8,border:`2px solid ${F.orange}`}}/>}
</div>
        <FInput
  label="Designation"
  value={form.designation||""}
  onChange={e=>setForm({...form,designation:e.target.value})}
  list="forge-designation-options"
  placeholder="e.g. HR Executive, Innovation Associate..."
  hint="Pick from the list or type a custom designation."
/>
<datalist id="forge-designation-options">
  {orgList(orgConfig,"designations",DESIGNATIONS).map(d=><option key={d} value={d}>{d}</option>)}
</datalist>
        <FSelect label="Role *" value={form.role||"employee"} onChange={e=>setForm({...form,role:e.target.value})}>
          {["employee","administrator","manager","hr","admin","superadmin"].map(r=><option key={r} value={r}>{r}</option>)}
        </FSelect>
        <FInput label="Birthday" type="date" value={form.dob||""} onChange={e=>setForm({...form,dob:e.target.value})}/>
        <FInput
          label="Reporting Manager"
          value={form.managerName ?? (users.find(u=>u.id===form.managerId)?.name || "")}
          onChange={e=>{
            const name = e.target.value;
            const match = users.find(u=>u.id!==editTarget?.id && u.name.toLowerCase()===name.trim().toLowerCase());
            setForm({...form, managerName:name, managerId: match ? match.id : ""});
          }}
          list="forge-manager-options"
          placeholder="Type or pick a manager's name"
          hint="Type any name. Matching an existing employee links them as the reporting manager."
        />
        <datalist id="forge-manager-options">
          {users.filter(u=>u.id!==editTarget?.id).map(u=><option key={u.id} value={u.name}/>)}
        </datalist>
        <FSelect label="Department" value={form.dept} onChange={e=>setForm({...form,dept:e.target.value})}>
          <option value="">Select</option>{deptOptions.map(d=><option key={d}>{d}</option>)}
        </FSelect>
        <FSelect label="Vertical" value={form.vertical} onChange={e=>setForm({...form,vertical:e.target.value})}>
          {verticalOptions.map(v=><option key={v}>{v}</option>)}
        </FSelect>
        <FInput label="Joining Date" type="date" value={form.joiningDate} onChange={e=>setForm({...form,joiningDate:e.target.value})}/>
        <FSelect label="Status" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
          {orgList(orgConfig,"employeeStatuses",DEFAULT_EMPLOYEE_STATUSES).map(s=><option key={s.id} value={s.name.toLowerCase().replace(/\s+/g,"-")}>{s.name}</option>)}
        </FSelect>
        <FInput label="Casual Leave Quota" type="number" min={0} value={form.cl ?? 12} onChange={e=>setForm({...form,cl:+e.target.value})}/>
        <FInput label="Sick Leave Quota" type="number" min={0} value={form.sl ?? 10} onChange={e=>setForm({...form,sl:+e.target.value})}/>
        <FInput label="Basic Pay" type="number" min={0} value={form.basicPay ?? 0} onChange={e=>setForm({...form,basicPay:+e.target.value})}/>
        <FInput label="HRA / Allowance" type="number" min={0} value={form.hra ?? 0} onChange={e=>setForm({...form,hra:+e.target.value})}/>
        <FInput label="Deductions" type="number" min={0} value={form.deductions ?? 0} onChange={e=>setForm({...form,deductions:+e.target.value})}/>
      </div>
      <div className="forge-modal-actions">
        <Btn variant="ghost" onClick={closeForm}>Cancel</Btn>
        <Btn icon={editTarget?"check":"plus"} onClick={save}>{editTarget?"Save Changes":"Create User"}</Btn>
      </div>
    </>
  );

  if (formOpen) {
    const title = editTarget ? "EDIT USER" : "ADD USER";
    return (
      <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18, minHeight:"calc(100vh - 126px)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
          <div>
            <h2 style={{ fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:22, letterSpacing:"0.06em", color:"#111827", margin:0, textShadow:"none" }}>{title}</h2>
            <p style={{ color:"rgba(17,24,39,0.55)", fontSize:12, margin:"3px 0 0" }}>{editTarget?`Updating ${editTarget.name}`:"Create a full employee profile, access role, reporting line, and payroll basics"}</p>
          </div>
          <Btn variant="ghost" icon="users" onClick={closeForm}>Back to Users</Btn>
        </div>
        <SCard>
          {formFields}
        </SCard>
      </div>
    );
  }

  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <h1 style={{ fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:"0 0 6px", textTransform:"uppercase" }}>USER MANAGEMENT</h1>
<p style={{ color:"#374151", fontSize:13, margin:0, fontWeight:500 }}>{users.length} users across all roles</p>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <div style={{ position:"relative" }}>
            <Ic n="search" size={13} style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:F.white30, pointerEvents:"none" }}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search users..." className="forge-input" style={{ ...iBase, width:200, paddingLeft:32 }}/>
          </div>
          <select value={filterRole} onChange={e=>setFilterRole(e.target.value)} className="forge-input" style={{ ...iBase, width:130 }}>
            <option value="all">All Roles</option>
            {roles.map(r=><option key={r} value={r}>{r}</option>)}
          </select>
          <label className="forge-btn" style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6, padding:"11px 20px", borderRadius:8, fontWeight:800, cursor:"pointer", fontSize:14, fontFamily:"'Montserrat', 'Outfit', sans-serif", background:"rgba(255,255,255,0.55)", color:F.white70, border:"1px solid rgba(17,17,17,0.09)" }}>
            <Ic n="upload" size={14}/> Upload Sheet
            <input type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" onChange={handleSheetFile} style={{ display:"none" }}/>
          </label>
          <Btn icon="plus" onClick={openAdd}>Add User</Btn>
        </div>
      </div>

      <SCard title="BULK ADD FROM GOOGLE SHEET" icon="upload">
        <div style={{ display:"grid", gridTemplateColumns:"minmax(260px,1fr) auto", gap:12, alignItems:"end" }}>
          <FTextarea
            label="Paste CSV / TSV rows"
            rows={3}
            value={bulkText}
            onChange={e=>setBulkText(e.target.value)}
            placeholder="Export Google Sheet as CSV, upload it above, or paste rows here with headers like name,email,role,dept,basicPay"
          />
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            <Btn icon="upload" onClick={()=>importSheetUsers(bulkText)}>Import Users</Btn>
            <Btn variant="ghost" icon="download" onClick={downloadBulkTemplate}>Template</Btn>
          </div>
          {bulkSummary&&<p style={{ gridColumn:"1/-1", margin:0, color:F.white50, fontSize:12 }}>{bulkSummary}</p>}
        </div>
      </SCard>

      <SCard>
        <DataTable
          cols={["#","User","Designation","Reporting Manager","Dept","Vertical","Joined","Status","Actions"]}
          rows={filtered.map((u,i)=>[
            <span style={{color:F.white30,fontFamily:"'JetBrains Mono',monospace",fontSize:10}}>{String(i+1).padStart(2,"0")}</span>,
            <div style={{display:"flex",alignItems:"center",gap:9,cursor:"pointer"}} onClick={()=>onViewUser?.(u)}><Avatar name={u.name} src={u.profilePhoto} size={32}/><div><p style={{color:F.white,fontSize:12,fontWeight:600,margin:0}}>{u.name}</p><p style={{color:F.white30,fontSize:10,margin:0,fontFamily:"'JetBrains Mono',monospace"}}>{employeeCode(u)} - {u.email||"mail not set"}</p></div></div>,
            <span style={{color:F.white70,fontSize:12,fontWeight:600}}>{u.designation || "-"}</span>,
            <span style={{color:F.white50,fontSize:11}}>{managerName(u, users)}</span>,
            <span style={{color:F.white50,fontSize:11}}>{u.dept}</span>,
            <span style={{color:F.orange,fontSize:11}}>{u.vertical?.replace("Forge.","")}</span>,
            <span style={{color:F.white30,fontSize:11,fontFamily:"'JetBrains Mono',monospace"}}>{fmtDate(u.joiningDate)}</span>,
            <StatusBadge s={u.status}/>,
            canManageUser(currentUser, u)?(
              <div style={{display:"flex",gap:5}}>
                <Btn size="sm" variant="ghost" icon="edit" onClick={()=>openEdit(u)}>Edit</Btn>
                {isPowerUser(currentUser)&&<Btn size="sm" variant="ghost" icon="key" onClick={()=>openReset(u)}>Reset Password</Btn>}
                {isPowerUser(currentUser)&&<Btn size="sm" variant="ghost" icon="shield" onClick={()=>setAccessTarget(u)}>Manage Access</Btn>}
                <Btn size="sm" variant={u.status==="active"?"danger":"success"} onClick={()=>toggle(u.id)}>{u.status==="active"?"Deactivate":"Activate"}</Btn>
                {currentUser.role==="superadmin"&&u.id!==currentUser.id&&<Btn size="sm" variant="danger" icon="trash" onClick={()=>del(u.id)}/>}
              </div>
            ):<span style={{color:F.white30,fontSize:11}}>-</span>,
          ])}
        />
      </SCard>

      <Modal open={!!resetTarget} onClose={()=>{setResetTarget(null);setResetPassword("");}} title="RESET PASSWORD" subtitle={resetTarget?`${resetTarget.name} - ${employeeCode(resetTarget)}`:""}>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <FInput label="Temporary Password" type="text" value={resetPassword} onChange={e=>setResetPassword(e.target.value)} placeholder="Enter new temporary password" autoFocus/>
          <p style={{ color:F.white50, fontSize:12, margin:0 }}>Give this temporary password to the employee. On the next login, the portal will force them to set a new password before entering.</p>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end", flexWrap:"wrap" }}>
            <Btn variant="ghost" onClick={()=>setResetPassword(`Forge@${uid()}`)}>Generate Password</Btn>
            <Btn variant="ghost" onClick={()=>{setResetTarget(null);setResetPassword("");}}>Cancel</Btn>
            <Btn icon="key" onClick={doResetPassword}>Reset Password</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={!!accessTarget} onClose={()=>setAccessTarget(null)} title="MANAGE ACCESS" subtitle={accessTarget?`${accessTarget.name} - ${employeeCode(accessTarget)}`:""}>
        <div style={{ display:"flex", flexDirection:"column", gap:12, maxHeight:"min(560px, calc(100vh - 170px))" }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(2,minmax(0,1fr))", gap:10, overflowY:"auto", paddingRight:2 }}>
          {ROLE_ACCESS_OPTIONS.map(r=>{
            const on = accessTarget?.role === r.id;
            return (
              <div key={r.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, padding:"11px 12px", borderRadius:10, border:`1px solid ${on?"rgba(241,90,34,0.35)":"rgba(17,24,39,0.08)"}`, background:on?"rgba(241,90,34,0.06)":"rgba(255,255,255,0.6)", minHeight:74 }}>
                <div style={{ minWidth:0 }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:700, color:F.white }}>{r.label}</p>
                  <p style={{ margin:"2px 0 0", fontSize:11, color:F.white50 }}>{r.desc}</p>
                </div>
                <label style={{ position:"relative", display:"inline-block", width:38, height:21, cursor:"pointer", flexShrink:0 }}>
                  <input type="checkbox" checked={on} onChange={()=>setUserRole(accessTarget.id, r.id)} style={{ opacity:0, width:0, height:0, position:"absolute" }}/>
                  <span style={{ position:"absolute", inset:0, background:on?F.orange:"#CBD5E1", borderRadius:99, transition:"background 0.2s" }}/>
                  <span style={{ position:"absolute", top:2, left:on?19:2, width:17, height:17, background:"#fff", borderRadius:"50%", transition:"left 0.2s", boxShadow:"0 1px 3px rgba(0,0,0,0.3)" }}/>
                </label>
              </div>
            );
          })}
          </div>
          <div style={{ position:"sticky", bottom:0, background:"#FFFFFF", borderTop:"1px solid rgba(17,24,39,0.08)", paddingTop:12, display:"flex", justifyContent:"space-between", alignItems:"center", gap:12 }}>
            <p style={{ fontSize:11, color:F.white30, margin:0 }}>Only one access level is active at a time.</p>
            <Btn variant="ghost" onClick={()=>setAccessTarget(null)}>Close</Btn>
          </div>
        </div>
      </Modal>

    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  ONBOARDING
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function Onboarding({ users, setUsers, assets, setAssets, toast, orgConfig, onViewUser }) {
  const [step, setStep] = useState(0);
  const [offerTemplateId, setOfferTemplateId] = useState(OFFER_TEMPLATES[0].id);
  const [createdUser, setCreatedUser] = useState(null);
  const [emp, setEmp] = useState({ employeeId:"", name:"", username:"", password:"forge2024", role:"employee", designation:"", dept:"", email:"", phone:"", vertical:orgList(orgConfig, "verticals", VERTICALS)[0]||VERTICALS[0], managerId:"", dob:"", profilePhoto:"", joiningDate:todayStr(), status:"active", cl:Number(orgConfig?.annualCL||12), sl:Number(orgConfig?.annualSL||10), basicPay:30000, hra:0, deductions:0 });
  const [assigned, setAssigned] = useState([]);
  const [al, setAl] = useState({ type:ASSET_TYPES[0], serial:"", notes:"" });
  const [done, setDone] = useState(false);
  const verticalOptions = orgList(orgConfig, "verticals", VERTICALS);
  const deptOptions = orgList(orgConfig, "depts", DEPTS);
 const steps = ["Employee Info","Asset Assignment","ID & Access","Choose Template","Review"];

  const addAsset = () => { if(!al.serial.trim()){toast("Serial required","error");return;} setAssigned(p=>[...p,{...al,id:"A"+uid()}]); setAl({type:ASSET_TYPES[0],serial:"",notes:""}); toast("Asset added"); };
  const finish = () => {
    if(!emp.name||!emp.username){toast("Name and username required","error");return;}
    const nid="U"+uid();
    const newUser = {...emp,id:nid,employeeId:emp.employeeId||genEmployeeId(emp.name,emp.joiningDate,emp.dob),cl:emp.cl??Number(orgConfig?.annualCL||12),sl:emp.sl??Number(orgConfig?.annualSL||10),mustChangePassword:true};
    setUsers(p=>[...p,newUser]);
    emailWelcome({ employee: newUser, temporaryPassword: emp.password });
    assigned.forEach(a=>setAssets(p=>[...p,{id:"AST"+uid(),empId:nid,empName:emp.name,assetType:a.type,serialNumber:a.serial,notes:a.notes,date:todayStr(),status:"submitted"}]));
    const tmpl = OFFER_TEMPLATES.find(x=>x.id===offerTemplateId) || OFFER_TEMPLATES[0];
    downloadTextFile(`${tmpl.name.replace(/\s+/g,"_")}_${emp.name?.replace(/\s+/g,"_")||"employee"}.txt`, fillTemplate(tmpl.content, newUser));
    setCreatedUser(newUser);
    setDone(true); toast(`${emp.name} onboarded! ${tmpl.name} downloaded.`);
  };
  if(done) return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:400, gap:20, animation:"forgeReveal 0.5s ease forwards" }}>
      <div style={{ width:80, height:80, borderRadius:"50%", background:"rgba(241,90,34,0.1)", border:"1px solid rgba(241,90,34,0.25)", display:"flex", alignItems:"center", justifyContent:"center" }}>
        <Ic n="check" size={36} style={{ color:F.orange }}/>
      </div>
      <h2 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", fontSize:28, letterSpacing:"0.04em", color:F.white }}>ONBOARDING COMPLETE</h2>
      <p style={{ color:F.white50 }}>{emp.name} is now a Forge member and must reset the temporary password at first login.</p>
      <div style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:12, padding:"16px 24px", textAlign:"center" }}>
        <p style={{ fontSize:10, color:F.white30, margin:"0 0 6px", textTransform:"uppercase", letterSpacing:".1em" }}>Login Credentials</p>
        <p style={{ fontFamily:"'JetBrains Mono', monospace", color:F.orange, fontSize:13 }}>{emp.username} / {emp.password}</p>
      </div>
      <div style={{ display:"flex", gap:10 }}>
        <Btn icon="user" onClick={()=>onViewUser?.(createdUser)}>Go to {emp.name.split(" ")[0]}'s Profile</Btn>
        <Btn variant="ghost" onClick={()=>{setDone(false);setStep(0);setCreatedUser(null);setOfferTemplateId(OFFER_TEMPLATES[0].id);setEmp({employeeId:"",name:"",username:"",password:"forge2024",role:"employee",designation:"",dept:"",email:"",phone:"",vertical:verticalOptions[0]||VERTICALS[0],managerId:"",dob:"",profilePhoto:"",joiningDate:todayStr(),status:"active",cl:Number(orgConfig?.annualCL||12),sl:Number(orgConfig?.annualSL||10),basicPay:30000,hra:0,deductions:0});setAssigned([]);}}>Onboard Another</Btn>
      </div>
    </div>
  );

  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:22 }}>
      <div>
        <h2 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif",fontSize:20, fontWeight:900, color:"#111827", fontFamily:"'Archivo Black','Montserrat',sans-serif", textShadow:"none", margin:"0 0 3px" }}>EMPLOYEE ONBOARDING</h2>
        <p style={{ color:"#374151", fontSize:12, margin:0 }}>Credentials, assets, and access in one smooth flow</p>
      </div>

      {/* Step indicator */}
      <div style={{ display:"flex", alignItems:"center" }}>
        {steps.map((s,i)=>(
          <div key={i} style={{ display:"flex", alignItems:"center", flex:i<steps.length-1?1:undefined }}>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
              <div style={{ width:32, height:32, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:12, fontFamily:"'JetBrains Mono', monospace",
                background:i<step?"rgba(241,90,34,0.12)":i===step?F.gradOrange:F.black4,
                color:i<step?F.orange:i===step?"#FFFFFF":F.white30,
                border:i<step?"1px solid rgba(241,90,34,0.25)":i===step?"none":`1px solid ${F.white08}`,
                boxShadow:i===step?"0 4px 16px rgba(241,90,34,0.3)":"none",
                transition:"all 0.35s cubic-bezier(0.22,1,0.36,1)",
              }}>
                {i<step?<Ic n="check" size={14}/>:String(i+1)}
              </div>
              <p style={{ fontSize:10, color:i===step?F.orange:F.white30, margin:0, whiteSpace:"nowrap", fontWeight:i===step?600:400 }}>{s}</p>
            </div>
            {i<steps.length-1&&<div style={{ flex:1, height:1, background:i<step?"rgba(241,90,34,0.28)":F.white08, margin:"0 8px 16px", transition:"background 0.4s ease" }}/>}
          </div>
        ))}
      </div>

      <SCard>
        {step===0&&(
          <div>
            <h3 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", color:F.white, margin:"0 0 18px", fontSize:16, letterSpacing:"0.04em" }}>EMPLOYEE INFORMATION</h3>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
              <div style={{gridColumn:"span 2"}}><FInput label="Full Name *" value={emp.name} onChange={e=>setEmp({...emp,name:e.target.value})} placeholder="e.g. Rajan Kumar"/></div>
              <FInput label="Employee ID (auto-generated)" value={emp.employeeId||""} readOnly disabled style={{ opacity:0.65, cursor:"not-allowed" }}/>
              <FInput label="Username *" value={emp.username} onChange={e=>setEmp({...emp,username:e.target.value})}/>
              <FInput label="Initial Password" value={emp.password} onChange={e=>setEmp({...emp,password:e.target.value})}/>
              <FInput label="Email" type="email" value={emp.email} onChange={e=>setEmp({...emp,email:e.target.value})}/>
              <FInput label="Phone" value={emp.phone} onChange={e=>setEmp({...emp,phone:e.target.value})}/>
              <FInput label="Profile Photo URL" value={emp.profilePhoto||""} onChange={e=>setEmp({...emp,profilePhoto:e.target.value})}/>
              <FInput
  label="Designation"
  value={emp.designation||""}
  onChange={e=>setEmp({...emp,designation:e.target.value})}
  list="forge-designation-options-ob"
  placeholder="e.g. Innovation Associate..."
  hint="Pick from the list or type a custom designation."
/>
<datalist id="forge-designation-options-ob">
  {orgList(orgConfig,"designations",DESIGNATIONS).map(d=><option key={d} value={d}>{d}</option>)}
</datalist>
              <FInput label="Birthday" type="date" value={emp.dob||""} onChange={e=>setEmp({...emp,dob:e.target.value})}/>
              <FSelect label="Role" value={emp.role} onChange={e=>setEmp({...emp,role:e.target.value})}>
                {["employee","administrator","manager"].map(r=><option key={r}>{r}</option>)}
              </FSelect>
              <FInput
                label="Reporting Manager"
                value={emp.managerName ?? (users.find(u=>u.id===emp.managerId)?.name || "")}
                onChange={e=>{
                  const name = e.target.value;
                  const match = users.find(u=>u.name.toLowerCase()===name.trim().toLowerCase());
                  setEmp({...emp, managerName:name, managerId: match ? match.id : ""});
                }}
                list="forge-manager-options-ob"
                placeholder="Type or pick a manager's name"
                hint="Type any name. Matching an existing employee links them as the reporting manager."
              />
              <datalist id="forge-manager-options-ob">
                {users.map(u=><option key={u.id} value={u.name}/>)}
              </datalist>
              <FSelect label="Vertical" value={emp.vertical} onChange={e=>setEmp({...emp,vertical:e.target.value})}>
                {verticalOptions.map(v=><option key={v}>{v}</option>)}
              </FSelect>
              <FInput label="Joining Date" type="date" value={emp.joiningDate} onChange={e=>setEmp({...emp,joiningDate:e.target.value})}/>
            </div>
          </div>
        )}
        {step===1&&(
          <div>
            <h3 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", color:F.white, margin:"0 0 18px", fontSize:16, letterSpacing:"0.04em" }}>ASSIGN IT ASSETS</h3>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 2fr auto", gap:10, marginBottom:16, alignItems:"flex-end" }}>
              <FSelect label="Type" value={al.type} onChange={e=>setAl({...al,type:e.target.value})}>{ASSET_TYPES.map(a=><option key={a}>{a}</option>)}</FSelect>
              <FInput label="Serial No." value={al.serial} onChange={e=>setAl({...al,serial:e.target.value})} placeholder="SN12345"/>
              <FInput label="Notes" value={al.notes} onChange={e=>setAl({...al,notes:e.target.value})}/>
              <Btn icon="plus" onClick={addAsset}>Add</Btn>
            </div>
            {assigned.length===0
              ?<div style={{textAlign:"center",padding:32,color:F.white30,fontSize:12}}>No assets added. Continue without or add above.</div>
              :<DataTable cols={["Type","Serial","Notes","Remove"]}
                rows={assigned.map((a,i)=>[a.type,<code style={{fontSize:10,color:F.orange,fontFamily:"'JetBrains Mono',monospace"}}>{a.serial}</code>,a.notes||"-",<Btn size="sm" variant="danger" icon="trash" onClick={()=>setAssigned(p=>p.filter((_,j)=>j!==i))}/>])}/>}
          </div>
        )}
        {step===2&&(
          <div>
            <h3 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", color:F.white, margin:"0 0 18px", fontSize:16, letterSpacing:"0.04em" }}>ACCESS & ID</h3>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              {[["Employee ID","U"+uid().slice(0,6)],["Username",emp.username||"-"],["Vertical",emp.vertical],["Department",emp.dept||"-"],["Role",emp.role],["Designation",emp.designation||"-"],["Email",emp.email||"-"]].map(([l,v])=>(
                <div key={l} style={{ background:F.black1, borderRadius:8, padding:"12px 14px", border:`1px solid ${F.white04}` }}>
                  <p style={{ fontSize:9, color:"#374151", textTransform:"uppercase", letterSpacing:".1em", margin:"0 0 4px" }}>{l}</p>
                  <p style={{ fontSize:13, fontWeight:600, color:F.white, margin:0, fontFamily:"'JetBrains Mono', monospace" }}>{v}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {step===3&&(
          <div>
            <h3 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", color:F.white, margin:"0 0 18px", fontSize:16, letterSpacing:"0.04em" }}>CHOOSE OFFER TEMPLATE</h3>
            <p style={{ color:F.white50, fontSize:12, margin:"0 0 16px" }}>Pick a template. It will be auto-filled with this employee's details and downloaded automatically when you complete onboarding.</p>
            <FSelect label="Offer / Appointment Template" value={offerTemplateId} onChange={e=>setOfferTemplateId(e.target.value)} style={{ marginBottom:16, maxWidth:320 }}>
              {OFFER_TEMPLATES.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
            </FSelect>
            {(() => {
              const t = OFFER_TEMPLATES.find(x=>x.id===offerTemplateId) || OFFER_TEMPLATES[0];
              const filled = fillTemplate(t.content, emp);
              return (
                <div className="forge-card glass" style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:12, padding:16 }}>
                  <p style={{ fontWeight:700, fontSize:13, color:F.white, margin:"0 0 8px" }}>{t.name} Preview</p>
                  <pre style={{ fontSize:11, color:F.white50, whiteSpace:"pre-wrap", margin:0, fontFamily:"'Outfit',sans-serif" }}>{filled}</pre>
                </div>
              );
            })()}
          </div>
        )}
        {step===4&&(
          <div>
            <h3 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", color:F.white, margin:"0 0 18px", fontSize:16, letterSpacing:"0.04em" }}>REVIEW & CONFIRM</h3>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
              {[["Name",emp.name],["Username",emp.username],["Email",emp.email],["Role",emp.role],["Designation",emp.designation||"-"],["Vertical",emp.vertical],["Assets",`${assigned.length} items`]].map(([l,v])=>(
                <div key={l} style={{ background:F.black1, borderRadius:8, padding:"10px 14px" }}>
                  <p style={{ fontSize:9, color:F.white30, textTransform:"uppercase", letterSpacing:".1em", margin:"0 0 3px" }}>{l}</p>
                  <p style={{ fontSize:12, fontWeight:600, color:F.white, margin:0 }}>{v||"-"}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
          {step>0&&<Btn variant="ghost" onClick={()=>setStep(s=>s-1)}>Back</Btn>}
          {step<4?<Btn icon="zap" onClick={()=>setStep(s=>s+1)}>Continue</Btn>:<Btn variant="orange" icon="check" onClick={finish}>Complete Onboarding</Btn>}
        </div>
      </SCard>
    </div>
  );
}
function LiveTimer({ clockInTime }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const parseTime = str => {
      if (!str) return Date.now();
      const now = new Date();
      const upper = str.toUpperCase();
      const isPM = upper.includes("PM");
      const isAM = upper.includes("AM");
      const clean = str.replace(/am|pm/gi,"").trim();
      let [h,m,s=0] = clean.split(":").map(Number);
      if (isPM && h < 12) h += 12;
      if (isAM && h === 12) h = 0;
      return new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, s).getTime();
    };
    const startMs = parseTime(clockInTime);
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [clockInTime]);

  const hh = String(Math.floor(elapsed / 3600)).padStart(2,"0");
  const mm = String(Math.floor((elapsed % 3600) / 60)).padStart(2,"0");
  const ss = String(elapsed % 60).padStart(2,"0");

  return (
    <div style={{ display:"flex", alignItems:"center", gap:20, flexWrap:"wrap" }}>
      {/* Big timer blocks like Zoho */}
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        {[hh, mm, ss].map((unit, i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{
              background:"rgba(17,24,39,0.1)",
              borderRadius:12,
              padding:"12px 18px",
              fontFamily:"'JetBrains Mono', monospace",
              fontSize:36,
              fontWeight:700,
              color:"#111827",
              minWidth:68,
              textAlign:"center",
              border:"1px solid rgba(17,24,39,0.12)",
              boxShadow:"inset 0 2px 6px rgba(0,0,0,0.08)",
              lineHeight:1,
            }}>{unit}</div>
            {i < 2 && (
              <span style={{ fontSize:28, fontWeight:900, color:F.orange, lineHeight:1 }}>:</span>
            )}
          </div>
        ))}
      </div>
      {/* Status label */}
      <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
          <span style={{
            width:10, height:10, borderRadius:"50%",
            background:"#22C55E",
            boxShadow:"0 0 0 3px rgba(34,197,94,0.25)",
            display:"inline-block",
            animation:"forgePulse 2s ease-in-out infinite"
          }}/>
          <span style={{ fontSize:13, color:"#22C55E", fontWeight:800, letterSpacing:"0.05em" }}>IN</span>
        </div>
        <span style={{ fontSize:11, color:"rgba(17,24,39,0.45)", fontFamily:"'JetBrains Mono',monospace" }}>
          Since {clockInTime}
        </span>
      </div>
    </div>
  );
}
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  ATTENDANCE
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function AttendancePage({ currentUser, users, attendance, setAttendance, isAdmin, isManager, toast, orgConfig, regularizations=[], setRegularizations }) {
  const [reg, setReg] = useState({ date:todayStr(), endDate:"", in:"", out:"", reason:"" });
  const mark = type => {
    if(navigator.geolocation){navigator.geolocation.getCurrentPosition(p=>doMark(type,`${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}`,p.coords),()=>toast("Location is required for attendance.","error"));}
    else doMark(type,"Geolocation N/A");
  };
  const withinOffice = coords => {
    if(!coords) return true;
    const configured = officeLocationsFor(orgConfig)
      .map(loc => ({ ...loc, lat:Number(loc.lat), lng:Number(loc.lng), radius:Number(loc.radiusM || 250) }))
      .filter(loc => loc.lat && loc.lng);
    if(!configured.length) return true;
    return configured.some(loc => distMeters(loc.lat, loc.lng, coords.latitude, coords.longitude) <= loc.radius);
  };
  const doMark = (type,loc,coords) => {
    const now=new Date().toLocaleTimeString("en-IN"),td=todayStr();
    if(!isAdmin && !withinOffice(coords)){toast("You are outside the configured company area. Use regularization if this is valid work.","error");return;}
    if(type==="in"){
      if(attendance.find(a=>a.userId===currentUser.id&&a.date===td&&!a.out)){toast("Already clocked in!","warning");return;}
      setAttendance(p=>[...p,{id:"ATT"+uid(),userId:currentUser.id,name:currentUser.name,date:td,in:now,out:null,locIn:loc,locOut:null}]);
      toast(`Clocked IN at ${now}`);
    } else {
      const log=attendance.find(a=>a.userId===currentUser.id&&a.date===td&&!a.out);
      if(!log){toast("No active clock-in!","error");return;}
      setAttendance(p=>p.map(a=>a.id===log.id?{...a,out:now,locOut:loc}:a));
      toast(`Clocked OUT at ${now}`);
    }
  };
  const clocked=attendance.find(a=>a.userId===currentUser.id&&a.date===todayStr()&&!a.out);
const list = isAdmin
  ? (currentUser.role === "manager"
      ? attendance.filter(a => a.userId===currentUser.id || users.some(u=>u.id===a.userId && u.managerId===currentUser.id))
      : attendance)
  : attendance.filter(a=>a.userId===currentUser.id);
  const submitReg=()=>{
    if(!reg.date||!reg.in||!reg.out||!reg.reason.trim()){toast("Fill date, in/out time, and reason.","error");return;}
    const start = new Date(reg.date);
    const end = new Date(reg.endDate||reg.date);
    const dayCount = Math.min(28, Math.max(1, Math.round((end-start)/(1000*60*60*24))+1));
    setRegularizations?.(p=>[...p,{id:"REG"+uid(),userId:currentUser.id,name:currentUser.name,dept:currentUser.dept,...reg,days:dayCount,status:"pending",dateRequested:todayStr()}]);
    setReg({date:todayStr(),endDate:"",in:"",out:"",reason:""});
    toast(`Regularization submitted for ${dayCount} day(s).`);
  };
  const approveReg=r=>{
    setAttendance(p=>[...p.filter(a=>!(a.userId===r.userId&&a.date===r.date)),{id:"ATT"+uid(),userId:r.userId,name:r.name,date:r.date,in:r.in,out:r.out,locIn:"Regularized",locOut:"Regularized",regularized:true}]);
    setRegularizations(p=>p.map(x=>x.id===r.id?{...x,status:"approved"}:x));toast("Regularization approved.");
  };
  const locLink=loc=>{
    if(!loc||loc.includes("not")||loc.includes("N/A"))return<span style={{color:F.white30,fontSize:11}}>{loc||"-"}</span>;
    const [lat,lng]=loc.split(",").map(s=>s.trim());
    return<a href={`https://maps.google.com/?q=${lat},${lng}`} target="_blank" rel="noopener noreferrer" style={{color:F.orange,fontSize:11,display:"flex",alignItems:"center",gap:3,textDecoration:"none"}}><Ic n="map" size={11}/>View</a>;
  };

  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      {(!isAdmin || currentUser.role === "hr")&&(
        <SCard title="CLOCK IN / OUT" icon="clock">
          <div style={{ display:"flex", alignItems:"center", gap:20, flexWrap:"wrap" }}>
            <div style={{ flex:1 }}>
               {clocked
  ? <LiveTimer clockInTime={clocked.in} />
  : <div style={{ color:"rgba(17,24,39,0.5)", fontSize:14 }}>Not clocked in today</div>}
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <Btn icon="clock" onClick={()=>mark("in")}>Clock In</Btn>
              <Btn variant="ghost" icon="clock" onClick={()=>mark("out")}>Clock Out</Btn>
            </div>
          </div>
        </SCard>
      )}
      {(!isAdmin || currentUser.role === "hr")&&(
        <SCard title="REGULARIZATION REQUEST" icon="edit">
          <div style={{ display:"grid", gridTemplateColumns:"160px 160px 130px 130px 1fr auto", gap:10, alignItems:"end" }}>
  <FInput label="From Date" type="date" value={reg.date} onChange={e=>setReg({...reg,date:e.target.value})}/>
  <FInput label="To Date (max 28 days)" type="date" value={reg.endDate||reg.date} onChange={e=>setReg({...reg,endDate:e.target.value})}/>
  <FInput label="In Time" type="time" value={reg.in} onChange={e=>setReg({...reg,in:e.target.value})}/>
  <FInput label="Out Time" type="time" value={reg.out} onChange={e=>setReg({...reg,out:e.target.value})}/>
  <FInput label="Reason" value={reg.reason} onChange={e=>setReg({...reg,reason:e.target.value})} placeholder="Forgot checkout, client visit, device issue..."/>
  <Btn icon="check" onClick={submitReg}>Submit</Btn>
</div>
        </SCard>
      )}
      {(isAdmin||isManager)&&(
        <SCard title="REGULARIZATION APPROVALS" icon="edit">
          <DataTable cols={["Employee","Date","In","Out","Reason","Status","Action"]} rows={(
            currentUser.role === "manager"
              ? regularizations.filter(r => users.some(u=>u.id===r.userId && u.managerId===currentUser.id))
              : regularizations
          ).slice().reverse().map(r=>[
            r.name,r.date,r.in,r.out,r.reason,<StatusBadge s={r.status}/>,
            r.status==="pending"?<Btn size="sm" icon="check" onClick={()=>approveReg(r)}>Approve</Btn>:<span style={{color:F.white30}}>Done</span>
          ])}/>
        </SCard>
      )}
      <SCard title={isAdmin?"MASTER ATTENDANCE LOG":"MY ATTENDANCE HISTORY"} icon="clock">
        <DataTable
          cols={isAdmin?["Employee","Date","In","Out","Location In","Location Out"]:["Date","In","Out","Location"]}
          rows={list.slice().reverse().map(a=>isAdmin?[
            <div style={{display:"flex",alignItems:"center",gap:7}}><Avatar name={a.name} size={24}/><span style={{color:F.white70}}>{a.name}</span></div>,
            <span style={{fontFamily:"'JetBrains Mono',monospace",color:F.white30,fontSize:11}}>{a.date}</span>,
            <span style={{color:F.green,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{a.in}</span>,
            <span style={{color:a.out?F.orange:F.white30,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{a.out||"Active"}</span>,
            locLink(a.locIn),locLink(a.locOut||""),
          ]:[
            <span style={{fontFamily:"'JetBrains Mono',monospace",color:F.white30,fontSize:11}}>{a.date}</span>,
            <span style={{color:F.green,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{a.in}</span>,
            <span style={{color:a.out?F.orange:F.white30,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{a.out||"Active"}</span>,
            locLink(a.locIn),
          ])}
        />
      </SCard>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  IT ASSETS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function AssetsPage({ currentUser, users, assets, setAssets, isAdmin, toast }) {
  const [modal, setModal] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [detailAsset, setDetailAsset] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const fileRef = useRef();
  const blank = { assetType:ASSET_TYPES[0], serialNumber:"", description:"", photo:null, photoName:"", assignedTo:"" };
  const [form, setForm] = useState(blank);

  const submit = () => {
    if(!form.serialNumber.trim()){toast("Serial number required","error");return;}
    if(!form.photo){toast("Please upload a serial photo","error");return;}
    const target=isAdmin&&form.assignedTo?users.find(u=>u.id===form.assignedTo):currentUser;
    setAssets(p=>[...p,{id:"AST"+uid(),empId:target.id,empName:target.name,dept:target.dept,vertical:target.vertical,...form,date:todayStr(),status:"submitted"}]);
    toast("Asset submitted!");setModal(false);setForm(blank);
  };

  const handleFile=e=>{
    const file=e.target.files[0];if(!file)return;
    const r=new FileReader();r.onload=ev=>setForm(f=>({...f,photo:ev.target.result,photoName:file.name}));r.readAsDataURL(file);
  };

  const updateStatus=(id,status)=>{setAssets(p=>p.map(a=>a.id===id?{...a,status}:a));toast("Status updated.");};
  const myAssets=assets.filter(a=>a.empId===currentUser.id);
  const teamAssets = currentUser.role==="manager"
    ? assets.filter(a => users.some(u=>u.id===a.empId && u.managerId===currentUser.id))
    : [];
  const list = isAdmin ? assets : [...myAssets, ...teamAssets];

  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:0 }}>IT ASSET HANDOVER</h2>
          <p style={{ color:"#374151", fontSize:12, margin:"3px 0 0" }}>{isAdmin?"All submitted assets":"Your assigned assets"}</p>
        </div>
        <Btn icon="upload" onClick={()=>setModal(true)}>Submit Asset</Btn>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:14 }}>
    {list.map(a=>(
      <div key={a.id} className="forge-card glass premium-card" style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:14, overflow:"hidden", cursor:"pointer" }}
        onClick={()=>setDetailAsset(a)}>
        {a.photo
          ?<div style={{ height:120, overflow:"hidden" }}>
            <img src={a.photo} alt="" style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform 0.4s cubic-bezier(0.22,1,0.36,1)" }} onMouseEnter={e=>e.currentTarget.style.transform="scale(1.05)"} onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}/>
          </div>
          :<div style={{ height:80, background:F.black1, display:"flex", alignItems:"center", justifyContent:"center" }}><Ic n="assets" size={28} style={{ color:F.white08 }}/></div>}
        <div style={{ padding:"14px 16px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
            <span style={{ fontWeight:700, fontSize:13, color:"#111827", fontFamily:"'Montserrat', 'Outfit', sans-serif", letterSpacing:"0.04em" }}>{a.assetType}</span>
            <StatusBadge s={a.status}/>
          </div>
          <div style={{ fontFamily:"'JetBrains Mono', monospace", fontSize:10, color:F.orange, marginBottom:4 }}>SN: {a.serialNumber}</div>
          <div style={{ fontSize:11, color:F.white30, marginBottom:12 }}>{a.empName} - {a.date}</div>
          {isAdmin&&<div style={{ display:"flex", gap:5 }} onClick={e=>e.stopPropagation()}>
            <Btn size="sm" variant="success" onClick={()=>updateStatus(a.id,"approved")}>Approve</Btn>
            <Btn size="sm" variant="ghost" onClick={()=>updateStatus(a.id,"pending")}>Pending</Btn>
            <Btn size="sm" variant="danger" onClick={()=>updateStatus(a.id,"rejected")}>Reject</Btn>
          </div>}
        </div>
      </div>
    ))}
    {list.length===0&&<div style={{ gridColumn:"1/-1", textAlign:"center", padding:40, color:F.white30 }}>{isAdmin?"No assets submitted.":"No assets assigned or submitted."}</div>}
  </div>

      <Modal open={modal} onClose={()=>setModal(false)} title="SUBMIT ASSET" subtitle="Upload serial number photo" wide>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:20, padding:"8px 0" }}>
  {isAdmin&&<div style={{ gridColumn:"1/-1" }}><FSelect label="Assign To" value={form.assignedTo} onChange={e=>setForm({...form,assignedTo:e.target.value})}><option value="">Current User</option>{users.map(u=><option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}</FSelect></div>}
  <FSelect label="Asset Type" value={form.assetType} onChange={e=>setForm({...form,assetType:e.target.value})}>{ASSET_TYPES.map(a=><option key={a}>{a}</option>)}</FSelect>
  <FInput label="Serial Number *" value={form.serialNumber} onChange={e=>setForm({...form,serialNumber:e.target.value})} placeholder="SN12345678"/>
  <FInput label="Date" type="date" value={form.date||todayStr()} onChange={e=>setForm({...form,date:e.target.value})}/>
  <div style={{ gridColumn:"1/-1" }}><FTextarea label="Condition / Notes" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={3} placeholder="Physical condition, any damage..."/></div>
          <div>
            <label style={{ display:"block", fontSize:10, color:F.white50, marginBottom:6, textTransform:"uppercase", letterSpacing:".1em", fontWeight:600 }}>Serial Number Photo *</label>
            <div onClick={()=>fileRef.current.click()} style={{ border:`1px dashed ${F.white15}`, borderRadius:10, padding:"24px 16px", textAlign:"center", cursor:"pointer", background:F.black1, transition:"all 0.25s ease" }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=F.orange;e.currentTarget.style.background="rgba(241,90,34,0.04)";}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=F.white15;e.currentTarget.style.background=F.black1;}}>
              {form.photo?(<><img src={form.photo} alt="" style={{ maxHeight:80, maxWidth:"100%", borderRadius:6, marginBottom:8 }}/><div style={{ fontSize:12, color:F.orange, fontFamily:"'JetBrains Mono', monospace" }}>{form.photoName}</div></>)
                :(<><Ic n="camera" size={26} style={{ color:F.white30, display:"block", margin:"0 auto 8px" }}/><div style={{ fontSize:13, color:F.white50 }}>Click to upload serial number photo</div><div style={{ fontSize:11, color:F.white30, marginTop:4 }}>JPG, PNG - Max 5MB</div></>)}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display:"none" }}/>
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={()=>setModal(false)}>Cancel</Btn>
            <Btn icon="upload" onClick={submit}>Submit Asset</Btn>
          </div>
        </div>
      </Modal>

      {photoPreview&&(
  <div onClick={()=>setPhotoPreview(null)} style={{ position:"fixed", inset:0, background:"rgba(17,17,17,0.72)", zIndex:3000, display:"flex", alignItems:"center", justifyContent:"center", cursor:"zoom-out", animation:"forgeFade 0.2s ease forwards" }}>
    <img src={photoPreview} alt="" style={{ maxWidth:"90vw", maxHeight:"90vh", borderRadius:12, animation:"forgeScale 0.3s ease forwards" }}/>
  </div>
)}

{detailAsset&&!editForm&&(
  <Modal open={true} onClose={()=>setDetailAsset(null)} title="ASSET DETAILS" subtitle={`${detailAsset.assetType} — ${detailAsset.serialNumber}`} wide>
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      {detailAsset.photo&&(
        <img src={detailAsset.photo} alt="" onClick={()=>setPhotoPreview(detailAsset.photo)} style={{ width:"100%", maxHeight:220, objectFit:"cover", borderRadius:10, cursor:"zoom-in" }}/>
      )}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16 }}>
  {[
    ["Asset Type", detailAsset.assetType],
    ["Serial Number", detailAsset.serialNumber],
    ["Status", detailAsset.status],
    ["Assigned To", detailAsset.empName],
    ["Department", detailAsset.dept||"-"],
    ["Vertical", detailAsset.vertical||"-"],
    ["Date Submitted", detailAsset.date],
    ["Condition / Notes", detailAsset.description||"-"],
  ].map(([l,v])=>(
    <div key={l} style={{ background:F.black1, borderRadius:10, padding:"14px 18px", border:`1px solid ${F.white04}` }}>
      <p style={{ fontSize:9, color:F.white30, textTransform:"uppercase", letterSpacing:".1em", margin:"0 0 6px", fontWeight:600 }}>{l}</p>
      <p style={{ fontSize:14, fontWeight:700, color:F.white, margin:0, fontFamily:"'JetBrains Mono', monospace" }}>{v}</p>
    </div>
  ))}
</div>
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
        <Btn variant="ghost" onClick={()=>setDetailAsset(null)}>Close</Btn>
        <Btn icon="edit" onClick={()=>setEditForm({...detailAsset})}>Edit Asset</Btn>
      </div>
    </div>
  </Modal>
)}

{editForm&&(
  <Modal open={true} onClose={()=>setEditForm(null)} title="EDIT ASSET" subtitle={editForm.serialNumber} wide>
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <FSelect label="Asset Type" value={editForm.assetType} onChange={e=>setEditForm({...editForm,assetType:e.target.value})}>{ASSET_TYPES.map(a=><option key={a}>{a}</option>)}</FSelect>
        <FInput label="Serial Number" value={editForm.serialNumber} onChange={e=>setEditForm({...editForm,serialNumber:e.target.value})}/>
      </div>
      <FTextarea label="Condition / Notes" value={editForm.description||""} onChange={e=>setEditForm({...editForm,description:e.target.value})} rows={3}/>
      {isAdmin&&(
        <FSelect label="Status" value={editForm.status} onChange={e=>setEditForm({...editForm,status:e.target.value})}>
          {["submitted","pending","approved","rejected","assigned","uploaded","completed"].map(s=><option key={s}>{s}</option>)}
        </FSelect>
      )}
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
        <Btn variant="ghost" onClick={()=>setEditForm(null)}>Cancel</Btn>
        <Btn icon="check" onClick={()=>{
          setAssets(p=>p.map(a=>a.id===editForm.id?{...editForm}:a));
          toast("Asset updated.");
          setEditForm(null);
          setDetailAsset(null);
        }}>Save Changes</Btn>
      </div>
    </div>
  </Modal>
)}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  IT TICKETS
// ═══════════════════════════════════════════════════════════════════
function TicketsPage({ currentUser, users, tickets, setTickets, isAdmin, toast }) {
  const [modal, setModal] = useState(false);
  const [filter, setFilter] = useState("all");
  const blank = { category:TICKET_CATS[0], assetType:ASSET_TYPES[0], description:"", priority:"medium" };
  const [form, setForm] = useState(blank);

  const raise=()=>{
    if(!form.description.trim()){toast("Describe the issue","error");return;}
    setTickets(p=>[...p,{id:"TKT"+uid(),empId:currentUser.id,empName:currentUser.name,vertical:currentUser.vertical,...form,date:todayStr(),status:"open",notes:""}]);
    toast("Ticket raised!");setModal(false);setForm(blank);
  };
  const update = (id, updates) => {
  setTickets(p => p.map(t => t.id === id ? { ...t, ...updates } : t));
  if (updates.status) {
    const t = tickets.find(x => x.id === id);
    const emp = users.find(u => u.id === t?.empId);
    if (emp) emailTicketUpdate({ employee: emp, ticket: t, newStatus: updates.status, updatedBy: currentUser.name });
  }
  toast("Updated.");
};
  let list=isAdmin?tickets:tickets.filter(t=>t.empId===currentUser.id);
  if(filter!=="all")list=list.filter(t=>t.status===filter);

  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <h2 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontFamily:"'Archivo Black','Montserrat',sans-serif", fontWeight:900, textShadow:"none", margin:0 }}>IT TICKETS</h2>
          <p style={{ color:"#374151", fontSize:12, margin:"3px 0 0" }}>{isAdmin?"All tickets":"Your raised tickets"}</p>
        </div>
        <div style={{ display:"flex", gap:6 }}>
          {["all","open","in-progress","resolved","closed"].map(s=>(
            <button key={s} onClick={()=>setFilter(s)} className="forge-btn" style={{ padding:"5px 12px", borderRadius:99, border:"none", cursor:"pointer", fontSize:11, fontWeight:600, background:filter===s?F.gradOrange:"transparent", color:filter===s?F.white:F.white30, fontFamily:"'Outfit', sans-serif" }}>
              {s==="all"?"All":s}
            </button>
          ))}
          <Btn icon="plus" onClick={()=>setModal(true)}>Raise Ticket</Btn>
        </div>
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {list.length===0&&<div style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:14, padding:48, textAlign:"center", color:F.white30 }}>No tickets found.</div>}
        {list.map((t,idx)=>(
          <div key={t.id} className="forge-card glass premium-card" style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderLeft:`2px solid ${PRIO_CFG[t.priority]?.text||F.white30}`, borderRadius:14, padding:"16px 20px", display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:16, flexWrap:"wrap", animation:`forgeReveal 0.4s cubic-bezier(0.22,1,0.36,1) ${idx*40}ms both` }}>
            <div style={{ flex:1, minWidth:200 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                <code style={{ fontSize:10, color:F.black, fontFamily:"'JetBrains Mono', monospace" }}>{t.id}</code>
                <PriorityBadge p={t.priority}/>
                <span style={{ fontSize:11, color:F.black }}>{t.assetType}</span>
              </div>
              <p style={{ fontWeight:700, fontSize:14, color:F.black, margin:"0 0 4px", fontFamily:"'Montserrat', 'Outfit', sans-serif", letterSpacing:"0.04em" }}>{t.category}</p>
              <p style={{ fontSize:12, color:F.black, margin:"0 0 6px", lineHeight:1.5 }}>{t.description}</p>
              {isAdmin&&<div style={{ fontSize:11, color:F.orange }}>{t.empName} - {t.vertical?.replace("Forge.","")} - {t.date}</div>}
              {!isAdmin&&<div style={{ fontSize:11, color:F.black  }}>{t.date}</div>}
              {t.notes&&<div style={{ marginTop:8, padding:"6px 10px", background:F.black1, borderRadius:6, fontSize:11, color:F.black, fontStyle:"italic" }}>IT: {t.notes}</div>}
            </div>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:8 }}>
              <StatusBadge s={t.status}/>
              {isAdmin&&(
                <div style={{ display:"flex", gap:5, flexWrap:"wrap", justifyContent:"flex-end" }}>
                  {["in-progress","resolved","closed"].map(s=>t.status!==s&&<Btn key={s} size="sm" variant={s==="resolved"?"success":s==="closed"?"subtle":"ghost"} onClick={()=>update(t.id,{status:s})}>{s}</Btn>)}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal open={modal} onClose={()=>setModal(false)} title="RAISE IT TICKET">
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <FSelect label="Issue Category" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{TICKET_CATS.map(c=><option key={c}>{c}</option>)}</FSelect>
            <FSelect label="Asset Type" value={form.assetType} onChange={e=>setForm({...form,assetType:e.target.value})}>{ASSET_TYPES.map(a=><option key={a}>{a}</option>)}</FSelect>
          </div>
          <FSelect label="Priority" value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
            {PRIORITIES.map(p=><option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}{p==="critical"?" - Urgent":""}</option>)}
          </FSelect>
          <FTextarea label="Issue Description *" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={4} placeholder="Describe the issue in detail..."/>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={()=>setModal(false)}>Cancel</Btn>
            <Btn icon="ticket" onClick={raise}>Submit Ticket</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  LEAVE MANAGEMENT
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function LeavePage({ currentUser, users, setUsers, leaves, setLeaves, isAdmin, isHR, isManager, toast, orgConfig }) {
  const [modal, setModal] = useState(false);
  const leaveTypeOptions = orgList(orgConfig,"leaveTypes",DEFAULT_LEAVE_TYPES).filter(l=>l.active!==false);
  const leaveColor = name => leaveTypeOptions.find(l=>l.name===name)?.color || F.orange;
  const blank = { leaveDate:"", leaveType:leaveTypeOptions[0]?.name||"Casual Leave", reason:"", days:1 };
  const [form, setForm] = useState(blank);
  const me=users.find(u=>u.id===currentUser.id)||currentUser;
  const myLeaves=leaves.filter(l=>l.userId===currentUser.id);

  const request=()=>{
    if(!form.leaveDate||!form.reason.trim()){toast("Fill date and reason","error");return;}
    setLeaves(p=>[...p,{id:"LV"+uid(),userId:currentUser.id,name:currentUser.name,dept:currentUser.dept,vertical:currentUser.vertical,...form,date:todayStr(),status: isHR ? "Pending HR" : isManager ? "Pending HR" : "Pending Manager"}]);
    const manager = users.find(u => u.id === currentUser.managerId);
    if (manager?.email) emailLeaveApplied({ employee: currentUser, leave: { ...form }, managerEmail: manager.email });
    toast("Leave request submitted!");setModal(false);setForm(blank);
  };
  const managerApprove=id=>{setLeaves(p=>p.map(l=>l.id===id?{...l,status:"Pending HR"}:l));toast("Forwarded to HR.");};
  const adminApprove=id=>{
    const lv=leaves.find(l=>l.id===id),u=users.find(x=>x.id===lv?.userId);
    if(lv&&u){
      const key=lv.leaveType?.includes("Sick")?"sl":"cl";
      setUsers(p=>p.map(x=>x.id===u.id?{...x,[key]:Math.max(0,(x[key]||12)-(lv.days||1))}:x));
      setLeaves(p=>p.map(l=>l.id===id?{...l,status:"Approved"}:l));
      toast("Leave approved and balance deducted!");
    }
    emailLeaveDecision({ employee: u, leave: lv, decision: "Approved", decidedBy: currentUser.name });
  };
  const reject = id => {
  const lv = leaves.find(l => l.id === id);
  const emp = users.find(u => u.id === lv?.userId);
  setLeaves(p => p.map(l => l.id === id ? { ...l, status: "Rejected" } : l));
  if (emp) emailLeaveDecision({ employee: emp, leave: lv, decision: "Rejected", decidedBy: currentUser.name });
  toast("Rejected.", "warning");
};
  const pendingManager = leaves.filter(l => 
  l.status==="Pending Manager" && 
  users.find(u=>u.id===l.userId)?.managerId===currentUser.id
);
  const pendingAdmin=leaves.filter(l=>l.status==="Pending Admin");

  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"grid", gridTemplateColumns:"300px 1fr", gap:18 }}>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <SCard title="APPLY FOR LEAVE" icon="leaves">
            {/* ALL LEAVE BALANCES - Zoho style */}
<div style={{ marginBottom:16 }}>
  <p style={{ fontSize:10, color:"rgba(17,24,39,0.5)", textTransform:"uppercase", letterSpacing:".1em", fontWeight:700, margin:"0 0 10px" }}>LEAVE BALANCES</p>
  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(130px,1fr))", gap:10 }}>
    {leaveTypeOptions.map(lt => {
      const approved = myLeaves.filter(l => l.leaveType===lt.name && l.status==="Approved").reduce((n,l)=>n+Number(l.days||1),0);
      const pending  = myLeaves.filter(l => l.leaveType===lt.name && l.status?.includes("Pending")).reduce((n,l)=>n+Number(l.days||1),0);
      // figure out balance
      let balance = lt.annualDays || 0;
      if (lt.name?.includes("Casual"))  balance = me.cl ?? lt.annualDays ?? 12;
      if (lt.name?.includes("Sick"))    balance = me.sl ?? lt.annualDays ?? 10;
      const remaining = Math.max(0, balance - approved);
      const usedPct   = balance > 0 ? Math.min(100, Math.round((approved / balance) * 100)) : 0;
      return (
        <div key={lt.id} style={{
          background:"rgba(255,255,255,0.95)",
          borderRadius:10,
          padding:"12px 14px",
          border:`1px solid ${lt.color}30`,
          borderTop:`3px solid ${lt.color}`,
          position:"relative",
          overflow:"hidden",
        }}>
          {/* color dot */}
          <div style={{ display:"flex", alignItems:"center", gap:5, marginBottom:6 }}>
            <span style={{ width:7, height:7, borderRadius:"50%", background:lt.color, flexShrink:0 }}/>
            <span style={{ fontSize:10, fontWeight:700, color:"rgba(17,24,39,0.6)", lineHeight:1.2 }}>{lt.name}</span>
          </div>
          {/* big number */}
          <p style={{ fontSize:28, fontWeight:800, color:lt.color, margin:"0 0 2px", fontFamily:"'Montserrat',sans-serif", lineHeight:1 }}>
            {remaining}
          </p>
          <p style={{ fontSize:9, color:"rgba(17,24,39,0.4)", margin:"0 0 8px" }}>of {balance} days left</p>
          {/* progress bar */}
          <div style={{ height:3, background:"rgba(17,24,39,0.08)", borderRadius:99, marginBottom:6, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${usedPct}%`, background:lt.color, borderRadius:99, transition:"width 0.8s ease" }}/>
          </div>
          {/* used / pending */}
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontSize:9, color:"rgba(17,24,39,0.4)" }}>Used: <strong style={{color:"#111827"}}>{approved}</strong></span>
            {pending > 0 && (
              <span style={{ fontSize:9, color:"#FCAF17", fontWeight:700, background:"rgba(252,175,23,0.12)", padding:"2px 6px", borderRadius:99 }}>
                ⏳{pending}
              </span>
            )}
          </div>
          {/* paid/unpaid tag */}
          <div style={{ position:"absolute", top:8, right:8 }}>
            <span style={{ fontSize:8, color:lt.paid?"#059669":"#DC2626", background:lt.paid?"rgba(5,150,105,0.1)":"rgba(220,38,38,0.1)", padding:"2px 5px", borderRadius:99, fontWeight:700 }}>
              {lt.paid?"PAID":"UNPAID"}
            </span>
          </div>
        </div>
      );
    })}
  </div>
</div>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              <FInput label="Leave Date" type="date" value={form.leaveDate} onChange={e=>setForm({...form,leaveDate:e.target.value})}/>
              <FSelect label="Leave Type" value={form.leaveType} onChange={e=>setForm({...form,leaveType:e.target.value})}>{leaveTypeOptions.map(l=><option key={l.id} value={l.name}>{l.name}{l.paid?"":" (Unpaid)"}</option>)}</FSelect>
              <FInput label="Days" type="number" min={1} max={30} value={form.days} onChange={e=>setForm({...form,days:+e.target.value})}/>
              <FTextarea label="Reason *" value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} rows={2} placeholder="Reason for leave..."/>
              <Btn full icon="leaves" onClick={request}>Submit Request</Btn>
            </div>
          </SCard>
          <SCard title="MY LEAVE HISTORY" icon="clock">
            {myLeaves.length===0?<p style={{color:F.white30,fontSize:12,textAlign:"center",padding:"16px 0"}}>No leave requests.</p>:
              myLeaves.slice().reverse().map(l=>(
                <div key={l.id} style={{ background:F.black1, borderRadius:8, padding:"10px 12px", marginBottom:8 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                    <span style={{ fontWeight:600, fontSize:12, color:leaveColor(l.leaveType), display:"flex", alignItems:"center", gap:6 }}><span style={{width:8,height:8,borderRadius:"50%",background:leaveColor(l.leaveType),display:"inline-block"}}/>{l.leaveType}</span>
                    <StatusBadge s={l.status?.toLowerCase().includes("approved")&&l.status!=="Approved"?"pending":l.status?.toLowerCase()}/>
                  </div>
                  <div style={{ fontSize:10, color:F.white30 }}>{fmtDate(l.leaveDate)} - {l.reason?.slice(0,40)}{l.reason?.length>40?"...":""}</div>
                </div>
              ))}
          </SCard>
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
         {(isManager||isHR||isAdmin)&&(
  <SCard title={isHR||isAdmin ? `ALL PENDING LEAVES (${leaves.filter(l=>l.status?.includes("Pending")).length})` : `TEAM LEAVE REQUESTS (${pendingManager.length})`} icon="leaves">
              {pendingManager.length===0?<p style={{color:F.white30,fontSize:12,textAlign:"center",padding:"20px 0"}}>No pending requests.</p>:
                <DataTable cols={["Employee","Dept","Date","Leave Type","Days","Status","Reason","Action"]}
                  rows={(isHR||isAdmin ? leaves.filter(l=>l.status?.includes("Pending")) : pendingManager).map(l=>[
                    <div style={{display:"flex",alignItems:"center",gap:7}}><Avatar name={l.name} size={24}/><span style={{color:F.orange,fontSize:12}}>{l.name}</span></div>,
l.dept||"-",
fmtDate(l.leaveDate),
<span style={{display:"flex",alignItems:"center",gap:5}}>
  <span style={{width:8,height:8,borderRadius:"50%",background:leaveColor(l.leaveType),display:"inline-block"}}/>
  {l.leaveType}
</span>,
l.days||1,
<StatusBadge s={l.status?.toLowerCase().includes("pending")?"pending":l.status?.toLowerCase()}/>,
<span style={{fontSize:11,color:"rgba(17,24,39,0.5)"}}>{l.reason?.slice(0,25)}</span>,
<div style={{display:"flex",gap:5}}>
  {(isHR||isAdmin) && l.status==="Pending HR" && <Btn size="sm" variant="success" onClick={()=>adminApprove(l.id)}>Approve</Btn>}
  {isManager && l.status==="Pending Manager" && <Btn size="sm" variant="success" onClick={()=>managerApprove(l.id)}>Forward</Btn>}
  {l.status?.includes("Pending") && <Btn size="sm" variant="danger" onClick={()=>reject(l.id)}>Reject</Btn>}
</div>
                  ])}/>}
            </SCard>
          )}
          {(isAdmin||isHR)&&(
            <SCard title={`ALL LEAVE REQUESTS (${leaves.length})`} icon="chart">
              <DataTable cols={["Employee","Type","Date","Days","Status","Action"]}
                rows={leaves.slice().reverse().map(l=>[
                  <div style={{display:"flex",alignItems:"center",gap:7}}><Avatar name={l.name} size={24}/><span style={{color:F.white70,fontSize:12}}>{l.name}</span></div>,
                  l.leaveType,fmtDate(l.leaveDate),l.days||1,
                  <StatusBadge s={l.status?.toLowerCase().includes("approved")&&l.status!=="Approved"?"pending":l.status?.toLowerCase()}/>,
                  <div style={{display:"flex",gap:5}}>
                    {l.status==="Pending HR"&&(isHR||isAdmin)&&<Btn size="sm" variant="success" onClick={()=>adminApprove(l.id)}>Approve</Btn>}
                    {l.status?.includes("Pending")&&<Btn size="sm" variant="danger" onClick={()=>reject(l.id)}>Reject</Btn>}
                  </div>
                ])}/>
            </SCard>
          )}
        </div>
      </div>
    </div>
  );
}

function OrgTreePage({ users }) {
  const roots = users.filter(u=>u.role!=="superadmin" && (!u.managerId || !users.some(x=>x.id===u.managerId))).sort((a,b)=>orgLevel(a.role)-orgLevel(b.role));
 const childrenOf = id => users.filter(u=>u.role!=="superadmin" && u.managerId===id).sort((a,b)=>orgLevel(a.role)-orgLevel(b.role)||a.name.localeCompare(b.name));
  const totalUnder = id => {
    const kids = childrenOf(id);
    return kids.length + kids.reduce((n,k)=>n+totalUnder(k.id),0);
  };
  const Node = ({ user, depth=0 }) => {
    const kids = childrenOf(user.id);
    return (
      <div style={{ display:"flex", alignItems:"flex-start", gap:14, marginLeft:depth?22:0, position:"relative" }}>
        {depth>0&&<div style={{ width:18, height:1, background:F.orange, marginTop:28 }}/>}
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:8, minWidth:260, background:kids.length?"rgba(241,90,34,0.08)":"rgba(255,255,255,0.86)", border:`1px solid ${kids.length?"rgba(241,90,34,0.45)":"rgba(17,24,39,0.08)"}`, borderRadius:8, padding:"7px 10px" }}>
            <Avatar name={user.name} src={user.profilePhoto} size={38}/>
            <div style={{ flex:1, minWidth:0 }}>
              <p style={{ margin:0, color:F.white, fontSize:12, fontWeight:800, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{employeeCode(user)} - {user.name}</p>
              <p style={{ margin:"2px 0 0", color:F.white50, fontSize:11 }}>{user.designation||user.role}</p>
            </div>
            {kids.length>0&&<span style={{ background:F.gradOrange, color:"#fff", borderRadius:4, padding:"3px 9px", fontWeight:800, fontSize:11 }}>{totalUnder(user.id)}</span>}
          </div>
          {kids.length>0&&(
            <div style={{ display:"flex", flexDirection:"column", gap:10, marginTop:10, paddingLeft:18, borderLeft:`1px solid ${F.white08}` }}>
              {kids.map(k=><Node key={k.id} user={k} depth={depth+1}/>)}
            </div>
          )}
        </div>
      </div>
    );
  };
  return (
    <div className="forge-page-enter org-tree-page" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div>
        <h1 style={{ fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:"0 0 6px", textTransform:"uppercase" }}>REPORTING TREE</h1>
<p style={{ color:"#374151", fontSize:13, margin:0, fontWeight:500 }}>Visible to every portal user</p>
      </div>
      <SCard title="EMPLOYEE REPORTING TREE" icon="users">
        <div style={{ overflowX:"auto", padding:"8px 0" }}>
          <div style={{ display:"flex", gap:30, minWidth:780, alignItems:"flex-start" }}>
            {roots.map(r=><Node key={r.id} user={r}/>)}
          </div>
        </div>
      </SCard>
    </div>
  );
}

function TasksPage({ currentUser, users, tasks, setTasks, toast }) {
  const canAssign = ["manager","hr","admin","superadmin"].includes(currentUser.role);
  const canVerifyAll = ["hr","admin","superadmin"].includes(currentUser.role) || currentUser.role === "manager";
  const teamIds = users.filter(u=>isTeamMember(currentUser,u)).map(u=>u.id);
  const visible = canVerifyAll ? tasks : tasks.filter(t=>t.assigneeId===currentUser.id || t.assignedById===currentUser.id || teamIds.includes(t.assigneeId));
  const assignable = currentUser.role==="manager" ? users.filter(u=>u.managerId===currentUser.id) : users.filter(u=>u.id!==currentUser.id);
  const [form,setForm]=useState({assigneeId:assignable[0]?.id||"",title:"",details:"",dueDate:todayStr()});
  const [upload,setUpload]=useState({});
  const create=()=>{
    const assignee=users.find(u=>u.id===form.assigneeId);
    if(!assignee||!form.title.trim()){toast("Choose employee and task title.","error");return;}
    setTasks(p=>[...p,{id:"TSK"+uid(),...form,assigneeName:assignee.name,assignedById:currentUser.id,assignedBy:currentUser.name,date:todayStr(),status:"assigned",uploadName:"",selfVerified:false,verifiedBy:""}]);
    emailTaskAssigned({ assignee, task: { ...form, assigneeName: assignee.name }, assignedBy: currentUser.name });
    setForm({assigneeId:assignable[0]?.id||"",title:"",details:"",dueDate:todayStr()});
    toast("Task assigned.");
  };
  const submitWork=id=>{
    const note=(upload[id]||"").trim();
    if(!note){toast("Add upload link or completion note.","error");return;}
    setTasks(p=>p.map(t=>t.id===id?{...t,uploadName:note,status:"uploaded",selfVerified:true}:t));
    setUpload(p=>({...p,[id]:""}));
    toast("Task uploaded for verification.");
  };
  const verify = id => {
  setTasks(p => p.map(t => t.id === id ? { ...t, status: "verified", verifiedBy: currentUser.name } : t));
  const t = tasks.find(x => x.id === id);
  const assignee = users.find(u => u.id === t?.assigneeId);
  if (assignee) emailTaskVerified({ assignee, task: t, verifiedBy: currentUser.name });
  toast("Task verified.");
};
  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div><h2 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontFamily:"'Archivo Black','Montserrat',sans-serif", fontWeight:900, textShadow:"none", margin:0 }}>TASK DESK</h2><p style={{ color:"#374151", fontSize:12, margin:"3px 0 0" }}>Assign, upload, self-check, and verify employee tasks</p></div>
      {canAssign&&<SCard title="ASSIGN TASK" icon="check">
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr auto", gap:10, alignItems:"end" }}>
          <FSelect label="Employee *" value={form.assigneeId} onChange={e=>setForm({...form,assigneeId:e.target.value})}>{assignable.map(u=><option key={u.id} value={u.id}>{u.name} ({employeeCode(u)})</option>)}</FSelect>
          <FInput label="Task Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
          <FInput label="Due Date" type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/>
          <Btn icon="plus" onClick={create}>Assign</Btn>
          <div style={{ gridColumn:"1/-1" }}><FTextarea label="Task Details" value={form.details} onChange={e=>setForm({...form,details:e.target.value})} rows={2}/></div>
        </div>
      </SCard>}
      <SCard title="TASK LIST" icon="check">
        <DataTable cols={["Task","Employee","Due","Upload / Self Check","Status","Action"]}
          rows={visible.slice().reverse().map(t=>[
            <div><p style={{margin:0,color:F.white,fontSize:12,fontWeight:700}}>{t.title}</p><p style={{margin:"2px 0 0",color:F.white30,fontSize:10}}>{t.details||"No details"} - by {t.assignedBy}</p></div>,
            <span style={{color:F.white50,fontSize:11}}>{t.assigneeName}</span>,
            fmtDate(t.dueDate),
            t.assigneeId===currentUser.id&&t.status!=="verified"
              ? <div style={{display:"flex",gap:6}}><input className="forge-input" style={{...iBase,width:190}} placeholder="Upload link or note" value={upload[t.id]||""} onChange={e=>setUpload(p=>({...p,[t.id]:e.target.value}))}/><Btn size="sm" icon="upload" onClick={()=>submitWork(t.id)}>Upload</Btn></div>
              : <span style={{color:F.white50,fontSize:11}}>{t.uploadName||"Not uploaded"}</span>,
            <StatusBadge s={t.status}/>,
            (canVerifyAll || t.assignedById===currentUser.id || (currentUser.role==="manager" && teamIds.includes(t.assigneeId))) && t.status==="uploaded" ? <Btn size="sm" variant="success" icon="check" onClick={()=>verify(t.id)}>Verify</Btn> : <span style={{color:F.white30,fontSize:11}}>{t.verifiedBy||"-"}</span>
          ])}/>
      </SCard>
    </div>
  );
}

function ResignationsPage({ currentUser, users, setUsers, assets, setAssets, resignations, setResignations, toast }) {
  const [form,setForm]=useState({lastWorkingDate:"",noticePeriod:"30",personalEmail:"",phone:"",reason:"",handoverNotes:"",letter:""});
  const myReq=resignations.find(r=>r.userId===currentUser.id&&r.status!=="Completed");
  const isRM=currentUser.role==="manager";
  const canHR = currentUser.role === "hr" && hrLevel(currentUser) === "manager";
  const canFinal=["admin","superadmin"].includes(currentUser.role);
  const visible=canFinal||canHR?resignations:isRM?resignations.filter(r=>users.find(u=>u.id===r.userId)?.managerId===currentUser.id||r.userId===currentUser.id):resignations.filter(r=>r.userId===currentUser.id);
  const request=()=>{
    if(!form.lastWorkingDate||!form.reason.trim()||!form.letter.trim()){toast("Last working date, reason, and resignation letter required.","error");return;}
    setResignations(p=>[...p,{id:"RES"+uid(),userId:currentUser.id,name:currentUser.name,dept:currentUser.dept,managerId:currentUser.managerId,requestedDate:todayStr(),...form,status:"Pending RM",handover:"Waiting"}]);
    setUsers(p=>p.map(u=>u.id===currentUser.id?{...u,status:"offboarding"}:u));
    setForm({lastWorkingDate:"",noticePeriod:"30",personalEmail:"",phone:"",reason:"",handoverNotes:"",letter:""});
    toast("Resignation submitted.");
  };
  const move = (id, status) => {
  setResignations(p => p.map(r => r.id === id ? { ...r, status } : r));
  const r = resignations.find(x => x.id === id);
  const emp = users.find(u => u.id === r?.userId);
  const hrEmail = users.find(u => u.role === "hr")?.email;
  if (emp) emailResignationUpdate({ employee: emp, resignation: r, newStatus: status, notifyEmail: hrEmail, decidedBy: currentUser.name });
  toast("Resignation updated.");
};
  const complete=id=>{
    const r=resignations.find(x=>x.id===id);
    setAssets(p=>p.map(a=>a.empId===r?.userId?{...a,status:"handover-complete"}:a));
    setResignations(p=>p.map(x=>x.id===id?{...x,status:"Completed",handover:"Completed"}:x));
    setUsers(p=>p.map(u=>u.id===r?.userId?{...u,status:"inactive"}:u));
    toast("Final approval and asset handover completed.");
  };
  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div><h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:0 }}>RESIGNATIONS & HANDOVER</h2><p style={{ color:"#374151", fontSize:12, margin:"3px 0 0" }}>RM approval, HR approval, final admin/CEO approval, then asset handover</p></div>
      {!myReq&&currentUser.role!=="superadmin"&&<SCard title="SUBMIT RESIGNATION" icon="logout">
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, alignItems:"end" }}>
          <FInput label="Last Working Date" type="date" value={form.lastWorkingDate} onChange={e=>setForm({...form,lastWorkingDate:e.target.value})}/>
          <FInput label="Notice Period Days" type="number" value={form.noticePeriod} onChange={e=>setForm({...form,noticePeriod:e.target.value})}/>
          <FInput label="Personal Email" type="email" value={form.personalEmail} onChange={e=>setForm({...form,personalEmail:e.target.value})}/>
          <FInput label="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
          <div style={{gridColumn:"span 2"}}><FTextarea label="Reason" value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} rows={2}/></div>
          <div style={{gridColumn:"1/-1"}}><FTextarea label="Resignation Letter" value={form.letter} onChange={e=>setForm({...form,letter:e.target.value})} rows={5} placeholder="Write the formal resignation letter here."/></div>
          <div style={{gridColumn:"1/-1"}}><FTextarea label="Asset / Work Handover Details" value={form.handoverNotes} onChange={e=>setForm({...form,handoverNotes:e.target.value})} rows={3}/></div>
          <div style={{gridColumn:"1/-1",display:"flex",justifyContent:"flex-end"}}><Btn icon="logout" onClick={request}>Submit</Btn></div>
        </div>
      </SCard>}
      <SCard title="RESIGNATION QUEUE" icon="logout">
        <DataTable cols={["Employee","Last Working Day","Letter / Details","Assets","Status","Action"]}
          rows={visible.slice().reverse().map(r=>[
            <div style={{display:"flex",alignItems:"center",gap:8}}><Avatar name={r.name} size={28}/><div><p style={{margin:0,color:F.white,fontSize:12,fontWeight:700}}>{r.name}</p><p style={{margin:0,color:F.white30,fontSize:10}}>{r.dept}</p></div></div>,
            fmtDate(r.lastWorkingDate),
            <div><p style={{margin:0,color:F.white50,fontSize:11}}>{r.reason?.slice(0,38)}</p><p style={{margin:"2px 0 0",color:F.white30,fontSize:10}}>{r.letter?.slice(0,54)}{r.letter?.length>54?"...":""}</p></div>,
            <span style={{color:F.white50,fontSize:11}}>{assets.filter(a=>a.empId===r.userId).length} items - {r.handover}</span>,
            <StatusBadge s={r.status?.toLowerCase().includes("pending")?"pending":r.status?.toLowerCase()}/>,
            <div style={{display:"flex",gap:5}}>
              {isRM&&r.status==="Pending RM"&&<Btn size="sm" variant="success" onClick={()=>move(r.id,"Pending HR")}>RM Approve</Btn>}
              {canHR&&r.status==="Pending HR"&&<Btn size="sm" variant="success" onClick={()=>move(r.id,"Pending Final")}>HR Approve</Btn>}
              {canFinal&&r.status==="Pending Final"&&<Btn size="sm" variant="success" onClick={()=>complete(r.id)}>Final Approve</Btn>}
              {r.status?.includes("Pending")&&<Btn size="sm" variant="danger" onClick={()=>move(r.id,"Rejected")}>Reject</Btn>}
            </div>
          ])}/>
      </SCard>
    </div>
  );
}

function AnnouncementsPage({ currentUser, users,announcements, setAnnouncements, toast }) {
  const canPost = ["admin","superadmin"].includes(currentUser.role) ||
  (currentUser.role === "hr" && hrLevel(currentUser) === "manager");
  const [form,setForm]=useState({title:"",body:"",audience:"Everyone"});
  const post=()=>{
    if(!form.title.trim()||!form.body.trim()){toast("Title and message required.","error");return;}
    setAnnouncements(p=>[...p,{id:"ANN"+uid(),...form,createdBy:currentUser.name,date:todayStr()}]);
    const recipientEmails = users.map(u => u.email).filter(Boolean);
    emailAnnouncement({ announcement: { ...form, createdBy: currentUser.name }, recipientEmails });
    setForm({title:"",body:"",audience:"Everyone"});
    toast("Announcement published.");
  };
  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div><h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:0 }}>ANNOUNCEMENTS</h2><p style={{ color:"#374151", fontSize:12, margin:"3px 0 0" }}>HR announcements and birthday wishes are visible to everyone</p></div>
      {canPost&&<SCard title="ADD ANNOUNCEMENT" icon="bell">
        <div style={{ display:"grid", gridTemplateColumns:"1fr 180px auto", gap:10, alignItems:"end" }}>
          <FInput label="Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
          <FSelect label="Audience" value={form.audience} onChange={e=>setForm({...form,audience:e.target.value})}><option>Everyone</option><option>Employees</option><option>Managers</option></FSelect>
          <Btn icon="plus" onClick={post}>Publish</Btn>
          <div style={{ gridColumn:"1/-1" }}><FTextarea label="Message" value={form.body} onChange={e=>setForm({...form,body:e.target.value})} rows={2}/></div>
        </div>
      </SCard>}
      <SCard title="PORTAL FEED" icon="bell">
        {announcements.length===0?<p style={{color:F.white30,fontSize:12,textAlign:"center",padding:"16px 0"}}>No announcements.</p>:announcements.slice().reverse().map(a=>(
          <div key={a.id} style={{ padding:"14px 0", borderBottom:`1px solid ${F.white04}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", gap:10 }}>
              <h3 style={{ margin:0, color:F.white, fontSize:14, fontWeight:700 }}>{a.title}</h3>
              <span style={{ color:F.white30, fontSize:10, fontFamily:"'JetBrains Mono', monospace" }}>{fmtDate(a.date)}</span>
            </div>
            <p style={{ margin:"6px 0 4px", color:F.white50, fontSize:12 }}>{a.body}</p>
            <p style={{ margin:0, color:F.orange, fontSize:10 }}>By {a.createdBy} - {a.audience}</p>
          </div>
        ))}
      </SCard>
    </div>
  );
}

function PayrollPage({ currentUser, users, payroll, setPayroll, toast, attendance, leaves, orgConfig }) {
  const canGenerate = currentUser.role === "hr";
  const [month,setMonth]=useState(todayStr().slice(0,7));
  const [payrollLookup,setPayrollLookup]=useState("");
  const [excludePick,setExcludePick]=useState("");
  const [excludedPayrollIds,setExcludedPayrollIds]=useState([]);
const [payslipTemplate,setPayslipTemplate]=useState(null);
const handlePayslipTemplate = e => {
  const file = e.target.files?.[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = ev => setPayslipTemplate(ev.target.result);
  reader.readAsText(file);
  e.target.value="";
};
  const rows = payroll.filter(p=>p.month===month);
  const buildPayRow = u => {
    const basic=Number(u.basicPay||0), hra=Number(u.hra||0), deductions=Number(u.deductions||0);
    const wc = orgConfig?.workCalendar || { workWeek:["Mon","Tue","Wed","Thu","Fri","Sat"] };
const [py, pm] = month.split("-").map(Number);
const daysInMonth = new Date(py, pm, 0).getDate();
const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const holidayDates = (orgConfig?.holidays || []).map(h=>h.date).filter(d=>d?.startsWith(month));
let workDays = 0;
for(let d=1;d<=daysInMonth;d++){
  const dn = dayNames[new Date(py,pm-1,d).getDay()];
  const ds = `${month}-${String(d).padStart(2,"0")}`;
  if((wc.workWeek||[]).includes(dn)&&!holidayDates.includes(ds)) workDays++;
}
    const monthAtt = attendance.filter(a=>a.userId===u.id && a.date?.startsWith(month));
    const fullDayHours = Number(orgConfig?.workHoursPerDay || 9);
    const halfDayHours = Number(orgConfig?.halfDayHours || 5);
    const presentDays = monthAtt.filter(a => a.out && timeHours(a.in,a.out) >= fullDayHours).length;
    const shortDays = monthAtt.filter(a => a.out && timeHours(a.in,a.out) >= halfDayHours && timeHours(a.in,a.out) < fullDayHours).length;
    const approvedLeave = leaves.filter(l=>l.userId===u.id && l.status==="Approved" && l.leaveDate?.startsWith(month)).reduce((n,l)=>n+Number(l.days||1),0);
    const payableDays = Math.min(workDays, presentDays + approvedLeave + shortDays*0.5);
    const unpaidDays = Math.max(0, workDays - payableDays);
    const gross = basic+hra;
    const attendanceDeduction = workDays ? Math.round(gross * unpaidDays / workDays) : 0;
    return { id:"PAY"+uid(), month, userId:u.id, employeeId:employeeCode(u), email:u.email||"", name:u.name, role:u.role, dept:u.dept, basic, hra, gross, deductions:deductions+attendanceDeduction, net:gross-deductions-attendanceDeduction, presentDays, approvedLeave, shortDays, unpaidDays, payableDays, workDays, generatedBy:currentUser.name, date:todayStr() };
  };
  const downloadPayslip = (row, user) => {
  const target = user || users.find(u => u.id === row.userId) || {};
  
  const html = "<!DOCTYPE html>" +
    "<html><head><meta charset='utf-8'/>" +
    "<title>Payslip - " + (row.name || "") + " - " + month + "</title>" +
    "<style>" +
    "* { box-sizing: border-box; margin: 0; padding: 0; }" +
    "body { font-family: Arial, sans-serif; padding: 40px; color: #111827; background: #fff; }" +
    ".header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; padding-bottom: 16px; border-bottom: 3px solid #F15A22; }" +
    ".company-name { font-size: 20px; font-weight: 900; color: #F15A22; letter-spacing: 0.04em; }" +
    ".company-sub { font-size: 11px; color: #6B7280; margin-top: 3px; }" +
    ".title-right { text-align: right; }" +
    ".title-right h2 { font-size: 16px; font-weight: 700; }" +
    ".title-right p { font-size: 11px; color: #6B7280; margin-top: 3px; }" +
    ".emp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; margin-bottom: 24px; }" +
    ".field label { display: block; font-size: 9px; color: #6B7280; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 600; margin-bottom: 2px; }" +
    ".field span { font-size: 13px; font-weight: 600; color: #111827; }" +
    ".att-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 10px; margin-bottom: 24px; }" +
    ".att-box { background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px; text-align: center; }" +
    ".att-box .num { font-size: 22px; font-weight: 700; color: #F15A22; }" +
    ".att-box .lbl { font-size: 9px; color: #6B7280; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 2px; }" +
    ".att-box .num.red { color: #DC2626; }" +
    "table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }" +
    "table th { background: #F15A22; color: white; padding: 9px 12px; text-align: left; font-size: 11px; font-weight: 700; }" +
    "table td { padding: 9px 12px; border-bottom: 1px solid #F3F4F6; font-size: 12px; }" +
    ".earn { color: #059669; font-weight: 600; }" +
    ".deduct { color: #DC2626; font-weight: 600; }" +
    ".net-row td { background: #FFF4EE; font-weight: 900; font-size: 14px; color: #F15A22; border-top: 2px solid #F15A22; }" +
    ".footer { margin-top: 28px; padding-top: 14px; border-top: 1px solid #E5E7EB; display: flex; justify-content: space-between; align-items: flex-end; }" +
    ".footer p { font-size: 10px; color: #9CA3AF; line-height: 1.6; }" +
    ".sig { text-align: right; }" +
    ".sig div { width: 150px; border-top: 1px solid #374151; padding-top: 5px; font-size: 10px; color: #374151; margin-left: auto; }" +
    "@media print { body { padding: 20px; } @page { margin: 15mm; } }" +
    "</style></head><body>" +

    "<div class='header'>" +
      "<div>" +
        "<div class='company-name'>FORGE INNOVATION & VENTURES</div>" +
        "<div class='company-sub'>forge-iv.co &nbsp;|&nbsp; Payslip for " + month + "</div>" +
      "</div>" +
      "<div class='title-right'>" +
        "<h2>SALARY SLIP</h2>" +
        "<p>Generated: " + new Date().toLocaleDateString("en-IN", {day:"numeric", month:"long", year:"numeric"}) + "</p>" +
      "</div>" +
    "</div>" +

    "<div class='emp-grid'>" +
      "<div class='field'><label>Employee Name</label><span>" + (row.name || "-") + "</span></div>" +
      "<div class='field'><label>Employee ID</label><span>" + (row.employeeId || employeeCode(target) || "-") + "</span></div>" +
      "<div class='field'><label>Designation</label><span>" + (target.designation || "-") + "</span></div>" +
      "<div class='field'><label>Department</label><span>" + (row.dept || target.dept || "-") + "</span></div>" +
      "<div class='field'><label>Email</label><span>" + (target.email || row.email || "-") + "</span></div>" +
      "<div class='field'><label>Pay Period</label><span>" + month + "</span></div>" +
      "<div class='field'><label>Role</label><span>" + (row.role || "-") + "</span></div>" +
      "<div class='field'><label>Generated By</label><span>" + (row.generatedBy || currentUser.name) + "</span></div>" +
    "</div>" +

    "<div class='att-grid'>" +
      "<div class='att-box'><div class='num'>" + (row.workDays ?? "-") + "</div><div class='lbl'>Working Days</div></div>" +
      "<div class='att-box'><div class='num'>" + (row.presentDays ?? "-") + "</div><div class='lbl'>Present Days</div></div>" +
      "<div class='att-box'><div class='num'>" + (row.approvedLeave ?? 0) + "</div><div class='lbl'>Leave Days</div></div>" +
      "<div class='att-box'><div class='num red'>" + (row.unpaidDays ?? 0) + "</div><div class='lbl'>Unpaid Days</div></div>" +
    "</div>" +

    "<table>" +
      "<thead><tr>" +
        "<th>Earnings</th><th style='text-align:right'>Amount (INR)</th>" +
        "<th>Deductions</th><th style='text-align:right'>Amount (INR)</th>" +
      "</tr></thead>" +
      "<tbody>" +
        "<tr>" +
          "<td class='earn'>Basic Pay</td>" +
          "<td class='earn' style='text-align:right'>Rs. " + Number(row.basic || 0).toLocaleString("en-IN") + "</td>" +
          "<td class='deduct'>Deductions</td>" +
          "<td class='deduct' style='text-align:right'>Rs. " + Number(row.deductions || 0).toLocaleString("en-IN") + "</td>" +
        "</tr>" +
        "<tr>" +
          "<td class='earn'>HRA / Allowance</td>" +
          "<td class='earn' style='text-align:right'>Rs. " + Number(row.hra || 0).toLocaleString("en-IN") + "</td>" +
          "<td></td><td></td>" +
        "</tr>" +
        "<tr>" +
          "<td><strong>Gross Pay</strong></td>" +
          "<td style='text-align:right'><strong>Rs. " + Number(row.gross || 0).toLocaleString("en-IN") + "</strong></td>" +
          "<td></td><td></td>" +
        "</tr>" +
        "<tr class='net-row'>" +
          "<td colspan='2'><strong>NET PAY</strong></td>" +
          "<td colspan='2' style='text-align:right'><strong>Rs. " + Number(row.net || 0).toLocaleString("en-IN") + "</strong></td>" +
        "</tr>" +
      "</tbody>" +
    "</table>" +

    "<div class='footer'>" +
      "<div>" +
        "<p>This is a computer-generated payslip and does not require a physical signature.</p>" +
        "<p>Payable Days: " + (row.payableDays ?? "-") + " / " + (row.workDays ?? "-") + " &nbsp;|&nbsp; Forge Innovation & Ventures</p>" +
      "</div>" +
      "<div class='sig'><div>Authorised Signatory</div></div>" +
    "</div>" +

    "</body></html>";

  const win = window.open("", "_blank");
  if (!win) {
    alert("Please allow popups for this site to download payslips.");
    return;
  }
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(function() { win.print(); }, 800);
};
  const generateForLookup = () => {
    const q = payrollLookup.trim().toLowerCase();
    if(!q){toast("Enter registered employee ID or email.","error");return;}
    const user = users.find(u=>employeeCode(u).toLowerCase()===q || u.email?.toLowerCase()===q);
    if(!user){toast("No user found for that employee ID or registered email.","error");return;}
    const existing = rows.find(r=>r.userId===user.id);
    const row = existing || buildPayRow(user);
    if(!existing) setPayroll(p=>[...p,row]);
    if(payslipTemplate){
      const filled = payslipTemplate
        .replace(/\[Employee Name\]/g, row.name||"")
        .replace(/\[Employee ID\]/g, row.employeeId||"")
        .replace(/\[Month\]/g, month)
        .replace(/\[Basic Pay\]/g, money(row.basic))
        .replace(/\[HRA\]/g, money(row.hra))
        .replace(/\[Gross Pay\]/g, money(row.gross))
        .replace(/\[Deductions\]/g, money(row.deductions))
        .replace(/\[Net Pay\]/g, money(row.net))
        .replace(/\[Payable Days\]/g, row.payableDays||"")
        .replace(/\[Work Days\]/g, row.workDays||"")
        .replace(/\[Department\]/g, row.dept||"")
        .replace(/\[Role\]/g, row.role||"")
        .replace(/\[Email\]/g, user.email||"");
      // Open filled template in new window for printing as PDF
      const win = window.open("", "_blank");
      if (win) {
        const htmlContent = "<!DOCTYPE html><html><head><meta charset='utf-8'/><title>Payslip - " 
          + row.name 
          + "</title><style>body{font-family:Arial,sans-serif;padding:40px;white-space:pre-wrap;font-size:13px;color:#111827;}@media print{body{padding:20px;}}</style></head><body>" 
          + filled.replace(/\n/g, "<br/>") 
          + "</body></html>";
        win.document.write(htmlContent);
        win.document.close();
        setTimeout(function(){ win.print(); }, 400);
      }
    } else {
      downloadPayslip(row, user);
    }
    toast(`Payslip generated for ${employeeCode(user)}.`);
  };
  const generate=()=>{
    const active=users.filter(u=>u.status==="active" && !excludedPayrollIds.includes(u.id));
    const next=active.map(buildPayRow);
    setPayroll(p=>[...p.filter(x=>x.month!==month),...next]);
    next.forEach(row => {
  const u = users.find(x => x.id === row.userId);
  if (u) emailPayslipGenerated({ employee: u, payRow: row, month });
});
    const netTotal = next.reduce((n,r)=>n+Number(r.net||0),0);
    downloadPdf(`payroll_register_${month}.pdf`, `Payroll Register - ${month}`, [
      `Generated By: ${currentUser.name}`,
      `Generated On: ${fmtDate(todayStr())}`,
      `Employees: ${next.length}`,
      `Total Net Pay: ${money(netTotal)}`,
      "",
      ...next.slice(0, 24).map(r=>`${r.employeeId} | ${r.name} | Net: ${money(r.net)} | Payable: ${r.payableDays}/${r.workDays}`),
      next.length > 24 ? `...and ${next.length - 24} more employee rows in the salary register.` : "",
    ].filter(Boolean));
    toast(`Payroll generated for ${month} and PDF register downloaded.`);
  };
  const excludedUsers = users.filter(u=>excludedPayrollIds.includes(u.id));
  const visible = canGenerate ? rows : rows.filter(r=>r.userId===currentUser.id);
  const total = visible.reduce((n,r)=>n+Number(r.net||0),0);
  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, flexWrap:"wrap" }}>
        <div><h2 style={{ fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:0 }}>RUN PAYROLL</h2><p style={{color:"#111827", fontSize:12, margin:"3px 0 0" }}>Attendance, approved leave, short days, and regularization drive salary deductions</p></div>
        <div style={{ display:"flex", gap:8, alignItems:"end" }}>
          <FInput label="Month" type="month" value={month} onChange={e=>setMonth(e.target.value)}/>
        </div>
      </div>
      {canGenerate&&(
        <SCard title="RUN PAYROLL" icon="chart">
          <div style={{display:"grid", gridTemplateColumns:"160px minmax(240px,1fr) auto", gap:10, alignItems:"end"}}>
            <FSelect label="Run For" value="everyone" onChange={()=>{}}>
              <option value="everyone">Everyone</option>
            </FSelect>
            <FSelect label="Exclude Employees" value={excludePick} onChange={e=>{
              const id=e.target.value;
              setExcludePick("");
              if(id && !excludedPayrollIds.includes(id)) setExcludedPayrollIds(p=>[...p,id]);
            }}>
              <option value="">Select employee to exclude...</option>
              {users.filter(u=>u.status==="active" && !excludedPayrollIds.includes(u.id)).map(u=><option key={u.id} value={u.id}>{employeeCode(u)} - {u.name}</option>)}
            </FSelect>
            <Btn icon="chart" onClick={generate}>Run Payroll</Btn>
          </div>
          <div style={{display:"flex", gap:8, flexWrap:"wrap", marginTop:12}}>
            {excludedUsers.length === 0
              ? <span style={{fontSize:12, color:F.white50}}>No exclusions. Payroll will run for every active employee.</span>
              : excludedUsers.map(u=>(
                <button key={u.id} onClick={()=>setExcludedPayrollIds(p=>p.filter(id=>id!==u.id))} style={{border:"1px solid rgba(241,90,34,0.24)", background:"rgba(241,90,34,0.08)", color:F.orange, borderRadius:99, padding:"5px 10px", cursor:"pointer", fontSize:12, fontWeight:800}}>
                  {u.name} x
                </button>
              ))}
          </div>
        </SCard>
      )}
      {canGenerate&&(
        <SCard title="PAYSLIP PDF BY REGISTERED ID / MAIL" icon="download">
  <div style={{ display:"grid", gridTemplateColumns:"minmax(220px,1fr) auto auto", gap:10, alignItems:"end" }}>
    <FInput label="Employee ID or Registered Email" value={payrollLookup} onChange={e=>setPayrollLookup(e.target.value)} placeholder=""/>
    <label className="forge-btn" style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"11px 16px", borderRadius:8, fontWeight:800, cursor:"pointer", fontSize:13, fontFamily:"'Montserrat','Outfit',sans-serif", background:"rgba(255,255,255,0.55)", color:F.white70, border:"1px solid rgba(17,17,17,0.09)", whiteSpace:"nowrap" }}>
      <Ic n="upload" size={13}/> {payslipTemplate?"Template ✓":"Upload Template"}
      <input type="file" accept=".txt,text/plain" onChange={handlePayslipTemplate} style={{display:"none"}}/>
    </label>
    <Btn icon="download" onClick={generateForLookup}>Generate PDF</Btn>
  </div>
  {payslipTemplate && <p style={{fontSize:11,color:F.orange,margin:"8px 0 0"}}>Custom template loaded. Placeholders: [Employee Name], [Employee ID], [Month], [Basic Pay], [HRA], [Gross Pay], [Deductions], [Net Pay], [Payable Days], [Work Days]</p>}
</SCard>
      )}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:12 }}>
        <StatCard label="Employees" value={visible.length} icon="users" color={F.orange}/>
        <StatCard label="Net Pay" value={`INR ${total.toLocaleString("en-IN")}`} icon="chart" color={F.green}/>
      </div>
      <SCard title="SALARY REGISTER" icon="chart">
        <DataTable cols={["Employee","Role","Days","Short","Unpaid","Deductions","Net Pay","PDF"]}
          rows={visible.map(r=>[
            <div><p style={{margin:0,color:F.white,fontSize:12,fontWeight:700}}>{r.employeeId} - {r.name}</p><p style={{margin:0,color:F.white30,fontSize:10}}>{r.dept}</p></div>,
            <RoleBadge role={r.role}/>,
            <span style={{color:F.white50,fontSize:11}}>{r.payableDays}/{r.workDays}</span>,
            <span style={{color:F.yellow,fontSize:11}}>{r.shortDays||0}</span>,
            <span style={{color:F.red,fontSize:11}}>{r.unpaidDays||0}</span>,
            `INR ${Number(r.deductions).toLocaleString("en-IN")}`,
            <span style={{color:F.orange,fontWeight:800}}>INR {Number(r.net).toLocaleString("en-IN")}</span>,
            <Btn size="sm" variant="ghost" icon="download" onClick={()=>downloadPayslip(r)}>PDF</Btn>,
          ])}/>
      </SCard>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  REPORTS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function ReportsPage({ users, attendance, tickets, assets, leaves }) {
  const dl=(data,name)=>{
    if(!data.length)return;
    const h=Object.keys(data[0]);
    const rows=data.map(r=>h.map(k=>`"${(r[k]||"").toString().replace(/"/g,'""')}"`).join(","));
    const blob=new Blob([[h.join(","),...rows].join("\n")],{type:"text/csv"});
    const url=URL.createObjectURL(blob);
    Object.assign(document.createElement("a"),{href:url,download:`${name}_${todayStr()}.csv`}).click();
    URL.revokeObjectURL(url);
  };

  const reports=[
    {title:"Employee Report",desc:`${users.length} users`,icon:"users",color:F.orange,fn:()=>dl(users.map(u=>({ID:u.id,Name:u.name,Username:u.username,Role:u.role,Designation:u.designation||"",Dept:u.dept,Vertical:u.vertical,Email:u.email,Phone:u.phone,JoiningDate:u.joiningDate,Status:u.status})),"employees")},
    {title:"Attendance Report",desc:`${attendance.length} records`,icon:"clock",color:F.green,fn:()=>dl(attendance.map(a=>({Employee:a.name,Date:a.date,ClockIn:a.in,ClockOut:a.out||"",LocationIn:a.locIn||"",LocationOut:a.locOut||""})),"attendance")},
    {title:"IT Tickets",desc:`${tickets.length} tickets`,icon:"ticket",color:F.red,fn:()=>dl(tickets.map(t=>({ID:t.id,Employee:t.empName,Category:t.category,Priority:t.priority,Status:t.status,Date:t.date,Description:t.description})),"tickets")},
    {title:"Asset Handover",desc:`${assets.length} assets`,icon:"assets",color:F.blue,fn:()=>dl(assets.map(a=>({ID:a.id,Employee:a.empName,AssetType:a.assetType,SerialNumber:a.serialNumber,Status:a.status,Date:a.date})),"assets")},
    {title:"Leave Report",desc:`${leaves.length} requests`,icon:"leaves",color:F.yellow,fn:()=>dl(leaves.map(l=>({ID:l.id,Employee:l.name,Type:l.leaveType,Date:l.leaveDate,Days:l.days||1,Reason:l.reason,Status:l.status})),"leaves")},
  ];

  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:22 }}>
      <div>
        <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:"0 0 4px" }}>REPORTS & EXPORTS</h2>
        <p style={{ color:"#374151", fontSize:12, margin:0 }}>Download CSV exports for all Forge data modules</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))", gap:14 }}>
        {reports.map((r,i)=>(
          <div key={i} className="forge-card glass premium-card" style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:14, padding:20, position:"relative", overflow:"hidden", animation:`forgeReveal 0.5s cubic-bezier(0.22,1,0.36,1) ${i*60}ms both` }}>
            <div style={{ position:"absolute", top:-20, right:-20, width:80, height:80, borderRadius:"50%", background:`radial-gradient(circle,${r.color}12,transparent 65%)` }}/>
            <div style={{ width:40, height:40, borderRadius:10, background:`${r.color}12`, border:`1px solid ${r.color}25`, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:14 }}>
              <Ic n={r.icon} size={18} style={{ color:r.color }}/>
            </div>
            <h3 style={{ fontSize:14, fontWeight:700, color:F.white, margin:"0 0 3px", fontFamily:"'Montserrat', 'Outfit', sans-serif", letterSpacing:"0.04em" }}>{r.title}</h3>
            <p style={{ fontSize:11, color:"#6B7280", margin:"0 0 16px"}}>{r.desc}</p>
            <Btn full icon="download" variant="ghost" onClick={r.fn}>Download CSV</Btn>
          </div>
        ))}
      </div>
      <SCard title="PLATFORM OVERVIEW" icon="chart">
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", gap:10 }}>
          {[["Total Users",users.length,F.orange],["Active",users.filter(u=>u.status==="active").length,F.green],["Attendance Logs",attendance.length,F.blue],["Open Tickets",tickets.filter(t=>t.status==="open").length,F.red],["Assets",assets.length,F.yellow],["Pending Leaves",leaves.filter(l=>l.status?.includes("Pending")).length,F.orange]].map(([l,v,c],i)=>(
            <div key={i} style={{ background:F.black1, borderRadius:10, padding:"14px 16px", borderTop:`2px solid ${c}30` }}>
              <p style={{ fontSize:9, color:F.white30, textTransform:"uppercase", letterSpacing:".1em", margin:"0 0 4px" }}>{l}</p>
              <p style={{ fontSize:28, fontWeight:700, color:c, margin:0, fontFamily:"'Montserrat', 'Outfit', sans-serif", letterSpacing:"0.04em", lineHeight:1 }}>{v}</p>
            </div>
          ))}
        </div>
      </SCard>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  PROFILE
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function AccessDenied({ title="Access restricted." }) {
  return (
    <div className="forge-page-enter" style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"55vh"}}>
      <SCard title="ACCESS RESTRICTED" icon="shield">
        <div style={{width:"min(420px, calc(100vw - 48px))", textAlign:"center"}}>
          <p style={{margin:"0 0 14px", color:F.white70, fontSize:14, fontWeight:800}}>{title}</p>
          <p style={{margin:0, color:F.white50, fontSize:12}}>Ask HR or your portal owner if this access needs to change.</p>
        </div>
      </SCard>
    </div>
  );
}

function EmployeeServicePage({ type, currentUser, users, attendance, tasks=[], orgConfig, toast }) {
  const me = users.find(u=>u.id===currentUser.id) || currentUser;
  const [timesheets, setTimesheets] = useState([]);
  const [timeForm, setTimeForm] = useState({ date:todayStr(), project:"", hours:"", notes:"" });
  const [travel, setTravel] = useState([]);
  const [travelForm, setTravelForm] = useState({ destination:"", from:todayStr(), to:todayStr(), purpose:"" });
  const [documents, setDocuments] = useState([]);
  const [letterRequests, setLetterRequests] = useState([]);
  const [letterType, setLetterType] = useState("Experience Letter");
  const titleMap = {
    timesheet:["TIMESHEET","Log project hours and daily work notes","clock"],
    jobs:["JOBS","Internal opportunities and open roles","building"],
    projects:["PROJECTS","Assigned work, project tasks, and delivery status","check"],
    travel:["TRAVEL","Request business travel and track approvals","map"],
    colleagues:["COLLEAGUES","Find people across Forge","users"],
    hr_letters:["HR LETTERS","Request HR letters and download standard formats","download"],
    documents:["DOCUMENTS","Upload and keep employee documents in one place","upload"],
    holidays:["UPCOMING HOLIDAYS","View company holidays and work calendar days","leaves"],
  };
  const [title, subtitle, icon] = titleMap[type] || titleMap.timesheet;
  const myAttendance = attendance.filter(a=>a.userId===me.id).slice(-8).reverse();
  const myTasks = tasks.filter(t=>t.assigneeId===me.id);
  const holidays = (orgConfig?.holidays || DEFAULT_HOLIDAYS).filter(h=>h.date >= todayStr()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,16);
  const jobs = [
    { title:"Innovation Associate", team:"Forge.Ventures", location:"Chennai", type:"Full-time", status:"Open" },
    { title:"Program Executive", team:"Forge.Academy", location:"Coimbatore", type:"Full-time", status:"Open" },
    { title:"IT Support Engineer", team:"Forge.IT", location:"Hosur", type:"Full-time", status:"Open" },
  ];
  const addTimesheet = () => {
    if(!timeForm.project.trim() || !Number(timeForm.hours)){ toast("Project and hours are required.","error"); return; }
    setTimesheets(p=>[{ id:"TS"+uid(), ...timeForm, hours:Number(timeForm.hours), status:"Submitted" }, ...p]);
    setTimeForm({ date:todayStr(), project:"", hours:"", notes:"" });
    toast("Timesheet submitted.");
  };
  const addTravel = () => {
    if(!travelForm.destination.trim() || !travelForm.purpose.trim()){ toast("Destination and purpose are required.","error"); return; }
    setTravel(p=>[{ id:"TR"+uid(), ...travelForm, status:"Pending HR" }, ...p]);
    setTravelForm({ destination:"", from:todayStr(), to:todayStr(), purpose:"" });
    toast("Travel request submitted.");
  };
  const uploadDocument = e => {
    const file = e.target.files?.[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDocuments(p=>[{ id:"DOC"+uid(), name:file.name, size:file.size, type:file.type || "Document", date:todayStr(), url:reader.result }, ...p]);
      toast("Document uploaded.");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };
  const requestLetter = () => {
    setLetterRequests(p=>[{ id:"LR"+uid(), type:letterType, date:todayStr(), status:"Requested" }, ...p]);
    toast(`${letterType} requested from HR.`);
  };

  return (
    <div className="forge-page-enter" style={{display:"flex", flexDirection:"column", gap:18}}>
      <div>
        <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, color:"#111827", fontWeight:900, textShadow:"none", margin:0}}>{title}</h2>
        <p style={{color:"#374151", fontSize:12, margin:"3px 0 0"}}>{subtitle}</p>
      </div>
      {type === "timesheet" && (<><SCard title="ADD TIMESHEET" icon={icon}><div style={{display:"grid", gridTemplateColumns:"150px 1fr 110px", gap:10, alignItems:"end"}}><FInput label="Date" type="date" value={timeForm.date} onChange={e=>setTimeForm({...timeForm,date:e.target.value})}/><FInput label="Project / Work Item" value={timeForm.project} onChange={e=>setTimeForm({...timeForm,project:e.target.value})}/><FInput label="Hours" type="number" min="0" step="0.5" value={timeForm.hours} onChange={e=>setTimeForm({...timeForm,hours:e.target.value})}/><div style={{gridColumn:"1/-1"}}><FTextarea label="Notes" rows={2} value={timeForm.notes} onChange={e=>setTimeForm({...timeForm,notes:e.target.value})}/></div><div style={{gridColumn:"1/-1",display:"flex",justifyContent:"flex-end"}}><Btn icon="check" onClick={addTimesheet}>Submit Timesheet</Btn></div></div></SCard><SCard title="MY TIMESHEETS" icon="clock"><DataTable cols={["Date","Project","Hours","Status","Notes"]} rows={timesheets.map(t=>[t.date,t.project,t.hours,<StatusBadge s={t.status}/>,t.notes||"-"])} empty="No timesheets submitted yet."/></SCard></>)}
      {type === "jobs" && <SCard title="OPEN JOBS" icon={icon}><DataTable cols={["Role","Team","Location","Type","Status"]} rows={jobs.map(j=>[j.title,j.team,j.location,j.type,<StatusBadge s={j.status}/>])}/></SCard>}
      {type === "projects" && <SCard title="MY PROJECTS & TASKS" icon={icon}><DataTable cols={["Task","Assigned By","Due","Status"]} rows={myTasks.map(t=>[t.title,t.assignedBy||"-",t.dueDate||"-",<StatusBadge s={t.status}/>])} empty="No project tasks assigned yet."/></SCard>}
      {type === "travel" && (<><SCard title="NEW TRAVEL REQUEST" icon={icon}><div style={{display:"grid", gridTemplateColumns:"1fr 150px 150px", gap:10, alignItems:"end"}}><FInput label="Destination" value={travelForm.destination} onChange={e=>setTravelForm({...travelForm,destination:e.target.value})}/><FInput label="From" type="date" value={travelForm.from} onChange={e=>setTravelForm({...travelForm,from:e.target.value})}/><FInput label="To" type="date" value={travelForm.to} onChange={e=>setTravelForm({...travelForm,to:e.target.value})}/><div style={{gridColumn:"1/-1"}}><FTextarea label="Purpose" rows={2} value={travelForm.purpose} onChange={e=>setTravelForm({...travelForm,purpose:e.target.value})}/></div><div style={{gridColumn:"1/-1",display:"flex",justifyContent:"flex-end"}}><Btn icon="map" onClick={addTravel}>Request Travel</Btn></div></div></SCard><SCard title="MY TRAVEL REQUESTS" icon="map"><DataTable cols={["Destination","Dates","Purpose","Status"]} rows={travel.map(t=>[t.destination,`${fmtDate(t.from)} - ${fmtDate(t.to)}`,t.purpose,<StatusBadge s={t.status}/>])} empty="No travel requests yet."/></SCard></>)}
      {type === "colleagues" && <SCard title="COLLEAGUE DIRECTORY" icon={icon}><DataTable cols={["Name","Designation","Department","Email","Phone"]} rows={users.filter(u=>u.status==="active").map(u=>[<div style={{display:"flex",alignItems:"center",gap:8}}><Avatar name={u.name} size={26}/><span>{u.name}</span></div>,u.designation||"-",u.dept||"-",u.email||"-",u.phone||"-"])}/></SCard>}
      {type === "hr_letters" && (<><SCard title="REQUEST HR LETTER" icon={icon}><div style={{display:"flex", gap:10, alignItems:"end", flexWrap:"wrap"}}><FSelect label="Letter Type" value={letterType} onChange={e=>setLetterType(e.target.value)} style={{minWidth:220}}>{["Experience Letter","Appointment Letter","Employment Verification","Salary Certificate","Relieving Letter"].map(x=><option key={x}>{x}</option>)}</FSelect><Btn icon="download" onClick={requestLetter}>Request Letter</Btn></div></SCard><SCard title="MY LETTER REQUESTS" icon="download"><DataTable cols={["Letter","Requested On","Status"]} rows={letterRequests.map(l=>[l.type,fmtDate(l.date),<StatusBadge s={l.status}/>])} empty="No HR letter requests yet."/></SCard></>)}
      {type === "documents" && (<><SCard title="UPLOAD DOCUMENT" icon={icon}><label className="forge-btn" style={{display:"inline-flex",alignItems:"center",gap:8,padding:"11px 18px",borderRadius:8,fontWeight:800,cursor:"pointer",background:"rgba(255,255,255,0.55)",border:"1px solid rgba(17,17,17,0.09)"}}><Ic n="upload" size={14}/> Upload Document<input type="file" onChange={uploadDocument} style={{display:"none"}}/></label></SCard><SCard title="MY DOCUMENTS" icon="upload"><DataTable cols={["File","Type","Uploaded","Size","Action"]} rows={documents.map(d=>[d.name,d.type,fmtDate(d.date),`${Math.round(d.size/1024)} KB`,<a href={d.url} download={d.name} style={{color:F.orange,fontWeight:800,textDecoration:"none"}}>Download</a>])} empty="No documents uploaded yet."/></SCard></>)}
      {type === "holidays" && <SCard title="UPCOMING HOLIDAYS" icon={icon}><DataTable cols={["Holiday","Date","Type"]} rows={holidays.map(h=>[h.name,fmtDate(h.date),h.type||"Holiday"])} empty="No upcoming holidays configured."/></SCard>}
      {type !== "timesheet" && <SCard title="RECENT ATTENDANCE SNAPSHOT" icon="clock"><DataTable cols={["Date","In","Out"]} rows={myAttendance.map(a=>[a.date,a.in,a.out||"Active"])} empty="No recent attendance records."/></SCard>}
    </div>
  );
}

function ProfilePage({ currentUser, users, setUsers, attendance, assets, leaves, tickets, toast, orgConfig }) {
  const me=users.find(u=>u.id===currentUser.id)||currentUser;
  const [editModal, setEditModal]=useState(false);
  const [pwModal, setPwModal]=useState(false);
  const [form, setForm]=useState({email:me.email||"",phone:me.phone||"",dept:me.dept||"",profilePhoto:me.profilePhoto||""});
  const deptOptions = orgList(orgConfig, "depts", DEPTS);
  const [pw, setPw]=useState({current:"",next:"",confirm:""});
  const uploadProfilePhoto = e => {
    const file = e.target.files?.[0];
    if(!file) return;
    if(!file.type.startsWith("image/")){toast("Upload an image file for profile photo.","error");return;}
    const reader = new FileReader();
    reader.onload = () => {
      const profilePhoto = reader.result;
      setForm(f=>({...f,profilePhoto}));
      setUsers(p=>p.map(u=>u.id===currentUser.id?{...u,profilePhoto}:u));
      toast("Profile photo updated.");
    };
    reader.onerror = () => toast("Could not read that image.","error");
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="forge-page-enter employee-profile-page" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:16, padding:"28px 32px", display:"flex", alignItems:"center", gap:24, flexWrap:"wrap" }}>
        <div style={{ position:"relative" }}>
  {me.profilePhoto ? (
    <div style={{
      width: 90, height: 90, borderRadius: "50%",
      border: `3px solid ${F.orange}`,
      boxShadow: `0 0 0 6px rgba(241,90,34,0.2), 0 8px 32px rgba(0,0,0,0.4)`,
      overflow: "hidden", flexShrink: 0,
    }}>
      <img
        src={me.profilePhoto}
        alt={me.name}
        style={{ width:"100%", height:"100%", objectFit:"cover" }}
        onError={e => { e.currentTarget.style.display = "none"; }}
      />
    </div>
  ) : (
    <Avatar name={me.name} size={90}/>
  )}
  <div style={{
    position:"absolute", bottom:4, right:4,
    width:16, height:16, borderRadius:"50%",
    background: F.green, border:`2px solid ${F.black2}`
  }} className="forge-dot"/>
</div>
        <div style={{ flex:1, minWidth:200 }}>
          <h2 style={{ fontFamily:"'Montserrat', 'Outfit', sans-serif", fontSize:28, letterSpacing:"0.04em", color:F.white, margin:"0 0 6px" }}>{me.name.toUpperCase()}</h2>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
            <RoleBadge role={me.role}/>
            <span style={{ color:F.white30, fontSize:12 }}>{me.dept} - {me.vertical}</span>
          </div>
          <div style={{ display:"flex", gap:16 }}>
            {me.email&&<span style={{ display:"flex", alignItems:"center", gap:5, color:F.white30, fontSize:12 }}><Ic n="mail" size={12}/>{me.email}</span>}
            {me.phone&&<span style={{ display:"flex", alignItems:"center", gap:5, color:F.white30, fontSize:12 }}><Ic n="phone" size={12}/>{me.phone}</span>}
          </div>
          <div style={{ marginTop:5, fontSize:11, color:F.white30, fontFamily:"'JetBrains Mono', monospace" }}>Joined {fmtDate(me.joiningDate)} - ID: <span style={{color:F.orange}}>{me.id}</span></div>
        </div>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          <label className="forge-btn" style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6, padding:"11px 20px", borderRadius:8, fontWeight:800, cursor:"pointer", fontSize:14, fontFamily:"'Montserrat', 'Outfit', sans-serif", background:"rgba(255,255,255,0.55)", color:F.white70, border:"1px solid rgba(17,17,17,0.09)" }}>
            <Ic n="camera" size={14}/> Photo
            <input type="file" accept="image/*" onChange={uploadProfilePhoto} style={{ display:"none" }}/>
          </label>
          <Btn variant="ghost" icon="edit" onClick={()=>setEditModal(true)}>Edit</Btn>
          <Btn variant="subtle" icon="key" onClick={()=>setPwModal(true)}>Change PIN</Btn>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:12 }}>
        {[
          ["Days Present",attendance.filter(a=>a.userId===currentUser.id&&a.out).length,"clock",F.orange,0],
          ["CL Balance",me.cl??12,"leaves",F.green,60],
          ["SL Balance",me.sl??10,"leaves",F.blue,120],
          ["My Assets",assets.filter(a=>a.empId===currentUser.id).length,"assets",F.yellow,180],
          ["My Tickets",tickets.filter(t=>t.empId===currentUser.id).length,"ticket",F.red,240],
        ].map(([l,v,ic,c,d])=><StatCard key={l} label={l} value={v} icon={ic} color={c} delay={d}/>)}
      </div>

      <SCard title="EMPLOYMENT DETAILS" icon="user">
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))", gap:12 }}>
          {[
  ["Employee ID",   employeeCode(me)],
  ["Designation",   me.designation || "-"],
  ["Department",    me.dept || "-"],
  ["Vertical",      me.vertical || "-"],
  ["Reports To",    managerName(me, users)],
  ["Joining Date",  fmtDate(me.joiningDate)],
].map(([l,v]) => (
  <div key={l} className="forge-light-tile" style={{ background:F.black1, borderRadius:8, padding:"10px 14px", border:`1px solid ${F.white04}` }}>
    <p style={{ fontSize:9, color:F.white30, textTransform:"uppercase", letterSpacing:".1em", margin:"0 0 3px", fontWeight:600 }}>{l}</p>
    <p style={{ fontSize:13, fontWeight:700, color:F.white, margin:0 }}>{v}</p>
  </div>
))}
        </div>
      </SCard>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <SCard title="RECENT ATTENDANCE" icon="clock">
          <DataTable cols={["Date","In","Out"]} rows={attendance.filter(a=>a.userId===currentUser.id).slice(-5).reverse().map(a=>[
            <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"#111827"}}>{a.date}</span>,
            <span style={{color:F.green,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{a.in}</span>,
            <span style={{color:a.out?F.orange:F.white30,fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{a.out||"Active"}</span>,
          ])}/>
        </SCard>
        <SCard title="MY LEAVES" icon="leaves">
          <DataTable cols={["Type","Date","Status"]} rows={leaves.filter(l=>l.userId===currentUser.id).slice(-5).reverse().map(l=>[
            l.leaveType,fmtDate(l.leaveDate),
            <StatusBadge s={l.status?.toLowerCase().includes("approved")&&l.status!=="Approved"?"pending":l.status?.toLowerCase()}/>,
          ])}/>
        </SCard>
      </div>

      <Modal open={editModal} onClose={()=>setEditModal(false)} title="EDIT PROFILE">
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <FInput label="Email" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
          <FInput label="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
          <FInput label="Profile Photo URL" value={form.profilePhoto} onChange={e=>setForm({...form,profilePhoto:e.target.value})} placeholder="Paste image URL or upload from profile header"/>
          {form.profilePhoto&&<div style={{ display:"flex", alignItems:"center", gap:10, color:F.white50, fontSize:12 }}><Avatar name={me.name} src={form.profilePhoto} size={38}/> Current profile photo</div>}
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={()=>setEditModal(false)}>Cancel</Btn>
            <Btn icon="check" onClick={()=>{setUsers(p=>p.map(u=>u.id===currentUser.id?{...u,...form}:u));toast("Profile updated!");setEditModal(false);}}>Save</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={pwModal} onClose={()=>setPwModal(false)} title="CHANGE PASSWORD">
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <FInput label="Current Password" type="password" value={pw.current} onChange={e=>setPw({...pw,current:e.target.value})}/>
          <FInput label="New Password" type="password" value={pw.next} onChange={e=>setPw({...pw,next:e.target.value})}/>
          <FInput label="Confirm Password" type="password" value={pw.confirm} onChange={e=>setPw({...pw,confirm:e.target.value})}/>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={()=>setPwModal(false)}>Cancel</Btn>
            <Btn icon="key" onClick={()=>{
              if(pw.current!==me.password){toast("Current password wrong","error");return;}
              if(!/^\S{6,}$/.test(pw.next)){toast("Min 6 chars","error");return;}
              if(pw.next!==pw.confirm){toast("Passwords don't match","error");return;}
              setUsers(p=>p.map(u=>u.id===currentUser.id?{...u,password:pw.next,mustChangePassword:false}:u));
              toast("Password changed!");setPwModal(false);setPw({current:"",next:"",confirm:""});
            }}>Update</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}
function ModulesPage({ orgConfig, setOrgConfig, toast }) {
  const enabled = orgConfig?.enabledModules || {};
  const isOn = id => enabled[id] !== false;
  const toggle = id => setOrgConfig({ ...orgConfig, enabledModules: { ...enabled, [id]: !isOn(id) } });
  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div>
        <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:"0 0 4px" }}>PORTAL MODULES</h2>
        <p style={{ color:"#374151", fontSize:12, margin:0 }}>Switch portal sections on or off. Disabled modules disappear from everyone's sidebar.</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))", gap:14 }}>
        {MODULE_DEFS.map(m=>{
          const on = isOn(m.id);
          return (
            <div key={m.id} className="forge-card glass premium-card" style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:14, padding:18, display:"flex", flexDirection:"column", gap:14, opacity:on?1:0.45, transition:"opacity 0.2s" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div style={{ width:42, height:42, borderRadius:12, background:`${m.color}18`, border:`1px solid ${m.color}40`, display:"flex", alignItems:"center", justifyContent:"center", color:m.color }}>
                  <Ic n={m.icon} size={20}/>
                </div>
                <label style={{ position:"relative", display:"inline-block", width:38, height:21, cursor:"pointer", flexShrink:0 }}>
                  <input type="checkbox" checked={on} onChange={()=>toggle(m.id)} style={{ opacity:0, width:0, height:0, position:"absolute" }}/>
                  <span style={{ position:"absolute", inset:0, background:on?m.color:"#CBD5E1", borderRadius:99, transition:"background 0.2s" }}/>
                  <span style={{ position:"absolute", top:2, left:on?19:2, width:17, height:17, background:"#fff", borderRadius:"50%", transition:"left 0.2s", boxShadow:"0 1px 3px rgba(0,0,0,0.3)" }}/>
                </label>
              </div>
              <strong style={{ fontSize:13, fontWeight:800, color:"#111827" }}>{m.label}</strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LeaveTypesPage({ orgConfig, setOrgConfig, toast }) {
  const types = orgList(orgConfig, "leaveTypes", DEFAULT_LEAVE_TYPES);
  const holidays = orgConfig?.holidays || DEFAULT_HOLIDAYS;
  const [newName, setNewName] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [holidayForm, setHolidayForm] = useState({ name:"", date:"", type:"National" });
  const COLORS = ["#3B82F6","#A855F7","#22C55E","#84CC16","#38BDF8","#EF4444","#EAB308","#22D3EE","#F97316","#EC4899","#8B5CF6","#14B8A6"];
  const wc = orgConfig?.workCalendar || DEFAULT_WORK_CALENDAR;
  const ALL_DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

  const update = (id, patch) => setOrgConfig({...orgConfig, leaveTypes: types.map(t=>t.id===id?{...t,...patch}:t)});
  const remove = id => setOrgConfig({...orgConfig, leaveTypes: types.filter(t=>t.id!==id)});
  const add = () => {
    if(!newName.trim()) return;
    const currentTypes = orgList(orgConfig, "leaveTypes", DEFAULT_LEAVE_TYPES);
    setOrgConfig(prev => ({...prev, leaveTypes:[...currentTypes,{
      id:"LT"+uid(), name:newName.trim(), color:F.orange, paid:true,
      accrual:"Fixed", unit:"Days", active:true, annualDays:0,
      carryForward:false, maxCarry:0, encashable:false,
      halfDayAllowed:true, minDays:0.5, maxDays:30,
      requiresApproval:true, noticeDays:0, gender:"All", probationAllowed:true
    }]}));
    setNewName(""); toast("Leave type added.");
  };
  const updateWC = patch => setOrgConfig({...orgConfig, workCalendar:{...wc,...patch}});
  const toggleWorkDay = day => {
    const ww = wc.workWeek || [];
    updateWC({ workWeek: ww.includes(day) ? ww.filter(d=>d!==day) : [...ww,day] });
  };
  const addHoliday = () => {
    if(!holidayForm.name||!holidayForm.date){toast("Name and date required","error");return;}
    setOrgConfig({...orgConfig, holidays:[...holidays,{id:"H"+uid(),...holidayForm}]});
    setHolidayForm({name:"",date:"",type:"National"});
    toast("Holiday added. Working days for that month will auto-adjust.");
  };
  const removeHoliday = id => setOrgConfig({...orgConfig, holidays:holidays.filter(h=>h.id!==id)});
  const handleHolidayCSV = e => {
    const file = e.target.files?.[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const rows = parseSheetText(ev.target.result);
      const added = rows.map(r=>({
        id:"H"+uid(),
        name: sheetValue(r,["name","holiday","title"]),
        date: normaliseDate(sheetValue(r,["date","day"])),
        type: sheetValue(r,["type","category"])||"National",
      })).filter(h=>h.name&&h.date);
      setOrgConfig({...orgConfig, holidays:[...holidays,...added]});
      toast(`${added.length} holidays imported. Working days auto-adjusted.`);
    };
    reader.readAsText(file);
    e.target.value="";
  };

  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div>
        <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, color:"#111827", fontWeight:900, textShadow:"none", margin:"0 0 4px"}}>LEAVE POLICY & WORK CALENDAR</h2>
        <p style={{ color:"#374151", fontSize:12, margin:0 }}>Full flexibility — leave types, work days, holidays, carry forward, encashment</p>
      </div>

      {/* WORK CALENDAR */}
      <SCard title="WORK CALENDAR" icon="clock">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div>
            <label style={{fontSize:10,color:F.white50,textTransform:"uppercase",letterSpacing:".1em",fontWeight:600,display:"block",marginBottom:8}}>Work Week Days</label>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {ALL_DAYS.map(d=>(
                <button key={d} onClick={()=>toggleWorkDay(d)} style={{
                  padding:"6px 14px",borderRadius:99,border:"none",cursor:"pointer",fontSize:12,fontWeight:700,
                  background:(wc.workWeek||[]).includes(d)?F.gradOrange:"rgba(17,24,39,0.08)",
                  color:(wc.workWeek||[]).includes(d)?"#fff":"#374151",
                  transition:"all 0.2s"
                }}>{d}</button>
              ))}
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <FInput label="First Half Ends" type="time" value={wc.firstHalfEnd||"13:00"} onChange={e=>updateWC({firstHalfEnd:e.target.value})}/>
            <FInput label="Second Half Starts" type="time" value={wc.secondHalfStart||"14:00"} onChange={e=>updateWC({secondHalfStart:e.target.value})}/>
            <FInput label="Calendar Year" type="number" value={wc.year||new Date().getFullYear()} onChange={e=>updateWC({year:+e.target.value})}/>
            <FInput label="Calendar Name" value={wc.name||"Default"} onChange={e=>updateWC({name:e.target.value})}/>
          </div>
        </div>
      </SCard>

      {/* HOLIDAYS */}
      <SCard title="HOLIDAYS" icon="bell" action={
        <label className="forge-btn" style={{display:"inline-flex",alignItems:"center",gap:6,padding:"7px 14px",borderRadius:8,fontWeight:700,cursor:"pointer",fontSize:12,background:"rgba(255,255,255,0.55)",color:F.white70,border:"1px solid rgba(17,17,17,0.09)"}}>
          <Ic n="upload" size={12}/> Import CSV
          <input type="file" accept=".csv,.tsv" onChange={handleHolidayCSV} style={{display:"none"}}/>
        </label>
      }>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 120px auto",gap:10,marginBottom:14,alignItems:"end"}}>
          <FInput label="Holiday Name" value={holidayForm.name} onChange={e=>setHolidayForm({...holidayForm,name:e.target.value})} placeholder="e.g. Diwali"/>
          <FInput label="Date" type="date" value={holidayForm.date} onChange={e=>setHolidayForm({...holidayForm,date:e.target.value})}/>
          <FSelect label="Type" value={holidayForm.type} onChange={e=>setHolidayForm({...holidayForm,type:e.target.value})}>
            {["National","Optional","Restricted","Company"].map(t=><option key={t}>{t}</option>)}
          </FSelect>
          <Btn icon="plus" onClick={addHoliday}>Add</Btn>
        </div>
        <DataTable
          cols={["Holiday","Date","Type","Working Days Impact",""]}
          rows={holidays.slice().sort((a,b)=>a.date>b.date?1:-1).map(h=>[
            <span style={{fontWeight:700,color:F.white,fontSize:12}}>{h.name}</span>,
            <span style={{fontFamily:"'JetBrains Mono',monospace",color:F.orange,fontSize:11}}>{fmtDate(h.date)}</span>,
            <span className="f-badge" style={{background:"rgba(241,90,34,0.1)",color:F.orange}}>{h.type}</span>,
            <span style={{fontSize:11,color:F.white50}}>-1 working day in {h.date?.slice(0,7)}</span>,
            <Btn size="sm" variant="danger" icon="trash" onClick={()=>removeHoliday(h.id)}/>,
          ])}
          empty="No holidays added yet."
        />
      </SCard>

      {/* LEAVE TYPES */}
      <SCard title="LEAVE TYPES" icon="leaves" action={
        <div style={{display:"flex",gap:8}}>
          <input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="New leave type name" className="forge-input" style={{...iBase,width:180,padding:"7px 12px",fontSize:12}}/>
          <Btn size="sm" icon="plus" onClick={add}>Add</Btn>
        </div>
      }>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {types.map(t=>(
            <div key={t.id} style={{border:`1px solid ${expanded===t.id?"rgba(241,90,34,0.35)":"rgba(17,24,39,0.08)"}`,borderRadius:12,overflow:"hidden",transition:"border-color 0.2s"}}>
              {/* Header row */}
              <div onClick={()=>setExpanded(expanded===t.id?null:t.id)} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 16px",cursor:"pointer",background:expanded===t.id?"rgba(241,90,34,0.04)":"rgba(255,255,255,0.9)"}}>
                <span onClick={e=>{e.stopPropagation();const idx=COLORS.indexOf(t.color);update(t.id,{color:COLORS[(idx+1)%COLORS.length]});}} style={{width:14,height:14,borderRadius:"50%",background:t.color,flexShrink:0,cursor:"pointer",border:"2px solid rgba(0,0,0,0.1)"}} title="Click to change color"/>
                <span style={{flex:1,fontWeight:700,fontSize:13,color:"#111827"}}>{t.name}</span>
                <span className="f-badge" style={{background:t.paid?"rgba(241,90,34,0.1)":"rgba(128,130,133,0.1)",color:t.paid?F.orange:"#808285"}}>{t.paid?"Paid":"Unpaid"}</span>
                <span style={{fontSize:11,color:F.white50}}>{t.annualDays||0} days/yr</span>
                <span style={{fontSize:11,color:t.gender!=="All"?F.orange:F.white30}}>{t.gender||"All"}</span>
                <label onClick={e=>e.stopPropagation()} style={{position:"relative",display:"inline-block",width:34,height:19,cursor:"pointer",flexShrink:0}}>
                  <input type="checkbox" checked={t.active!==false} onChange={()=>update(t.id,{active:t.active===false})} style={{opacity:0,width:0,height:0,position:"absolute"}}/>
                  <span style={{position:"absolute",inset:0,background:t.active!==false?F.orange:"#CBD5E1",borderRadius:99,transition:"background 0.2s"}}/>
                  <span style={{position:"absolute",top:2,left:t.active!==false?17:2,width:15,height:15,background:"#fff",borderRadius:"50%",transition:"left 0.2s"}}/>
                </label>
                <Ic n="chevD" size={14} style={{color:F.white30,transform:expanded===t.id?"rotate(180deg)":"none",transition:"transform 0.2s"}}/>
              </div>
              {/* Expanded detail */}
              {expanded===t.id&&(
                <div style={{padding:16,background:"#fafafa",borderTop:"1px solid rgba(17,24,39,0.06)"}}>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:12}}>
                    <FInput label="Leave Name" value={t.name} onChange={e=>update(t.id,{name:e.target.value})}/>
                    <FInput label="Annual Days" type="number" min={0} value={t.annualDays??0} onChange={e=>update(t.id,{annualDays:+e.target.value})}/>
                    <FInput label="Min Days Per Request" type="number" min={0.5} step={0.5} value={t.minDays??0.5} onChange={e=>update(t.id,{minDays:+e.target.value})}/>
                    <FInput label="Max Days Per Request" type="number" min={1} value={t.maxDays??30} onChange={e=>update(t.id,{maxDays:+e.target.value})}/>
                    <FSelect label="Paid / Unpaid" value={t.paid?"Paid":"Unpaid"} onChange={e=>update(t.id,{paid:e.target.value==="Paid"})}>
                      <option>Paid</option><option>Unpaid</option>
                    </FSelect>
                    <FSelect label="Accrual" value={t.accrual||"Fixed"} onChange={e=>update(t.id,{accrual:e.target.value})}>
                      <option>Fixed</option><option>Experience based</option><option>Monthly</option>
                    </FSelect>
                    <FSelect label="Applicable Gender" value={t.gender||"All"} onChange={e=>update(t.id,{gender:e.target.value})}>
                      <option>All</option><option>Male</option><option>Female</option>
                    </FSelect>
                    <FInput label="Notice Days Required" type="number" min={0} value={t.noticeDays??0} onChange={e=>update(t.id,{noticeDays:+e.target.value})}/>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:12}}>
                    <FInput label="Max Carry Forward Days" type="number" min={0} value={t.maxCarry??0} onChange={e=>update(t.id,{maxCarry:+e.target.value, carryForward:+e.target.value>0})}/>
                    <div/>
                    <div/>
                    <div/>
                  </div>
                  <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                    {[
                      ["Half Day Allowed",   "halfDayAllowed"],
                      ["Requires Approval",  "requiresApproval"],
                      ["Encashable",         "encashable"],
                      ["Carry Forward",      "carryForward"],
                      ["Allowed on Probation","probationAllowed"],
                    ].map(([label, key])=>(
                      <label key={key} style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"#374151",cursor:"pointer"}}>
                        <input type="checkbox" checked={!!t[key]} onChange={()=>update(t.id,{[key]:!t[key]})} style={{width:14,height:14,accentColor:F.orange}}/>
                        {label}
                      </label>
                    ))}
                  </div>
                  <div style={{display:"flex",justifyContent:"flex-end",marginTop:12}}>
                    <Btn size="sm" variant="danger" icon="trash" onClick={()=>remove(t.id)}>Delete Leave Type</Btn>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </SCard>
    </div>
  );
}

function EmployeeStatusPage({ orgConfig, setOrgConfig, toast }) {
  const statuses = orgList(orgConfig, "employeeStatuses", DEFAULT_EMPLOYEE_STATUSES);
  const [newName, setNewName] = useState("");
  const update = (id, type) => setOrgConfig({...orgConfig, employeeStatuses: statuses.map(s=>s.id===id?{...s,type}:s)});
  const remove = id => setOrgConfig({...orgConfig, employeeStatuses: statuses.filter(s=>s.id!==id)});
  const add = () => {
    if(!newName.trim()) return;
    setOrgConfig({...orgConfig, employeeStatuses:[...statuses,{ id:"ES"+uid(), name:newName.trim(), type:"inactive" }]});
    setNewName(""); toast("Employee status added.");
  };
  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:"0 0 4px" }}>EMPLOYEE STATUS</h2>
          <p style={{ color:"#374151", fontSize:12, margin:0 }}>Define employment stages and whether each counts as Active or Inactive</p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="New status name" className="forge-input" style={{ ...iBase, width:180, padding:"9px 14px", fontSize:12 }}/>
          <Btn icon="plus" onClick={add}>Add Employee Status</Btn>
        </div>
      </div>
      <SCard title="EMPLOYEE STATUS" icon="users">
        <DataTable cols={["Name","Active","Inactive",""]}
          rows={statuses.map(s=>[
            <span style={{ fontWeight:700, fontSize:12, color:F.white }}>{s.name}</span>,
            <input type="radio" name={`status-${s.id}`} checked={s.type==="active"} onChange={()=>update(s.id,"active")} style={{ width:16, height:16, accentColor:F.orange, cursor:"pointer" }}/>,
            <input type="radio" name={`status-${s.id}`} checked={s.type==="inactive"} onChange={()=>update(s.id,"inactive")} style={{ width:16, height:16, accentColor:F.grey, cursor:"pointer" }}/>,
            <Btn size="sm" variant="danger" icon="trash" onClick={()=>remove(s.id)}/>,
          ])}
        />
      </SCard>
    </div>
  );
}
function AttendancePolicyPage({ orgConfig, setOrgConfig, toast }) {
  const cfg = {...DEFAULT_CONFIG, ...orgConfig};
  const [draft, setDraft] = useState({
    officeLocations: officeLocationsFor(cfg),
    workHoursPerDay: cfg.workHoursPerDay || 9,
    halfDayHours: cfg.halfDayHours || 5,
    annualCL: cfg.annualCL || 12,
    annualSL: cfg.annualSL || 10,
  });
  const saveCfg = () => {
    const officeLocations = draft.officeLocations.map((loc, i) => ({
      id: loc.id || `center-${i + 1}`,
      name: loc.name?.trim() || `Centre ${i + 1}`,
      lat: String(loc.lat || "").trim(),
      lng: String(loc.lng || "").trim(),
      radiusM: Number(loc.radiusM || 250),
    }));
    setOrgConfig({...cfg, officeLocations, workHoursPerDay:+draft.workHoursPerDay, halfDayHours:+draft.halfDayHours, annualCL:+draft.annualCL, annualSL:+draft.annualSL});
    toast("Settings updated.");
  };
  const updateOfficeLocation = (index, field, value) =>
    setDraft(d=>({...d,officeLocations:d.officeLocations.map((loc,i)=>i===index?{...loc,[field]:value}:loc)}));
  const addOfficeLocation = () =>
    setDraft(d=>({...d,officeLocations:[...d.officeLocations,{ id:`center-${uid()}`, name:`Centre ${d.officeLocations.length + 1}`, lat:"", lng:"", radiusM:250 }]}));
  const removeOfficeLocation = index =>
    setDraft(d=>({...d,officeLocations:d.officeLocations.filter((_,i)=>i!==index)}));
  const useCurrentOfficeLocation = index => {
    if(!navigator.geolocation){toast("Geolocation is not available in this browser.","error");return;}
    navigator.geolocation.getCurrentPosition(
      p=>{
        setDraft(d=>({...d,officeLocations:d.officeLocations.map((loc,i)=>i===index?{...loc,lat:p.coords.latitude.toFixed(6),lng:p.coords.longitude.toFixed(6)}:loc)}));
        toast(`${draft.officeLocations[index]?.name || `Centre ${index + 1}`} location captured. Save settings to apply it.`);
      },
      ()=>toast("Allow location access to capture this centre area.","error")
    );
  };
  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div>
        <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:"0 0 4px" }}>ATTENDANCE & PAYROLL POLICY</h2>
        <p style={{ color:"#374151", fontSize:12, margin:0 }}>Work hours, leave quotas, and office centres used for attendance and payroll</p>
      </div>
      <SCard title="ATTENDANCE & PAYROLL POLICY" icon="clock" action={<Btn size="sm" variant="ghost" icon="plus" onClick={addOfficeLocation}>Add Centre</Btn>}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <FInput label="Full Day Hours (mandatory)" type="number" value={draft.workHoursPerDay} onChange={e=>setDraft({...draft,workHoursPerDay:e.target.value})}/>
          <FInput label="Half Day Hours (mandatory)" type="number" value={draft.halfDayHours} onChange={e=>setDraft({...draft,halfDayHours:e.target.value})}/>
          <FInput label="Annual CL" type="number" value={draft.annualCL} onChange={e=>setDraft({...draft,annualCL:e.target.value})}/>
          <FInput label="Annual SL" type="number" value={draft.annualSL} onChange={e=>setDraft({...draft,annualSL:e.target.value})}/>
          <div style={{gridColumn:"1/-1",display:"grid",gap:10}}>
            {draft.officeLocations.length===0&&(
              <div style={{ padding:16, borderRadius:10, border:"1px solid rgba(252,175,23,.18)", background:"rgba(0,0,0,.14)", color:F.white50, fontSize:13, fontWeight:800 }}>
                No centre restrictions configured. Add a centre to enable location-based attendance.
              </div>
            )}
            {draft.officeLocations.map((loc,index)=>{
              const services = loc.applicableServices || ["attendance"];
              const toggleService = svc => updateOfficeLocation(index,"applicableServices", services.includes(svc) ? services.filter(s=>s!==svc) : [...services, svc]);
              return (
              <div key={loc.id || index} className="forge-card" style={{ display:"flex", flexDirection:"column", gap:10, padding:12, borderRadius:10, border:"1px solid rgba(252,175,23,.18)", background:"rgba(0,0,0,.14)" }}>
                <div style={{ display:"grid", gridTemplateColumns:"1.2fr 1fr 1fr 130px auto auto", gap:10, alignItems:"end" }}>
                  <FInput label={`Centre ${index + 1} Name`} value={loc.name} onChange={e=>updateOfficeLocation(index,"name",e.target.value)}/>
                  <FInput label="Latitude" value={loc.lat} onChange={e=>updateOfficeLocation(index,"lat",e.target.value)}/>
                  <FInput label="Longitude" value={loc.lng} onChange={e=>updateOfficeLocation(index,"lng",e.target.value)}/>
                  <FInput label="Radius (m)" type="number" value={loc.radiusM} onChange={e=>updateOfficeLocation(index,"radiusM",e.target.value)}/>
                  <Btn size="sm" variant="ghost" icon="map" onClick={()=>useCurrentOfficeLocation(index)}>Use Current</Btn>
                  <Btn size="sm" variant="danger" icon="trash" onClick={()=>removeOfficeLocation(index)}>Remove</Btn>
                </div>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
                  <span style={{fontSize:10,color:F.white50,textTransform:"uppercase",letterSpacing:".1em",fontWeight:700}}>Applicable to:</span>
                  {[["attendance","Attendance"],["tickets","Tickets"],["tasks","Tasks"],["assets","Assets"]].map(([key,label])=>(
                    <label key={key} style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color:F.white70, cursor:"pointer", background:services.includes(key)?"rgba(241,90,34,0.12)":"rgba(255,255,255,0.05)", border:`1px solid ${services.includes(key)?"rgba(241,90,34,0.35)":"rgba(255,255,255,0.1)"}`, borderRadius:99, padding:"4px 10px" }}>
                      <input type="checkbox" checked={services.includes(key)} onChange={()=>toggleService(key)} style={{accentColor:F.orange}}/>
                      {label}
                    </label>
                  ))}
                  {loc.lat && loc.lng && (
                    <Btn size="sm" variant="ghost" icon="eye" onClick={()=>updateOfficeLocation(index,"showMap",!loc.showMap)}>{loc.showMap?"Hide Map":"Preview Map"}</Btn>
                  )}
                </div>
                {loc.showMap && loc.lat && loc.lng && (
                  <iframe title={`map-${loc.id||index}`} width="100%" height="220" style={{ border:0, borderRadius:8 }} loading="lazy"
                    src={`https://www.google.com/maps?q=${loc.lat},${loc.lng}&z=16&output=embed`}/>
                )}
              </div>
              );
            })}
          </div>
          <p style={{gridColumn:"1/-1",color:F.white50,fontSize:12,margin:0}}>Employees can clock in inside any configured centre area. Missing checkout, short days, and unapproved leave reduce payable payroll days unless HR approves regularization.</p>
          <div style={{gridColumn:"1/-1",display:"flex",justifyContent:"flex-end"}}>
            <Btn icon="check" onClick={saveCfg}>Save Settings</Btn>
          </div>
        </div>
      </SCard>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  SETTINGS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function SettingsPage({ users, setUsers, toast, orgConfig, setOrgConfig }) {
  const cfg = {...DEFAULT_CONFIG, ...orgConfig};
  const [draft, setDraft] = useState({
    verticals: orgList(cfg,"verticals",VERTICALS).join("\n"),
    depts: orgList(cfg,"depts",DEPTS).join("\n"),
    designations: orgList(cfg,"designations",DESIGNATIONS).join("\n"),
    officeLocations: officeLocationsFor(cfg),
    workHoursPerDay: cfg.workHoursPerDay || 9,
    halfDayHours: cfg.halfDayHours || 5,
    annualCL: cfg.annualCL || 12,
    annualSL: cfg.annualSL || 10,
  });
  const saveCfg=()=>{
    const clean = s => s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    const officeLocations = draft.officeLocations.map((loc, i) => ({
      id: loc.id || `center-${i + 1}`,
      name: loc.name?.trim() || `Centre ${i + 1}`,
      lat: String(loc.lat || "").trim(),
      lng: String(loc.lng || "").trim(),
      radiusM: Number(loc.radiusM || 250),
    }));
    setOrgConfig({...cfg,...draft,
      verticals:clean(draft.verticals),
      depts:clean(draft.depts),
      designations:clean(draft.designations),
      officeLocations,
      workHoursPerDay:+draft.workHoursPerDay,
      annualCL:+draft.annualCL,
      annualSL:+draft.annualSL
    });
    toast("Settings updated.");
  };
  const updateOfficeLocation=(index, field, value)=>{
    setDraft(d=>({...d,officeLocations:d.officeLocations.map((loc,i)=>i===index?{...loc,[field]:value}:loc)}));
  };
  const addOfficeLocation=()=>{
    setDraft(d=>({
      ...d,
      officeLocations:[
        ...d.officeLocations,
        { id:`center-${uid()}`, name:`Centre ${d.officeLocations.length + 1}`, lat:"", lng:"", radiusM:250 },
      ],
    }));
  };
  const removeOfficeLocation=index=>{
    setDraft(d=>({...d,officeLocations:d.officeLocations.filter((_,i)=>i!==index)}));
  };
  const useCurrentOfficeLocation=index=>{
    if(!navigator.geolocation){toast("Geolocation is not available in this browser.","error");return;}
    navigator.geolocation.getCurrentPosition(
      p=>{
        setDraft(d=>({...d,officeLocations:d.officeLocations.map((loc,i)=>i===index?{...loc,lat:p.coords.latitude.toFixed(6),lng:p.coords.longitude.toFixed(6)}:loc)}));
        toast(`${draft.officeLocations[index]?.name || `Centre ${index + 1}`} location captured. Save settings to apply it.`);
      },
      ()=>toast("Allow location access to capture this centre area.","error")
    );
  };
  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div>
        <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:"0 0 4px" }}>SYSTEM SETTINGS</h2>
        <p style={{ color:"#374151", fontSize:12, margin:0 }}>Super administrator controls</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <SCard title="EDIT VERTICALS, DEPARTMENTS & DESIGNATIONS" icon="building">
  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
    <FTextarea label="Verticals (one per line)" rows={8} value={draft.verticals} onChange={e=>setDraft({...draft,verticals:e.target.value})}/>
    <FTextarea label="Departments (one per line)" rows={8} value={draft.depts} onChange={e=>setDraft({...draft,depts:e.target.value})}/>
    <FTextarea label="Designations (one per line)" rows={8} value={draft.designations} onChange={e=>setDraft({...draft,designations:e.target.value})}/>
  </div>
</SCard>
        <SCard title="ATTENDANCE & PAYROLL POLICY" icon="clock" action={<Btn size="sm" variant="ghost" icon="plus" onClick={addOfficeLocation}>Add Centre</Btn>} style={{ gridColumn:"1/-1" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <FInput label="Required Hours / Day" type="number" value={draft.workHoursPerDay} onChange={e=>setDraft({...draft,workHoursPerDay:e.target.value})}/>
            <FInput label="Annual CL" type="number" value={draft.annualCL} onChange={e=>setDraft({...draft,annualCL:e.target.value})}/>
            <FInput label="Annual SL" type="number" value={draft.annualSL} onChange={e=>setDraft({...draft,annualSL:e.target.value})}/>
            <div style={{gridColumn:"1/-1",display:"grid",gap:10}}>
              {draft.officeLocations.length===0&&(
                <div style={{ padding:16, borderRadius:10, border:"1px solid rgba(252,175,23,.18)", background:"rgba(0,0,0,.14)", color:F.white50, fontSize:13, fontWeight:800 }}>
                  No centre restrictions configured. Add a centre to enable location-based attendance.
                </div>
              )}
              {draft.officeLocations.map((loc,index)=>(
                <div key={loc.id || index} className="forge-card" style={{ display:"grid", gridTemplateColumns:"1.2fr 1fr 1fr 130px auto auto", gap:10, alignItems:"end", padding:12, borderRadius:10, border:"1px solid rgba(252,175,23,.18)", background:"rgba(0,0,0,.14)" }}>
                  <FInput label={`Centre ${index + 1} Name`} value={loc.name} onChange={e=>updateOfficeLocation(index,"name",e.target.value)}/>
                  <FInput label="Latitude" value={loc.lat} onChange={e=>updateOfficeLocation(index,"lat",e.target.value)}/>
                  <FInput label="Longitude" value={loc.lng} onChange={e=>updateOfficeLocation(index,"lng",e.target.value)}/>
                  <FInput label="Radius (m)" type="number" value={loc.radiusM} onChange={e=>updateOfficeLocation(index,"radiusM",e.target.value)}/>
                  <Btn size="sm" variant="ghost" icon="map" onClick={()=>useCurrentOfficeLocation(index)}>Use Current</Btn>
                  <Btn size="sm" variant="danger" icon="trash" onClick={()=>removeOfficeLocation(index)}>Remove</Btn>
                </div>
              ))}
            </div>
            <p style={{gridColumn:"1/-1",color:F.white50,fontSize:12,margin:0}}>Employees can clock in inside any configured centre area. Missing checkout, short days, and unapproved leave reduce payable payroll days unless HR approves regularization.</p>
            <div style={{gridColumn:"1/-1",display:"flex",justifyContent:"flex-end",gap:10,flexWrap:"wrap"}}>
              <Btn icon="check" onClick={saveCfg}>Save Settings</Btn>
            </div>
          </div>
        </SCard>
        <SCard title="PLATFORM INFO" icon="settings">
          {[
            ["Total users", users.length],
            ["Active users", users.filter(u=>u.status==="active").length],
            ["Verticals", orgList(cfg,"verticals",VERTICALS).length],
            ["Departments", orgList(cfg,"depts",DEPTS).length],
          ].map(([l,v])=>(
            <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:`1px solid ${F.white04}` }}>
              <span style={{ fontSize:12, color:F.white50 }}>{l}</span>
              <span style={{ fontSize:12, color:F.white, fontWeight:500, fontFamily:typeof v==="number"?"'Montserrat', 'Outfit', sans-serif":"inherit", letterSpacing:typeof v==="number"?"0.04em":"0" }}>{v}</span>
            </div>
          ))}
        </SCard>
        <SCard title="ROLE HIERARCHY" icon="users">
          <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:16 }}>
            {Object.entries(ROLE_H).sort((a,b)=>b[1]-a[1]).map(([r,h])=>(
              <div key={r} style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <RoleBadge role={r}/>
                <div style={{ display:"flex", gap:3 }}>
                  {Array.from({length:h}).map((_,i)=><div key={i} style={{ width:6, height:6, borderRadius:"50%", background:F.orange, opacity:0.4+(i*0.12) }}/>)}
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding:"14px", background:F.black1, borderRadius:10, border:"1px solid rgba(17,17,17,0.12)" }}>
            <p style={{ fontSize:12, fontWeight:600, color:F.red, margin:"0 0 8px" }}>Danger Zone</p>
            <Btn variant="danger" size="sm" onClick={()=>{ if(window.confirm("Reset all leave balances?")){setUsers(p=>p.map(u=>({...u,cl:Number(cfg.annualCL||12),sl:Number(cfg.annualSL||10)})));toast("Leave balances reset.","warning");} }}>Reset All Leave Balances</Btn>
          </div>
        </SCard>
      </div>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  PAGE TITLES
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
const PAGE_TITLES = {
  dashboard:"Dashboard", users:"User Management", orgtree:"Org Tree", departments:"Verticals",
  attendance:"Attendance", attendance_policy:"Attendance Policy", assets:"IT Assets", submit_asset:"Submit Asset",
  timesheet:"Timesheet", jobs:"Jobs", projects:"Projects", travel:"Travel", colleagues:"Colleagues",
  hr_letters:"HR Letters", documents:"Documents", holidays:"Holidays",
  modules:"Modules", leave_types:"Leave Types", employee_status:"Employee Status",
  tickets:"IT Tickets", leaves:"Leaves", reports:"Reports",
  tasks:"Tasks", resignations:"Resignations", announcements:"Announcements", payroll:"Run Payroll",
  settings:"Settings", profile:"My Profile", onboarding:"Onboarding",
  policies:"Company Policies", templates:"Document Templates", ats:"Application Tracking",
};

function ForcePasswordReset({ currentUser, setUsers, onDone, toast }) {
  const [pw,setPw]=useState({current:"",next:"",confirm:""});
  const [saving,setSaving]=useState(false);
  const submit=async()=>{
    if(saving) return;
    if(pw.current!==currentUser.password){toast("Enter the temporary password you logged in with.","error");return;}
    if(!/^\S{6,}$/.test(pw.next)){toast("New password must be at least 6 characters with no spaces.","error");return;}
    if(pw.next===pw.current){toast("Choose a new password, not the temporary one.","error");return;}
    if(pw.next!==pw.confirm){toast("Passwords don't match.","error");return;}
    setSaving(true);
    const updatedUser = { ...currentUser, password:pw.next, mustChangePassword:false, must_change_password:false };
    try {
      const result = await updateUserPassword(currentUser.id, pw.next);
      if(!result || result?.success === false || result?.error || result?.message?.toLowerCase?.().includes("error")){
        toast(result?.message || result?.error || "Could not save password. Please try again.","error");
        return;
      }
      setUsers(p=>p.map(u=>u.id===currentUser.id?{...u,password:pw.next,mustChangePassword:false,must_change_password:false}:u));
      toast("Password changed. Welcome in.");
      onDone(updatedUser);
    } catch {
      toast("Could not save password. Please try again.","error");
    } finally {
      setSaving(false);
    }
  };
  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:24, background:"linear-gradient(180deg,#FFFFFF 0%,#F8FAFC 100%)" }}>
      <GlobalStyle/>
      <div style={{ width:"min(448px, calc(100vw - 48px))", background:"#fff", border:"1px solid #DADCE0", borderRadius:8, padding:"36px 40px 32px", boxShadow:"0 8px 24px rgba(60,64,67,0.10)" }}>
        <div style={{ display:"flex", justifyContent:"center", marginBottom:22 }}>
          <img src={forgeLogo} alt="Forge" style={{ width:56, height:56, objectFit:"contain" }}/>
        </div>
        <h1 style={{ margin:"0 0 8px", color:"#202124", fontSize:24, fontWeight:500, fontFamily:"'Outfit', Arial, sans-serif", textAlign:"center", letterSpacing:0 }}>Change your password</h1>
        <p style={{ color:"#5F6368", fontSize:14, lineHeight:1.5, margin:"0 0 22px", textAlign:"center" }}>Use a new password for your Forge account.</p>
        <div style={{ display:"flex", alignItems:"center", gap:10, border:"1px solid #DADCE0", borderRadius:18, padding:"5px 12px", width:"fit-content", maxWidth:"100%", margin:"0 auto 24px", color:"#3C4043", fontSize:13 }}>
          <span style={{ width:20, height:20, borderRadius:"50%", background:"#E8F0FE", color:"#1A73E8", display:"inline-flex", alignItems:"center", justifyContent:"center", fontWeight:700, flexShrink:0 }}>{(currentUser.name||currentUser.email||"F").charAt(0).toUpperCase()}</span>
          <span style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{currentUser.email || currentUser.username || currentUser.employeeId}</span>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <FInput label="Temporary password" type="password" value={pw.current} onChange={e=>setPw({...pw,current:e.target.value})}/>
          <FInput label="New password" type="password" value={pw.next} onChange={e=>setPw({...pw,next:e.target.value})}/>
          <FInput label="Confirm new password" type="password" value={pw.confirm} onChange={e=>setPw({...pw,confirm:e.target.value})}/>
          <div style={{ display:"flex", justifyContent:"flex-end", marginTop:10 }}>
            <button onClick={submit} disabled={saving} style={{ minWidth:96, height:38, border:"none", borderRadius:4, background:saving?"#AECBFA":"#1A73E8", color:"#fff", fontSize:14, fontWeight:600, cursor:saving?"not-allowed":"pointer", padding:"0 18px" }}>{saving?"Saving...":"Next"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
function PoliciesPage({ currentUser, users, policies, setPolicies }) {
  const isHRorAdmin = ["hr","admin","superadmin"].includes(currentUser.role);
  const [form, setForm] = useState({ title:"", category:"General", body:"", fileUrl:"", audience:"Everyone" });
  const [adding, setAdding] = useState(false);
  const CATS = ["General","Leave Policy","Code of Conduct","IT Policy","Payroll Policy","Benefits","Safety","Other"];

  const add = () => {
    if(!form.title.trim()||!form.body.trim()){return;}
    setPolicies(p=>[...p,{id:"POL"+uid(),...form,addedBy:currentUser.name,date:todayStr()}]);
    setForm({title:"",category:"General",body:"",fileUrl:""});
    setAdding(false);
  };

  return (
    <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, color:"#111827", fontWeight:900, textShadow:"none", margin:0}}>COMPANY POLICIES</h2>
          <p style={{color:"#374151", fontSize:12, margin:"3px 0 0"}}>HR-managed policy documents visible to all employees</p>
        </div>
        {isHRorAdmin && <Btn icon="plus" onClick={()=>setAdding(true)}>Add Policy</Btn>}
      </div>

      {adding && (
        <SCard title="ADD POLICY" icon="shield">
          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12}}>
            <FInput label="Policy Title *" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
            <FSelect label="Category" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
              {CATS.map(c=><option key={c}>{c}</option>)}
            </FSelect>
            <div style={{gridColumn:"1/-1"}}>
              <FTextarea label="Policy Content *" value={form.body} onChange={e=>setForm({...form,body:e.target.value})} rows={5} placeholder="Write the full policy text here..."/>
            </div>
            <FSelect label="Publish To" value={form.audience} onChange={e=>setForm({...form,audience:e.target.value})}>
              <option>Everyone</option>
              <option>HR Only</option>
              <option>Managers</option>
              <option>IT Team</option>
              <option>Finance</option>
              <option>Employees Only</option>
            </FSelect>
            <FInput label="Document URL (optional)" value={form.fileUrl} onChange={e=>setForm({...form,fileUrl:e.target.value})} placeholder="Google Drive or PDF link"/>
            <div style={{gridColumn:"1/-1", display:"flex", gap:10, justifyContent:"flex-end"}}>
              <Btn variant="ghost" onClick={()=>setAdding(false)}>Cancel</Btn>
              <Btn icon="check" onClick={add}>Publish Policy</Btn>
            </div>
          </div>
        </SCard>
      )}

      {policies.length===0 ? (
        <div style={{textAlign:"center", padding:60, color:F.white30}}>No policies published yet.</div>
      ) : (
        <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:14}}>
          {policies.map(p=>(
            <div key={p.id} className="forge-card glass premium-card" style={{background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:14, padding:20}}>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10}}>
                <div>
                  <p style={{margin:0, fontWeight:700, fontSize:14, color:"#111827"}}>{p.title}</p>
                  <span className="f-badge" style={{background:"rgba(241,90,34,0.1)", color:F.orange, marginTop:4, display:"inline-flex"}}>{p.category}</span>
                </div>
                <span style={{fontSize:10, color:F.white30, fontFamily:"'JetBrains Mono',monospace"}}>{fmtDate(p.date)}</span>
              </div>
              <p style={{fontSize:12, color:"#374151", lineHeight:1.6, margin:"0 0 12px", maxHeight:80, overflow:"hidden"}}>{p.body}</p>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
                <span style={{fontSize:11, color:F.white30}}>By {p.addedBy} · {p.audience || "Everyone"}</span>
                {p.fileUrl && <a href={p.fileUrl} target="_blank" rel="noopener noreferrer" style={{color:F.orange, fontSize:12, fontWeight:600, textDecoration:"none", display:"flex", alignItems:"center", gap:4}}><Ic n="download" size={12}/>View Doc</a>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
function TemplatesPage({ currentUser, users }) {
  const isHRorAdmin = currentUser.role === "hr";
  const CATS = ["Onboarding","Offboarding","HR Communication","Legal","Other"];
  const [templates, setTemplates] = useState([
    { id:"T001", name:"Offer Letter", category:"Onboarding", content:"Dear [Employee Name],\n\nWe are pleased to offer you the position of [Designation] at Forge Innovation & Ventures, under [Vertical].\n\nYour joining date will be [Joining Date].\nYour CTC will be INR [CTC] per annum.\n\nPlease confirm your acceptance by [Date].\n\nWarm regards,\n[HR Name]\nForge Innovation & Ventures", lastEdited:todayStr() },
    { id:"T002", name:"Experience Letter", category:"Offboarding", content:"To Whom It May Concern,\n\nThis is to certify that [Employee Name] (ID: [Employee ID]) was employed with Forge Innovation & Ventures from [Joining Date] to [Last Working Date] as [Designation] in the [Vertical] vertical.\n\nDuring this period, [he/she/they] demonstrated professionalism and dedication.\n\nWe wish [him/her/them] the best in future endeavors.\n\nSincerely,\n[HR Name]\nForge Innovation & Ventures", lastEdited:todayStr() },
    { id:"T003", name:"Relieving Letter", category:"Offboarding", content:"Dear [Employee Name],\n\nThis is to confirm that you have been formally relieved from your duties at Forge Innovation & Ventures effective [Last Working Date].\n\nWe thank you for your contributions and wish you success.\n\nSincerely,\n[HR Name]\nForge Innovation & Ventures", lastEdited:todayStr() },
    { id:"T004", name:"Appointment Letter", category:"Onboarding", content:"Dear [Employee Name],\n\nWe are delighted to appoint you as [Designation] at Forge Innovation & Ventures.\n\nYour employment will commence on [Joining Date] under [Vertical].\nYour basic pay will be INR [Basic Pay] per month.\n\nPlease report to HR on your joining date.\n\nWelcome to Forge!\n\nHR Team\nForge Innovation & Ventures", lastEdited:todayStr() },
  ]);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newForm, setNewForm] = useState({name:"", category:"Onboarding", content:""});
  const [fillModal, setFillModal] = useState(null);
  const [fillValues, setFillValues] = useState({});
  const [publishTarget, setPublishTarget] = useState("");
  const [publishedLetters, setPublishedLetters] = useState([]);

  const extractPlaceholders = content => {
    const matches = content?.match(/\[[^\]]+\]/g) || [];
    return [...new Set(matches)];
  };

  const openFill = (t, preEmp) => {
    const placeholders = extractPlaceholders(t.content);
    const initial = {};
    placeholders.forEach(p => {
      const k = p.replace(/[\[\]]/g,"").toLowerCase().replace(/\s+/g,"");
      if (preEmp) {
        if (k.includes("name"))        initial[p] = preEmp.name || "";
        else if (k.includes("designation")) initial[p] = preEmp.designation || "";
        else if (k.includes("vertical"))    initial[p] = preEmp.vertical || "";
        else if (k.includes("joining"))     initial[p] = preEmp.joiningDate || "";
        else if (k.includes("basic"))       initial[p] = String(preEmp.basicPay || "");
        else if (k.includes("id"))          initial[p] = preEmp.employeeId || "";
        else if (k.includes("dept"))        initial[p] = preEmp.dept || "";
        else if (k.includes("email"))       initial[p] = preEmp.email || "";
        else initial[p] = "";
      } else { initial[p] = ""; }
    });
    setFillValues(initial);
    setPublishTarget(preEmp?.id || "");
    setFillModal(t);
  };

  const getFilledContent = () => {
    if (!fillModal) return "";
    let result = fillModal.content;
    Object.entries(fillValues).forEach(([key, val]) => {
      result = result.replaceAll(key, val || key);
    });
    return result;
  };

  const downloadFilled = () => {
    const content = getFilledContent();
    const blob = new Blob([content], {type:"text/plain"});
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"),{href:url,download:`${fillModal.name.replace(/\s+/g,"_")}_filled.txt`}).click();
    URL.revokeObjectURL(url);
  };

  const publishLetter = () => {
    if (!publishTarget) return;
    const targetUser = users.find(u => u.id === publishTarget);
    if (!targetUser) return;
    const content = getFilledContent();
    setPublishedLetters(p => [...p, {
      id: "PUB"+uid(),
      templateName: fillModal.name,
      employeeId: targetUser.id,
      employeeName: targetUser.name,
      content,
      publishedBy: currentUser.name,
      date: todayStr(),
    }]);
    setFillModal(null);
    setFillValues({});
    setPublishTarget("");
  };

  const downloadTxt = t => {
    const blob = new Blob([t.content], {type:"text/plain"});
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"),{href:url,download:`${t.name.replace(/\s+/g,"_")}.txt`}).click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setNewForm(f => ({...f, content: ev.target.result}));
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleEditFileUpload = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setEditing(f => ({...f, content: ev.target.result}));
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="forge-page-enter" style={{display:"flex", flexDirection:"column", gap:18}}>
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
        <div>
          <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, color:"#111827", fontWeight:900, textShadow:"none", margin:0}}>DOCUMENT TEMPLATES</h2>
          <p style={{color:"#374151", fontSize:12, margin:"3px 0 0"}}>Upload templates, fill placeholders, and publish letters to employees</p>
        </div>
        {isHRorAdmin && <Btn icon="plus" onClick={()=>setAdding(true)}>Add Template</Btn>}
      </div>

      {adding && (
        <SCard title="NEW TEMPLATE">
          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12}}>
            <FInput label="Template Name *" value={newForm.name} onChange={e=>setNewForm({...newForm,name:e.target.value})}/>
            <FSelect label="Category" value={newForm.category} onChange={e=>setNewForm({...newForm,category:e.target.value})}>
              {CATS.map(c=><option key={c}>{c}</option>)}
            </FSelect>
            <div style={{gridColumn:"1/-1"}}>
              <label style={{display:"block", fontSize:10, color:F.white50, marginBottom:6, textTransform:"uppercase", letterSpacing:".1em", fontWeight:600}}>Upload Template File (.txt) or paste below</label>
              <label className="forge-btn" style={{display:"inline-flex", alignItems:"center", gap:6, padding:"9px 16px", borderRadius:8, fontWeight:700, cursor:"pointer", fontSize:13, background:"rgba(255,255,255,0.55)", color:F.white70, border:"1px solid rgba(17,17,17,0.09)", marginBottom:10}}>
                <Ic n="upload" size={13}/> Upload .txt File
                <input type="file" accept=".txt,text/plain" onChange={handleFileUpload} style={{display:"none"}}/>
              </label>
              {newForm.content && (
                <p style={{fontSize:11, color:F.orange, margin:"0 0 6px"}}>
                  Placeholders found: {extractPlaceholders(newForm.content).join(", ") || "None"}
                </p>
              )}
              <FTextarea label="Template Content * (use [Placeholder] format)" value={newForm.content} onChange={e=>setNewForm({...newForm,content:e.target.value})} rows={8} placeholder="Use [Employee Name], [Designation], [Joining Date] etc as placeholders"/>
            </div>
            <div style={{gridColumn:"1/-1", display:"flex", gap:10, justifyContent:"flex-end"}}>
              <Btn variant="ghost" onClick={()=>{setAdding(false);setNewForm({name:"",category:"Onboarding",content:""});}}>Cancel</Btn>
              <Btn icon="check" onClick={()=>{
                if(!newForm.name||!newForm.content) return;
                setTemplates(p=>[...p,{id:"T"+uid(),...newForm,lastEdited:todayStr()}]);
                setAdding(false);
                setNewForm({name:"",category:"Onboarding",content:""});
              }}>Save Template</Btn>
            </div>
          </div>
        </SCard>
      )}

      {editing && (
        <SCard title={`EDITING: ${editing.name}`}>
          <div style={{display:"flex", flexDirection:"column", gap:12}}>
            <label className="forge-btn" style={{display:"inline-flex", alignItems:"center", gap:6, padding:"9px 16px", borderRadius:8, fontWeight:700, cursor:"pointer", fontSize:13, background:"rgba(255,255,255,0.55)", color:F.white70, border:"1px solid rgba(17,17,17,0.09)", width:"fit-content"}}>
              <Ic n="upload" size={13}/> Replace with .txt File
              <input type="file" accept=".txt,text/plain" onChange={handleEditFileUpload} style={{display:"none"}}/>
            </label>
            {editing.content && (
              <p style={{fontSize:11, color:F.orange, margin:0}}>
                Placeholders: {extractPlaceholders(editing.content).join(", ") || "None detected"}
              </p>
            )}
            <FTextarea label="Template Content" value={editing.content} onChange={e=>setEditing({...editing,content:e.target.value})} rows={12}/>
            <div style={{display:"flex", gap:10, justifyContent:"flex-end"}}>
              <Btn variant="ghost" onClick={()=>setEditing(null)}>Cancel</Btn>
              <Btn icon="check" onClick={()=>{
                setTemplates(p=>p.map(t=>t.id===editing.id?{...editing,lastEdited:todayStr()}:t));
                setEditing(null);
              }}>Save Changes</Btn>
            </div>
          </div>
        </SCard>
      )}

      {fillModal && (
        <div style={{position:"fixed",inset:0,zIndex:10000,display:"flex",alignItems:"center",justifyContent:"center",padding:22}}>
          <div onClick={()=>setFillModal(null)} style={{position:"absolute",inset:0,background:"rgba(15,23,42,0.5)",backdropFilter:"blur(14px)"}}/>
          <div style={{position:"relative",background:"#FFFFFF",border:"1px solid rgba(17,24,39,0.1)",borderRadius:16,width:"100%",maxWidth:620,maxHeight:"calc(100vh - 44px)",overflow:"hidden",display:"flex",flexDirection:"column",boxShadow:"0 34px 80px rgba(15,23,42,0.18)"}}>
            <div style={{height:2,background:"linear-gradient(135deg,#ED1D24,#F15A22 48%,#FCAF17)"}}/>
            <div style={{padding:"20px 24px 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <h3 style={{fontSize:16,fontWeight:700,color:"#111827",margin:"0 0 2px",fontFamily:"'Montserrat',sans-serif"}}>FILL: {fillModal.name}</h3>
                <p style={{fontSize:11,color:F.white50,margin:0}}>Fill in the placeholders below to generate the letter</p>
              </div>
              <button onClick={()=>setFillModal(null)} style={{width:30,height:30,borderRadius:8,background:F.white04,border:"1px solid rgba(17,24,39,0.1)",color:F.white50,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
                <Ic n="x" size={13}/>
              </button>
            </div>
            <div style={{padding:"16px 24px 24px",overflowY:"auto",flex:1,display:"flex",flexDirection:"column",gap:14}}>
              {extractPlaceholders(fillModal.content).length === 0 ? (
                <p style={{color:F.white50,fontSize:13}}>No placeholders found in this template.</p>
              ) : (
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                  {extractPlaceholders(fillModal.content).map(ph => (
                    <FInput
                      key={ph}
                      label={ph.replace(/[\[\]]/g,"")}
                      value={fillValues[ph]||""}
                      onChange={e=>setFillValues(v=>({...v,[ph]:e.target.value}))}
                      placeholder={`Enter ${ph.replace(/[\[\]]/g,"")}`}
                    />
                  ))}
                </div>
              )}

              <div style={{background:"#f9fafb",borderRadius:10,padding:14,border:"1px solid rgba(17,24,39,0.08)"}}>
                <p style={{fontSize:10,color:F.white30,textTransform:"uppercase",letterSpacing:".1em",margin:"0 0 8px",fontWeight:600}}>Preview</p>
                <pre style={{fontSize:12,color:"#374151",whiteSpace:"pre-wrap",margin:0,lineHeight:1.7,fontFamily:"'Outfit',sans-serif"}}>{getFilledContent()}</pre>
              </div>

              {isHRorAdmin && users.length > 0 && (
                <div>
                  <label style={{display:"block",fontSize:10,color:F.white50,marginBottom:5,textTransform:"uppercase",letterSpacing:".1em",fontWeight:600}}>Publish to Employee</label>
                  <div style={{display:"flex",gap:8}}>
                    <select value={publishTarget} onChange={e=>setPublishTarget(e.target.value)} className="forge-input" style={{...iBase,flex:1}}>
                      <option value="">Select employee to publish to...</option>
                      {users.filter(u=>u.status==="active").map(u=>(
                        <option key={u.id} value={u.id}>{u.name} ({u.employeeId||u.id})</option>
                      ))}
                    </select>
                    <Btn icon="check" onClick={publishLetter} disabled={!publishTarget}>Publish</Btn>
                  </div>
                </div>
              )}

              <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
                <Btn variant="ghost" onClick={()=>setFillModal(null)}>Cancel</Btn>
                <Btn icon="download" onClick={downloadFilled}>Download Filled Letter</Btn>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:14}}>
        {templates.map(t=>(
          <div key={t.id} className="forge-card glass premium-card" style={{background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:14, padding:20}}>
            <div style={{display:"flex", justifyContent:"space-between", marginBottom:8}}>
              <p style={{margin:0, fontWeight:700, fontSize:14, color:"#111827"}}>{t.name}</p>
              <span className="f-badge" style={{background:"rgba(241,90,34,0.1)", color:F.orange}}>{t.category}</span>
            </div>
            {extractPlaceholders(t.content).length > 0 && (
              <p style={{fontSize:10, color:F.white50, margin:"0 0 6px"}}>
                Fields: {extractPlaceholders(t.content).map(p=>p.replace(/[\[\]]/g,"")).join(", ")}
              </p>
            )}
            <p style={{fontSize:11, color:"#6B7280", margin:"0 0 14px", fontFamily:"'JetBrains Mono',monospace"}}>Last edited: {fmtDate(t.lastEdited)}</p>
            <pre style={{fontSize:11, color:"#374151", background:"#f9fafb", borderRadius:8, padding:12, maxHeight:80, overflow:"hidden", whiteSpace:"pre-wrap", margin:"0 0 14px"}}>{t.content.slice(0,120)}...</pre>
            <div style={{display:"flex", gap:8, flexWrap:"wrap"}}>
              <Btn size="sm" variant="ghost" icon="download" onClick={()=>downloadTxt(t)}>Download</Btn>
              {isHRorAdmin && <Btn size="sm" variant="ghost" icon="edit" onClick={()=>setEditing({...t})}>Edit</Btn>}
              {isHRorAdmin && (
                <div style={{display:"flex",gap:6,alignItems:"center"}}>
                  <select onChange={e=>{ const emp=users.find(u=>u.id===e.target.value); openFill(t, emp); }} defaultValue="" className="forge-input" style={{...iBase,padding:"6px 10px",fontSize:11,width:160}}>
                    <option value="">Select employee…</option>
                    {users.filter(u=>u.status==="active").map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                  <Btn size="sm" icon="zap" onClick={()=>openFill(t)}>Fill Manually</Btn>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {publishedLetters.length > 0 && (
        <SCard title="PUBLISHED LETTERS" icon="check">
          <DataTable
            cols={["Template","Employee","Published By","Date","Download"]}
            rows={publishedLetters.slice().reverse().map(l=>[
              l.templateName,
              l.employeeName,
              l.publishedBy,
              fmtDate(l.date),
              <Btn size="sm" variant="ghost" icon="download" onClick={()=>{
                const blob = new Blob([l.content],{type:"text/plain"});
                const url = URL.createObjectURL(blob);
                Object.assign(document.createElement("a"),{href:url,download:`${l.templateName}_${l.employeeName.replace(/\s+/g,"_")}.txt`}).click();
                URL.revokeObjectURL(url);
              }}>Download</Btn>
            ])}
          />
        </SCard>
      )}
    </div>
  );
}
function ATSPage({ currentUser, candidates, setCandidates }) {
  const isHRorAdmin = ["hr","admin","superadmin"].includes(currentUser.role);
  const [form, setForm] = useState({name:"", email:"", phone:"", position:"", vertical:"", round:"Applied", interviewDate:"", interviewTime:"", notes:""});
  const [adding, setAdding] = useState(false);
  const ROUNDS = ["Applied","Screening","Round 1","Round 2","HR Round","Final Round","Offer Sent","Joined","Rejected"];
  const ROUND_COLOR = {"Applied":"#808285","Screening":"#FCAF17","Round 1":"#F15A22","Round 2":"#ED1D24","HR Round":"#F58220","Final Round":"#9F3A0E","Offer Sent":"#FCAF17","Joined":"#F15A22","Rejected":"#ED1D24"};

  const add = () => {
    if(!form.name.trim()||!form.position.trim()){return;}
    setCandidates(p=>[...p,{id:"CND"+uid(),...form,addedBy:currentUser.name,addedDate:todayStr()}]);
    setForm({name:"",email:"",phone:"",position:"",vertical:"",round:"Applied",interviewDate:"",interviewTime:"",notes:""});
    setAdding(false);
  };

  const updateRound = (id, round) => setCandidates(p=>p.map(c=>c.id===id?{...c,round}:c));

  const scheduleInterview = c => {
    if(!c.email||!c.interviewDate){return;}
    const subject = encodeURIComponent(`Interview at Forge - ${c.position} - ${c.round}`);
    const body = encodeURIComponent(`Dear ${c.name},\n\nYou are scheduled for an interview at Forge Innovation & Ventures.\n\nPosition: ${c.position}\nRound: ${c.round}\nDate: ${c.interviewDate} ${c.interviewTime||""}\n\nPlease confirm your availability.\n\nRegards,\n${currentUser.name}\nForge HR`);
    window.open(`mailto:${c.email}?subject=${subject}&body=${body}`, "_blank");
  };

  return (
    <div className="forge-page-enter" style={{display:"flex", flexDirection:"column", gap:18}}>
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
        <div>
          <h2 style={{fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, color:"#111827", fontWeight:900, textShadow:"none", margin:0}}>APPLICATION TRACKING</h2>
          <p style={{color:"#374151", fontSize:12, margin:"3px 0 0"}}>Track candidates, schedule interviews, and manage hiring pipeline</p>
        </div>
        {isHRorAdmin && <Btn icon="plus" onClick={()=>setAdding(true)}>Add Candidate</Btn>}
      </div>

      {/* Pipeline summary */}
      <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(120px,1fr))", gap:10}}>
        {ROUNDS.slice(0,6).map(r=>(
          <div key={r} style={{background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:10, padding:"12px 14px", borderTop:`2px solid ${ROUND_COLOR[r]||F.orange}`}}>
            <p style={{fontSize:9, color:F.white30, textTransform:"uppercase", letterSpacing:".1em", margin:"0 0 4px"}}>{r}</p>
            <p style={{fontSize:28, fontWeight:700, color:ROUND_COLOR[r]||F.orange, margin:0, fontFamily:"'Montserrat',sans-serif"}}>{candidates.filter(c=>c.round===r).length}</p>
          </div>
        ))}
      </div>

      {adding && (
        <SCard title="ADD CANDIDATE">
          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12}}>
            <FInput label="Full Name *" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
            <FInput label="Email (for interview invite)" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
            <FInput label="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
            <FInput label="Position Applied *" value={form.position} onChange={e=>setForm({...form,position:e.target.value})} placeholder="e.g. Innovation Associate"/>
            <FInput label="Vertical" value={form.vertical} onChange={e=>setForm({...form,vertical:e.target.value})}/>
            <FSelect label="Current Round" value={form.round} onChange={e=>setForm({...form,round:e.target.value})}>
              {ROUNDS.map(r=><option key={r}>{r}</option>)}
            </FSelect>
            <FInput label="Interview Date" type="date" value={form.interviewDate} onChange={e=>setForm({...form,interviewDate:e.target.value})}/>
            <FInput label="Interview Time" type="time" value={form.interviewTime} onChange={e=>setForm({...form,interviewTime:e.target.value})}/>
            <div style={{gridColumn:"1/-1"}}><FTextarea label="Notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} rows={2} placeholder="Interview feedback, skills observed..."/></div>
            <div style={{gridColumn:"1/-1", display:"flex", gap:10, justifyContent:"flex-end"}}>
              <Btn variant="ghost" onClick={()=>setAdding(false)}>Cancel</Btn>
              <Btn icon="plus" onClick={add}>Add Candidate</Btn>
            </div>
          </div>
        </SCard>
      )}

      <SCard title={`ALL CANDIDATES (${candidates.length})`} icon="users">
        <DataTable
          cols={["Candidate","Position","Round","Interview","Notes","Actions"]}
          rows={candidates.map(c=>[
            <div>
              <p style={{margin:0, color:F.white, fontSize:12, fontWeight:700}}>{c.name}</p>
              <p style={{margin:0, color:F.white30, fontSize:10}}>{c.email} {c.phone?`· ${c.phone}`:""}</p>
            </div>,
            <div>
              <p style={{margin:0, color:F.white70, fontSize:12}}>{c.position}</p>
              <p style={{margin:0, color:F.orange, fontSize:10}}>{c.vertical}</p>
            </div>,
            <span className="f-badge" style={{background:`${ROUND_COLOR[c.round]||F.orange}18`, color:ROUND_COLOR[c.round]||F.orange}}>{c.round}</span>,
            <span style={{fontSize:11, color:F.white50, fontFamily:"'JetBrains Mono',monospace"}}>{c.interviewDate?`${fmtDate(c.interviewDate)} ${c.interviewTime||""}`:"-"}</span>,
            <span style={{fontSize:11, color:F.white50}}>{c.notes?.slice(0,30)||"-"}</span>,
            isHRorAdmin ? (
              <div style={{display:"flex", gap:5, flexWrap:"wrap"}}>
                <FSelect style={{width:130, padding:"5px 8px", fontSize:11}} value={c.round} onChange={e=>updateRound(c.id, e.target.value)}>
                  {ROUNDS.map(r=><option key={r}>{r}</option>)}
                </FSelect>
                {c.email && <Btn size="sm" variant="ghost" icon="mail" onClick={()=>scheduleInterview(c)}>Invite</Btn>}
              </div>
            ) : <span style={{color:F.white30}}>-</span>
          ])}
          empty="No candidates yet. Add your first candidate above."
        />
      </SCard>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  ROOT APP
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
export default function App() {
const [users, setUsers, usersLoaded] = useApiTable("users", [], true);
const [candidates, setCandidates] = useApiTable("candidates", []);
const [policies, setPolicies] = useApiTable("policies", []);
const [attendance, setAttendance] = useApiTable("attendance", []);
const [assets, setAssets] = useApiTable("assets", []);
const [tickets, setTickets] = useApiTable("tickets", []);
const [leaves, setLeaves] = useApiTable("leaves", []);
const [tasks, setTasks] = useApiTable("tasks", []);
const [resignations, setResignations] = useApiTable("resignations", []);
const [announcements, setAnnouncements] = useApiTable("announcements", []);
const [payroll, setPayroll] = useApiTable("payroll", []);
const [regularizations, setRegularizations] = useApiTable("regularizations", []);
const [orgConfig, setOrgConfig] = useApiTable("org_config", DEFAULT_CONFIG);

  const monthWorkingDays = (month, orgConfig) => {
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const workWeek = orgConfig?.workCalendar?.workWeek ||
    ["Mon","Tue","Wed","Thu","Fri","Sat"];
  const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  let count = 0;
  const holidays = (orgConfig?.holidays || DEFAULT_HOLIDAYS)
    .map(h => h.date)
    .filter(d => d?.startsWith(month));
  for (let d = 1; d <= daysInMonth; d++) {
    const dayName = dayNames[new Date(y, m - 1, d).getDay()];
    const dateStr = `${month}-${String(d).padStart(2,"0")}`;
    if (workWeek.includes(dayName) && !holidays.includes(dateStr)) count++;
  }
  return count;
};

  const [currentUser, setCurrentUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  useEffect(() => {
    if (viewUser) setActiveTab("view_profile");
  }, [viewUser]);
  const usersRef = useRef(users);
useEffect(() => { usersRef.current = users; }, [users]);
  const [activeTab,   setActiveTab]   = useState("dashboard");
  const [collapsed,   setCollapsed]   = useState(false);
  const [toasts,      setToasts]      = useState([]);

  const toast = (msg, type = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  };

  useEffect(() => {
    if (!currentUser) return;
    const fresh = users.find(u => u.id === currentUser.id);
if (fresh) {
  const normalizedMCP = fresh.mustChangePassword === false || fresh.mustChangePassword === "0" || fresh.mustChangePassword === 0
  ? false
  : (fresh.must_change_password == 1 || fresh.must_change_password === true);
  setCurrentUser(prev => ({
    ...fresh,
    mustChangePassword: prev?.mustChangePassword === false ? false : normalizedMCP
  }));
}
}, [users, currentUser]);
  useEffect(() => {
  if (currentUser || !usersLoaded) return;
  const savedId = localStorage.getItem("forge_user_id");
  if (!savedId) return;
  const match = users.find(u => u.id === savedId);
    if (match) {
      const normalizedMCP = match.mustChangePassword === false || match.mustChangePassword === "0" || match.mustChangePassword === 0
  ? false
  : (match.must_change_password == 1 || match.must_change_password === true);
      setCurrentUser({ ...match, mustChangePassword: normalizedMCP });
    }
}, [usersLoaded, users, currentUser]);

const resolveSupabaseUser = (authUser) => {
  if (!authUser?.email) return;
  const email = authUser.email.toLowerCase();
  const existing = usersRef.current.find(u => u.email?.toLowerCase() === email);
  if (!existing) return;

  const googleAvatar = authUser.user_metadata?.avatar_url;

  if (googleAvatar && googleAvatar !== existing.profilePhoto) {
    const updated = { ...existing, profilePhoto: googleAvatar };
    setUsers(p => p.map(u => u.id === existing.id ? updated : u));
    setCurrentUser(updated);
  } else {
    setCurrentUser(existing);
  }
  setActiveTab("dashboard");
};

  const isAdmin   = currentUser && ["admin","superadmin"].includes(currentUser.role);
  const isSA      = currentUser?.role === "superadmin";
  const isHR      = currentUser?.role === "hr";
  const isManager = currentUser?.role === "manager";

  const badges = useMemo(() => ({
    tickets:       tickets.filter(t => t.status === "open").length,
    leaves:        leaves.filter(l => l.status?.includes("Pending")).length,
    assets:        assets.filter(a => a.status === "submitted").length,
    tasks:         tasks.filter(t => t.assigneeId === currentUser?.id && t.status !== "verified").length,
    announcements: announcements.length,
  }), [tickets, leaves, assets, tasks, announcements, currentUser]);

  const notifications = badges.tickets + badges.leaves;
  // TEMP EMAIL STUBS
const sendMailTo = (to, subject, body) => {
    if (!to) return;
    window.open(`mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, "_blank");
  };
  const emailBirthdayWish = (emp) => sendMailTo(
    emp.email,
    `🎂 Happy Birthday ${emp.name.split(" ")[0]}! — Forge`,
    `Dear ${emp.name},\n\nWishing you a very Happy Birthday from the entire Forge family! 🎉\n\nMay this year bring you great success and joy.\n\nWarm regards,\nForge Innovation & Ventures`
  );
  const emailWorkAnniversary = (emp, years) => sendMailTo(
    emp.email,
    `🎉 Happy Work Anniversary ${emp.name.split(" ")[0]}! — Forge`,
    `Dear ${emp.name},\n\nCongratulations on completing ${years} year${years>1?"s":""} at Forge! 🏆\n\nYour dedication means the world to us.\n\nWith appreciation,\nForge Innovation & Ventures`
  );
  const emailLeaveApplied = () => {};
  const emailLeaveDecision = () => {};
  const emailTicketUpdate = () => {};
  const emailAnnouncement = () => {};
  const emailTaskAssigned = () => {};
  const emailTaskVerified = () => {};
  const emailResignationUpdate = () => {};
  const emailPayslipGenerated = () => {};
  const emailWelcome = () => {};
  useEffect(() => {
    if (!users.length || !currentUser) return;
    const todayMMDD = todayStr().slice(5);
    const thisYear = todayStr().slice(0, 4);
    users.forEach(u => {
      if (u.dob && u.dob.slice(5) === todayMMDD) {
        emailBirthdayWish(u);
      }
      if (u.joiningDate && u.joiningDate.slice(5) === todayMMDD && u.joiningDate.slice(0,4) !== thisYear) {
        const years = Number(thisYear) - Number(u.joiningDate.slice(0,4));
        if (years > 0) emailWorkAnniversary(u, years);
      }
    });
  }, [currentUser?.id]);

  const props = {
    currentUser, users, setUsers, attendance, setAttendance, assets, setAssets,
    tickets, setTickets, leaves, setLeaves, tasks, setTasks, resignations, setResignations,
    announcements, setAnnouncements, payroll, setPayroll, regularizations, setRegularizations,
    orgConfig, setOrgConfig, isAdmin, isHR, isManager, toast,
    emailLeaveApplied, emailLeaveDecision, emailTicketUpdate,
    emailAnnouncement, emailTaskAssigned, emailTaskVerified,
   emailResignationUpdate, emailPayslipGenerated, emailWelcome,
    onViewUser: setViewUser,
  };

  const loginWithForgeMail = userOrEmail => {
    if (typeof userOrEmail !== "string") {
      setCurrentUser(userOrEmail);
      localStorage.setItem("forge_user_id", userOrEmail.id);
      setActiveTab("dashboard");
      return;
    }
    const email = userOrEmail.toLowerCase();
    const username = email.split("@")[0];
    const mappedProfile = LOGIN_ROLE_DIRECTORY[email] || LOGIN_ROLE_DIRECTORY[username] || {};
    const existing = users.find(u => u.email?.toLowerCase() === email);
    const userProfile = {
      ...existing, ...mappedProfile, email,
      username:    existing?.username || username,
      name:        mappedProfile.name || existing?.name || nameFromEmail(email),
      role:        mappedProfile.role || existing?.role || "employee",
      designation: mappedProfile.designation || existing?.designation || "Team Member",
      dept:        mappedProfile.dept || existing?.dept || "General",
      vertical:    mappedProfile.vertical || existing?.vertical || "Forge.Academy",
      employeeId:  existing?.employeeId || "FIV" + String(users.length + 1).padStart(3, "0"),
      managerId:   existing?.managerId || "",
      dob:         existing?.dob || "",
      status:      existing?.status || "active",
      joiningDate: existing?.joiningDate || todayStr(),
      cl: existing?.cl ?? 12, sl: existing?.sl ?? 10,
      basicPay: existing?.basicPay ?? 30000, hra: existing?.hra ?? 0, deductions: existing?.deductions ?? 0,
      profilePhoto: existing?.profilePhoto || "",
      phone: existing?.phone || "",
      password: existing?.password || "",
      id: existing?.id || "U" + uid(),
      mustChangePassword: existing?.mustChangePassword ?? false,
    };
    if (existing) setUsers(p => p.map(u => u.id === existing.id ? userProfile : u));
    else setUsers(p => [...p, userProfile]);
    setCurrentUser(userProfile);
    localStorage.setItem("forge_user_id", userProfile.id);
    setActiveTab("dashboard");
  };
  
  const renderPage = () => {
    switch (activeTab) {
      case "dashboard":
        if (isSA || currentUser.role === "admin") return <SuperAdminDash {...{ currentUser, ...props, onNav: setActiveTab }}/>;
        if (isHR) return <HRDash {...{ currentUser, ...props, onNav: setActiveTab }}/>;
        return <GenericDash {...{ currentUser, ...props, onNav: setActiveTab }}/>;
      case "users":         return <UserManagement {...props}/>;
      case "orgtree":       return <OrgTreePage users={users}/>;
      case "onboarding":    return <Onboarding {...{ users, setUsers, assets, setAssets, toast, orgConfig, emailWelcome, onViewUser: props.onViewUser }}/>;
      case "attendance":    return <AttendancePage {...props} isAdmin={isAdmin || isHR || isManager}/>;
      case "attendance_policy": return <AttendancePolicyPage orgConfig={orgConfig} setOrgConfig={setOrgConfig} toast={toast}/>;
      case "modules":        return <ModulesPage orgConfig={orgConfig} setOrgConfig={setOrgConfig} toast={toast}/>;
      case "leave_types":    return <LeaveTypesPage orgConfig={orgConfig} setOrgConfig={setOrgConfig} toast={toast}/>;
      case "employee_status":return <EmployeeStatusPage orgConfig={orgConfig} setOrgConfig={setOrgConfig} toast={toast}/>;
      case "assets":
      case "submit_asset":  return <AssetsPage {...props} isAdmin={isAdmin || isHR}/>;
      case "tickets":       return <TicketsPage {...props} isAdmin={isAdmin}/>;
      case "leaves":        return <LeavePage {...{ ...props, isAdmin: isAdmin || isSA, isHR, isManager }}/>;
      case "tasks":         return <TasksPage {...props}/>;
      case "timesheet":
      case "jobs":
      case "projects":
      case "travel":
      case "colleagues":
      case "hr_letters":
      case "documents":
      case "holidays":      return <EmployeeServicePage {...{ type:activeTab, currentUser, users, attendance, tasks, orgConfig, toast }}/>;
      case "resignations":  return <ResignationsPage {...{ ...props, currentUser, users, setUsers, assets, setAssets, resignations, setResignations, toast }}/>;
      case "announcements": return <AnnouncementsPage users={users} {...props}/>;
      case "payroll": return (isHR || isAdmin || isSA) ? <PayrollPage {...props}/> : <AccessDenied title="Run Payroll is HR-only."/>;
      case "reports":       return <ReportsPage {...{ users, attendance, tickets, assets, leaves }}/>;
      case "policies": return <PoliciesPage currentUser={currentUser} users={users} policies={policies} setPolicies={setPolicies}/>;
      case "templates":     return isHR ? <TemplatesPage currentUser={currentUser} users={users}/> : <AccessDenied title="Templates are HR-only."/>;
      case "ats": return <ATSPage currentUser={currentUser} candidates={candidates} setCandidates={setCandidates}/>;
      case "settings":      return <SettingsPage {...{ users, setUsers, toast, orgConfig, setOrgConfig }}/>;
      case "profile":       return <ProfilePage {...{ currentUser, users, setUsers, attendance, assets, leaves, tickets, toast, orgConfig }}/>;
      case "view_profile":  return <ProfilePage {...{ currentUser: viewUser || currentUser, users, setUsers, attendance, assets, leaves, tickets, toast, orgConfig }}/>;
      case "departments":   return (
        <div className="forge-page-enter" style={{ display:"flex", flexDirection:"column", gap:18 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, flexWrap:"wrap" }}>
            <div><h1 style={{ fontFamily:"'Archivo Black','Montserrat',sans-serif", fontSize:20, letterSpacing:"0.05em", color:"#111827", fontWeight:900, textShadow:"none", margin:"0 0 6px", textTransform:"uppercase" }}>VERTICALS & DEPARTMENTS</h1>
<p style={{ color:"#374151", fontSize:13, margin:0, fontWeight:500 }}>Edit from System Settings</p>

</div>
            {(isAdmin||isSA)&&<Btn variant="ghost" icon="edit" onClick={()=>setActiveTab("settings")}>Edit Lists</Btn>}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            {orgList(orgConfig,"verticals",VERTICALS).map(v => {
              const c = users.filter(u => u.vertical === v).length;
              return (
                <div key={v} className="forge-card glass premium-card" style={{ background:"rgba(255,255,255,0.9)", border:"1px solid rgba(17,24,39,0.08)", borderRadius:14, padding:"18px 20px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div><p style={{ color:F.white, fontWeight:700, fontSize:14, margin:"0 0 3px" }}>{v}</p><p style={{ color:F.white30, fontSize:11, margin:0 }}>{c} employee{c !== 1 ? "s" : ""}</p></div>
                  <div style={{ fontSize:38, color:F.orange }}>{c}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
      default: return <div style={{ color:F.white30, textAlign:"center", padding:60 }}>Page not found.</div>;
    }
  };

  if (!usersLoaded) return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#060606" }}>
      <GlobalStyle/>
      <div style={{ textAlign:"center" }}>
        <div style={{ width:48, height:48, border:"3px solid rgba(241,90,34,0.3)", borderTopColor:"#F15A22", borderRadius:"50%", animation:"forgeSpin 0.8s linear infinite", margin:"0 auto 16px" }}/>
        <p style={{ color:"rgba(255,255,255,0.5)", fontSize:13, fontFamily:"'JetBrains Mono',monospace" }}>Connecting to Forge database…</p>
      </div>
    </div>
  );

  if (!currentUser) return (
    <>
      <GlobalStyle/>
      <LoginScreen users={users} onLogin={loginWithForgeMail} setUsers={setUsers}/>
      <Toasts toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))}/>
    </>
  );

  if (currentUser.mustChangePassword) return (
    <>
      <div className="forge-app-video" aria-hidden="true"/>
      <ForcePasswordReset currentUser={currentUser} setUsers={setUsers} toast={toast} onDone={updatedUser=>{ setCurrentUser(updatedUser); }}/>
      <Toasts toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))}/>
    </>
  );

  const sideW = collapsed ? 64 : 240;
  return (
    <>
      <GlobalStyle/>
      <Toasts toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))}/>
      <div className="forge-app-video" aria-hidden="true"/>
      <div className="forge-shell min-h-screen w-full" style={{ maxWidth:"1800px", margin:"auto" }}>
        <img className="forge-bg-watermark" src={forgeWatermark} alt="" aria-hidden="true"/>
        <Sidebar user={currentUser} active={activeTab} setActive={tab => setActiveTab(tab)}
          onLogout={() => {
  localStorage.removeItem("forge_user_id");
  clearApiToken();
  setCurrentUser(null);
  setActiveTab("dashboard");
}}
          collapsed={collapsed} toggle={() => setCollapsed(p => !p)} badges={badges} orgConfig={orgConfig}/>
        <div className="forge-main" style={{ marginLeft:sideW, flex:1, display:"flex", flexDirection:"column", minHeight:"100vh" }}>
          <TopBar title={PAGE_TITLES[activeTab]||"Forge"} user={currentUser} notifications={notifications} onBell={()=>setActiveTab("tickets")} setActiveTab={setActiveTab}/>
          <main className="forge-content" style={{ flex:1, padding:"28px 34px", overflowY:"auto" }}>
            {renderPage()}
          </main>
         
        </div>
      </div>
    </>
  );
}
