import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabase";


const KEY_TO_TABLE = {
  fos_users_v4:           { table:"users",           toRow:userToRow,       fromRow:rowToUser },
  fos_att_v4:             { table:"attendance",      toRow:attToRow,        fromRow:rowToAtt },
  fos_assets_v4:          { table:"assets",          toRow:assetToRow,      fromRow:rowToAsset },
  fos_tickets_v4:         { table:"tickets",         toRow:ticketToRow,     fromRow:rowToTicket },
  fos_leaves_v4:          { table:"leaves",          toRow:leaveToRow,      fromRow:rowToLeave },
  fos_tasks_v4:           { table:"tasks",           toRow:taskToRow,       fromRow:rowToTask },
  fos_announcements_v4:   { table:"announcements",   toRow:annToRow,        fromRow:rowToAnn },
  fos_payroll_v4:         { table:"payroll",         toRow:payToRow,        fromRow:rowToPay },
  fos_regularizations_v1: { table:"regularizations", toRow:regToRow,        fromRow:rowToReg },
  fos_resignations_v1: { table:"resignations", toRow:resigToRow, fromRow:rowToResig },
  fos_org_config_v1:      { table:"org_config",      toRow:null,            fromRow:null },
};
function resigToRow(r) {
  return {
    id: r.id, user_id: r.userId, name: r.name, dept: r.dept || "",
    manager_id: r.managerId || "", requested_date: r.requestedDate,
    last_working_date: r.lastWorkingDate, notice_period: r.noticePeriod,
    personal_email: r.personalEmail || "", phone: r.phone || "",
    reason: r.reason, letter: r.letter, handover_notes: r.handoverNotes || "",
    handover: r.handover || "", status: r.status,
  };
}
function rowToResig(r) {
  return {
    id: r.id, userId: r.user_id, name: r.name, dept: r.dept,
    managerId: r.manager_id, requestedDate: r.requested_date,
    lastWorkingDate: r.last_working_date, noticePeriod: r.notice_period,
    personalEmail: r.personal_email, phone: r.phone,
    reason: r.reason, letter: r.letter, handoverNotes: r.handover_notes,
    handover: r.handover, status: r.status,
  };
}
function userToRow(u) {
  return {
    id: u.id, employee_id: u.employeeId || "", name: u.name || "",
    username: u.username || "", password: u.password || "", role: u.role || "employee",
    designation: u.designation || "", dept: u.dept || "", email: u.email || "",
    phone: u.phone || "", vertical: u.vertical || "", manager_id: u.managerId || "",
    dob: u.dob || "", profile_photo: u.profilePhoto || "", joining_date: u.joiningDate || "",
    status: u.status || "active", cl: u.cl ?? 12, sl: u.sl ?? 10,
    basic_pay: u.basicPay ?? 0, hra: u.hra ?? 0, deductions: u.deductions ?? 0,
    must_change_password: u.mustChangePassword ?? true,
  };
}
function rowToUser(r) {
  return {
    id: r.id, employeeId: r.employee_id, name: r.name, username: r.username,
    password: r.password, role: r.role, designation: r.designation, dept: r.dept,
    email: r.email, phone: r.phone, vertical: r.vertical, managerId: r.manager_id,
    dob: r.dob, profilePhoto: r.profile_photo, joiningDate: r.joining_date,
    status: r.status, cl: r.cl, sl: r.sl, basicPay: r.basic_pay, hra: r.hra,
    deductions: r.deductions, mustChangePassword: r.must_change_password,
  };
}

function attToRow(a) {
  return {
    id: a.id, user_id: a.userId, name: a.name, date: a.date,
    time_in: a.in, time_out: a.out || null, loc_in: a.locIn || "",
    loc_out: a.locOut || "", regularized: a.regularized || false,
  };
}
function rowToAtt(r) {
  return {
    id: r.id, userId: r.user_id, name: r.name, date: r.date,
    in: r.time_in, out: r.time_out, locIn: r.loc_in, locOut: r.loc_out,
    regularized: r.regularized,
  };
}

function assetToRow(a) {
  return {
    id: a.id, emp_id: a.empId, emp_name: a.empName, dept: a.dept || "",
    vertical: a.vertical || "", asset_type: a.assetType, serial_number: a.serialNumber,
    description: a.description || "", photo: a.photo || "", date: a.date,
    status: a.status || "submitted",
  };
}
function rowToAsset(r) {
  return {
    id: r.id, empId: r.emp_id, empName: r.emp_name, dept: r.dept,
    vertical: r.vertical, assetType: r.asset_type, serialNumber: r.serial_number,
    description: r.description, photo: r.photo, date: r.date, status: r.status,
  };
}

function ticketToRow(t) {
  return {
    id: t.id, emp_id: t.empId, emp_name: t.empName, vertical: t.vertical || "",
    category: t.category, asset_type: t.assetType, description: t.description,
    priority: t.priority, status: t.status || "open", notes: t.notes || "", date: t.date,
  };
}
function rowToTicket(r) {
  return {
    id: r.id, empId: r.emp_id, empName: r.emp_name, vertical: r.vertical,
    category: r.category, assetType: r.asset_type, description: r.description,
    priority: r.priority, status: r.status, notes: r.notes, date: r.date,
  };
}

function leaveToRow(l) {
  return {
    id: l.id, user_id: l.userId, name: l.name, dept: l.dept || "",
    vertical: l.vertical || "", leave_date: l.leaveDate, leave_type: l.leaveType,
    reason: l.reason, days: l.days || 1, status: l.status, date: l.date,
  };
}
function rowToLeave(r) {
  return {
    id: r.id, userId: r.user_id, name: r.name, dept: r.dept, vertical: r.vertical,
    leaveDate: r.leave_date, leaveType: r.leave_type, reason: r.reason,
    days: r.days, status: r.status, date: r.date,
  };
}

