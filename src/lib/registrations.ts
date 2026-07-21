<<<<<<< HEAD
import { getClient, query, queryOne } from "./db";
=======
import { getPool, query, queryOne } from "./db";
>>>>>>> 8296b560ae69fbc5eb23de84732e010fbbe10c9e
import { getSettings, tierForPosition } from "./settings";

export interface RegistrationInput {
  studentName: string;
  school: string;
  version: string;
  gender: "Male" | "Female";
  contactWhatsapp: string;
  fatherName: string;
  motherName: string;
  address: string;
  emergencyContact: string;
  transactionId: string;
}

export interface Registration {
  id: number;
  reg_no: number | null;
  status: "pending" | "confirmed" | "rejected";
  student_name: string;
  school: string;
  version: string;
  gender: string;
  contact_whatsapp: string;
  father_name: string;
  mother_name: string;
  address: string;
  emergency_contact: string;
  tier_label: string;
  amount_bdt: number;
  transaction_id: string;
  payment_number_used: string | null;
  admin_note: string | null;
  confirmed_by: number | null;
  confirmed_at: string | null;
  rejected_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface Kpis {
  totalConfirmed: number;
  totalPending: number;
  male: number;
  female: number;
  schools: number;
  totalRevenue: number;
}

/** Confirmed-only KPIs — these are the "bigly" public numbers. */
export async function getPublicKpis(): Promise<Kpis> {
  const row = await queryOne<{
    total_confirmed: string;
    male: string;
    female: string;
    schools: string;
    total_revenue: string;
  }>(
    `SELECT
      COUNT(*) FILTER (WHERE status = 'confirmed') AS total_confirmed,
      COUNT(*) FILTER (WHERE status = 'confirmed' AND gender = 'Male') AS male,
      COUNT(*) FILTER (WHERE status = 'confirmed' AND gender = 'Female') AS female,
      COUNT(DISTINCT school) FILTER (WHERE status = 'confirmed') AS schools,
      COALESCE(SUM(amount_bdt) FILTER (WHERE status = 'confirmed'), 0) AS total_revenue
     FROM registrations`
  );
  const totalPendingRow = await queryOne<{ c: string }>(
    `SELECT COUNT(*) AS c FROM registrations WHERE status = 'pending'`
  );
  return {
    totalConfirmed: parseInt(row?.total_confirmed ?? "0", 10),
    male: parseInt(row?.male ?? "0", 10),
    female: parseInt(row?.female ?? "0", 10),
    schools: parseInt(row?.schools ?? "0", 10),
    totalRevenue: parseInt(row?.total_revenue ?? "0", 10),
    totalPending: parseInt(totalPendingRow?.c ?? "0", 10),
  };
}

/**
 * Create a pending registration. Pricing tier is computed based on
 * (confirmed count + pending count) + 1, so pricing reflects real demand,
 * not just confirmed slots (prevents undercharging once tier1 is nearly full).
 */
export async function createRegistration(input: RegistrationInput): Promise<Registration> {
  const settings = await getSettings();

  const countRow = await queryOne<{ c: string }>(
    `SELECT COUNT(*) AS c FROM registrations WHERE status IN ('confirmed','pending')`
  );
  const position = parseInt(countRow?.c ?? "0", 10) + 1;
  const tier = tierForPosition(position, settings);

  const row = await queryOne<Registration>(
    `INSERT INTO registrations
      (student_name, school, version, gender, contact_whatsapp, father_name,
       mother_name, address, emergency_contact, tier_label, amount_bdt, transaction_id, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending')
     RETURNING *`,
    [
      input.studentName.trim(),
      input.school.trim(),
      input.version,
      input.gender,
      input.contactWhatsapp.trim(),
      input.fatherName.trim(),
      input.motherName.trim(),
      input.address.trim(),
      input.emergencyContact.trim(),
      tier.label,
      tier.amount,
      input.transactionId.trim(),
    ]
  );
  return row!;
}

/**
 * Confirm a registration: atomically assigns the next registration number
 * (26080001, 26080002, ...) using a row-level lock on reg_counter to avoid
 * duplicate numbers under concurrent admin actions.
 */
export async function confirmRegistration(
  id: number,
  adminId: number
): Promise<Registration> {
<<<<<<< HEAD
  const client = await getClient();
=======
  const client = await getPool().connect();
>>>>>>> 8296b560ae69fbc5eb23de84732e010fbbe10c9e
  try {
    await client.query("BEGIN");

    const existing = await client.query<Registration>(
      `SELECT * FROM registrations WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const reg = existing.rows[0];
    if (!reg) throw new Error("Registration not found");
    if (reg.status === "confirmed") {
      await client.query("ROLLBACK");
      return reg;
    }

    const counterRes = await client.query<{ next_value: number }>(
      `UPDATE reg_counter SET next_value = next_value + 1
       WHERE id = 1 RETURNING next_value - 1 AS next_value`
    );
    const regNo = counterRes.rows[0].next_value;

    const updated = await client.query<Registration>(
      `UPDATE registrations
       SET status = 'confirmed', reg_no = $1, confirmed_by = $2, confirmed_at = now(), updated_at = now()
       WHERE id = $3 RETURNING *`,
      [regNo, adminId, id]
    );

    await client.query("COMMIT");
    return updated.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function rejectRegistration(id: number, reason: string): Promise<Registration> {
  const row = await queryOne<Registration>(
    `UPDATE registrations
     SET status = 'rejected', rejected_reason = $1, updated_at = now()
     WHERE id = $2 RETURNING *`,
    [reason, id]
  );
  if (!row) throw new Error("Registration not found");
  return row;
}

export async function listRegistrations(opts: {
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{ rows: Registration[]; total: number }> {
  const conditions: string[] = [];
  const params: any[] = [];

  if (opts.status && opts.status !== "all") {
    params.push(opts.status);
    conditions.push(`status = $${params.length}`);
  }
  if (opts.search) {
    params.push(`%${opts.search}%`);
    const idx = params.length;
    conditions.push(
      `(student_name ILIKE $${idx} OR school ILIKE $${idx} OR contact_whatsapp ILIKE $${idx} OR transaction_id ILIKE $${idx} OR CAST(reg_no AS TEXT) ILIKE $${idx})`
    );
  }
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const totalRow = await queryOne<{ c: string }>(
    `SELECT COUNT(*) AS c FROM registrations ${whereClause}`,
    params
  );

  const limit = opts.limit ?? 50;
  const offset = opts.offset ?? 0;
  params.push(limit);
  params.push(offset);

  const rows = await query<Registration>(
    `SELECT * FROM registrations ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { rows, total: parseInt(totalRow?.c ?? "0", 10) };
}

export async function findByRegNoOrPhone(query_: string): Promise<Registration[]> {
  const isNumeric = /^\d+$/.test(query_.trim());
  if (isNumeric) {
    return query<Registration>(
      `SELECT * FROM registrations WHERE reg_no = $1 OR contact_whatsapp = $2 ORDER BY created_at DESC`,
      [parseInt(query_.trim(), 10) || -1, query_.trim()]
    );
  }
  return query<Registration>(
    `SELECT * FROM registrations WHERE contact_whatsapp = $1 ORDER BY created_at DESC`,
    [query_.trim()]
  );
}
