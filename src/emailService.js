// emailService.js — Forge Portal email notifications
// Wire these to Resend / SendGrid / Supabase Edge Functions when ready.
// For now they log to console so the app works without any email config.

const send = (to, subject, body) => {
  console.log(`[EMAIL] To: ${to} | Subject: ${subject}`, body);
};

export const emailLeaveApplied = ({ employee, leave, managerEmail }) => {
  send(managerEmail,
    `Leave Request from ${employee.name}`,
    { type: leave.leaveType, date: leave.leaveDate, days: leave.days, reason: leave.reason }
  );
};

export const emailLeaveDecision = ({ employee, leave, decision, decidedBy }) => {
  if (!employee.email) return;
  send(employee.email,
    `Your leave request has been ${decision}`,
    { type: leave.leaveType, date: leave.leaveDate, decision, decidedBy }
  );
};

export const emailTicketUpdate = ({ employee, ticket, newStatus, updatedBy }) => {
  if (!employee.email) return;
  send(employee.email,
    `IT Ticket ${ticket?.id} is now ${newStatus}`,
    { category: ticket?.category, newStatus, updatedBy }
  );
};

export const emailAnnouncement = ({ announcement, recipientEmails }) => {
  recipientEmails.forEach(email =>
    send(email, announcement.title, { body: announcement.body, audience: announcement.audience })
  );
};

export const emailTaskAssigned = ({ assignee, task, assignedBy }) => {
  if (!assignee?.email) return;
  send(assignee.email,
    `New task assigned: ${task.title}`,
    { details: task.details, dueDate: task.dueDate, assignedBy }
  );
};

export const emailTaskVerified = ({ assignee, task, verifiedBy }) => {
  if (!assignee?.email) return;
  send(assignee.email,
    `Task verified: ${task?.title}`,
    { verifiedBy }
  );
};

export const emailResignationUpdate = ({ employee, resignation, newStatus, notifyEmail, decidedBy }) => {
  if (employee?.email) send(employee.email,
    `Your resignation status: ${newStatus}`,
    { lastWorkingDate: resignation?.lastWorkingDate, newStatus, decidedBy }
  );
  if (notifyEmail) send(notifyEmail,
    `Resignation update for ${employee?.name}: ${newStatus}`,
    { decidedBy }
  );
};

export const emailPayslipGenerated = ({ employee, payRow, month }) => {
  if (!employee?.email) return;
  send(employee.email,
    `Your payslip for ${month} is ready`,
    { net: payRow.net, payableDays: payRow.payableDays, workDays: payRow.workDays }
  );
};

export const emailWelcome = ({ employee, temporaryPassword }) => {
  if (!employee?.email) return;
  send(employee.email,
    `Welcome to Forge Portal, ${employee.name}!`,
    { username: employee.username, temporaryPassword, portal: "https://forgeops.in" }
  );
};