function taskToRow(t) {
  return {
    id: t.id, assignee_id: t.assigneeId, assignee_name: t.assigneeName,
    assigned_by_id: t.assignedById, assigned_by: t.assignedBy, title: t.title,
    details: t.details || "", due_date: t.dueDate, status: t.status || "assigned",
    upload_name: t.uploadName || "", verified_by: t.verifiedBy || "", date: t.date,
  };
}
function rowToTask(r) {
  return {
    id: r.id, assigneeId: r.assignee_id, assigneeName: r.assignee_name,
    assignedById: r.assigned_by_id, assignedBy: r.assigned_by, title: r.title,
    details: r.details, dueDate: r.due_date, status: r.status,
    uploadName: r.upload_name, verifiedBy: r.verified_by, date: r.date,
  };
}

function annToRow(a) {
  return {
    id: a.id, title: a.title, body: a.body, audience: a.audience,
    created_by: a.createdBy, date: a.date,
  };
}
function rowToAnn(r) {
  return {
    id: r.id, title: r.title, body: r.body, audience: r.audience,
    createdBy: r.created_by, date: r.date,
  };
}

function payToRow(p) {
  return {
    id: p.id, month: p.month, user_id: p.userId, employee_id: p.employeeId,
    email: p.email || "", name: p.name, role: p.role, dept: p.dept,
    basic: p.basic, hra: p.hra, gross: p.gross, deductions: p.deductions, net: p.net,
    present_days: p.presentDays, approved_leave: p.approvedLeave, short_days: p.shortDays,
    unpaid_days: p.unpaidDays, payable_days: p.payableDays, work_days: p.workDays,
    generated_by: p.generatedBy, date: p.date,
  };
}
function rowToPay(r) {
  return {
    id: r.id, month: r.month, userId: r.user_id, employeeId: r.employee_id,
    email: r.email, name: r.name, role: r.role, dept: r.dept,
    basic: r.basic, hra: r.hra, gross: r.gross, deductions: r.deductions, net: r.net,
    presentDays: r.present_days, approvedLeave: r.approved_leave, shortDays: r.short_days,
    unpaidDays: r.unpaid_days, payableDays: r.payable_days, workDays: r.work_days,
    generatedBy: r.generated_by, date: r.date,
  };
}

function regToRow(r) {
  return {
    id: r.id, user_id: r.userId, name: r.name, dept: r.dept || "",
    date: r.date, time_in: r.in, time_out: r.out, reason: r.reason,
    status: r.status || "pending", date_requested: r.dateRequested,
  };
}
function rowToReg(r) {
  return {
    id: r.id, userId: r.user_id, name: r.name, dept: r.dept,
    date: r.date, in: r.time_in, out: r.time_out, reason: r.reason,
    status: r.status, dateRequested: r.date_requested,
  };
}

export function useSupabaseTable(lsKey, init) {
  const cfg = KEY_TO_TABLE[lsKey];
  const [data, setData] = useState(init);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!cfg) { setLoaded(true); return; }

    // ── Timeout fallback: if Supabase doesn't respond in 8s, use init data ──
    const timeout = setTimeout(() => {
      console.warn(`[Forge] Supabase timeout for ${lsKey}, falling back to seed data`);
      setLoaded(true);
    }, 8000);

    if (lsKey === "fos_org_config_v1") {
      supabase.from("org_config").select("*").eq("id", 1).single()
        .then(({ data: row, error }) => {
          clearTimeout(timeout);
          if (error) {
            console.error(`[Forge] org_config fetch error:`, error.message);
          } else if (row?.config) {
            setData(row.config);
          }
          setLoaded(true);
        })
        .catch(err => {
          clearTimeout(timeout);
          console.error(`[Forge] org_config exception:`, err);
          setLoaded(true);
        });
      return () => clearTimeout(timeout);
    }

    supabase.from(cfg.table).select("*")
      .then(({ data: rows, error }) => {
        clearTimeout(timeout);
        if (error) {
          console.error(`[Forge] ${lsKey} fetch error:`, error.message, error.code);
          // Still mark loaded so app doesn't hang — uses init/seed data
        } else if (rows?.length) {
          setData(rows.map(cfg.fromRow));
        }
        setLoaded(true);
      })
      .catch(err => {
        clearTimeout(timeout);
        console.error(`[Forge] ${lsKey} exception:`, err);
        setLoaded(true);
      });

    return () => clearTimeout(timeout);
  }, []);

  const save = useCallback((v) => {
    setData(prev => {
      const next = typeof v === "function" ? v(prev) : v;

      (async () => {
        if (!cfg) return;

        if (lsKey === "fos_org_config_v1") {
          const { error } = await supabase.from("org_config")
            .upsert({ id: 1, config: next, updated_at: new Date().toISOString() });
          if (error) console.error("[Forge] Supabase org_config save error:", error.message);
          return;
        }

        if (Array.isArray(next)) {
          const rows = next.map(cfg.toRow);
          if (rows.length > 0) {
            const { error } = await supabase.from(cfg.table)
              .upsert(rows, { onConflict: "id" });
            if (error) console.error(`[Forge] ${lsKey} upsert error:`, error.message);
          }
          const { data: existing } = await supabase.from(cfg.table).select("id");
          const nextIds = new Set(rows.map(r => r.id));
          const toDelete = (existing || []).map(r => r.id).filter(id => !nextIds.has(id));
          if (toDelete.length) {
            const { error } = await supabase.from(cfg.table).delete().in("id", toDelete);
            if (error) console.error(`[Forge] ${lsKey} delete error:`, error.message);
          }
        }
      })();

      return next;
    });
  }, [lsKey, cfg]);

  return [data, save, loaded];
}