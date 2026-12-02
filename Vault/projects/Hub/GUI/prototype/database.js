(() => {
  "use strict";

  const databaseName = "kf-hub-gui-prototype";
  const storageName = "snapshots";
  const snapshotKey = "sqlite";
  let SqlDatabase;
  let sql;
  let storage;
  let writeQueue = Promise.resolve();

  function openStorage() {
    if (!window.indexedDB) {
      throw new Error("This browser does not support IndexedDB, which is required to persist the local demo database.");
    }

    return new Promise((resolve, reject) => {
      const request = window.indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storageName);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error(`Could not open browser storage: ${request.error?.message || "unknown error"}`));
      request.onblocked = () => reject(new Error("Browser storage is blocked by another open prototype tab. Close the other tab and reload."));
    });
  }

  function readSnapshot() {
    return new Promise((resolve, reject) => {
      const transaction = storage.transaction(storageName, "readonly");
      const request = transaction.objectStore(storageName).get(snapshotKey);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(new Error(`Could not read the local SQLite snapshot: ${request.error?.message || "unknown error"}`));
      transaction.onerror = () => reject(new Error(`Could not read browser storage: ${transaction.error?.message || "unknown error"}`));
    });
  }

  function persistSnapshot() {
    const bytes = sql.export();
    const snapshot = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    return new Promise((resolve, reject) => {
      const transaction = storage.transaction(storageName, "readwrite");
      transaction.objectStore(storageName).put(snapshot, snapshotKey);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(new Error(`Could not persist the local SQLite snapshot: ${transaction.error?.message || "unknown error"}`));
      transaction.onabort = () => reject(new Error(`Could not persist the local SQLite snapshot: ${transaction.error?.message || "transaction aborted"}`));
    });
  }

  function selectRows(statement, parameters = []) {
    const query = sql.prepare(statement);
    try {
      query.bind(parameters);
      const rows = [];
      while (query.step()) rows.push(query.getAsObject());
      return rows;
    } finally {
      query.free();
    }
  }

  function selectOne(statement, parameters = []) {
    return selectRows(statement, parameters)[0] || null;
  }

  function runTransaction(action) {
    const operation = async () => {
      const backup = sql.export();
      sql.run("BEGIN IMMEDIATE");
      try {
        const result = action();
        sql.run("COMMIT");
        await persistSnapshot();
        return result;
      } catch (error) {
        try {
          sql.run("ROLLBACK");
        } catch {
          sql.close();
          sql = new SqlDatabase(backup);
        }
        throw error;
      }
    };

    const task = writeQueue.then(operation);
    writeQueue = task.then(() => undefined, () => undefined);
    return task;
  }

  function contactRows(searchText = "", negotiatorFilter = "All (runtime enum)") {
    const query = `%${searchText.trim().toLowerCase()}%`;
    return selectRows(
      `SELECT id, title, first_name AS firstName, last_name AS lastName,
              first_name || ' ' || last_name AS displayName, email, phone,
              company, negotiator, details_json AS detailsJson
       FROM contacts
       WHERE (? = '' OR LOWER(first_name || ' ' || last_name || ' ' ||
                              COALESCE(email, '') || ' ' || COALESCE(phone, '') ||
                              ' ' || COALESCE(company, '')) LIKE ?)
         AND (? = 'All (runtime enum)' OR
              (? = 'My' AND negotiator = 'Avery Demo') OR
              (? = 'Team' AND negotiator <> 'Avery Demo'))
       ORDER BY last_name COLLATE NOCASE, first_name COLLATE NOCASE, id`,
      [searchText.trim(), query, negotiatorFilter, negotiatorFilter, negotiatorFilter],
    );
  }

  function contactDuplicates(searchText, excludeId = null) {
    const query = `%${searchText.trim().toLowerCase()}%`;
    return selectRows(
      `SELECT id, title, first_name AS firstName, last_name AS lastName,
              first_name || ' ' || last_name AS displayName, email, phone,
              company, negotiator, details_json AS detailsJson
       FROM contacts
       WHERE id <> COALESCE(?, -1)
         AND (? = '' OR LOWER(first_name || ' ' || last_name || ' ' ||
                              COALESCE(email, '') || ' ' || COALESCE(phone, '') ||
                              ' ' || COALESCE(company, '')) LIKE ?)
       ORDER BY last_name COLLATE NOCASE, first_name COLLATE NOCASE, id`,
      [excludeId, searchText.trim(), query],
    );
  }

  function saveContact(draft) {
    const firstPhone = Object.values(draft.phones || {}).flat().find(item => item.number?.trim())?.number.trim() || "";
    const primaryEmail = (draft.emails || []).find(item => item.primary && item.email?.trim()) ||
      (draft.emails || []).find(item => item.email?.trim());
    const email = primaryEmail?.email.trim() || "";
    const details = JSON.stringify(draft);
    const updatedAt = new Date().toISOString();

    return runTransaction(() => {
      if (draft.id) {
        sql.run(
          `UPDATE contacts
           SET title = ?, first_name = ?, last_name = ?, email = ?, phone = ?,
               details_json = ?, updated_at = ?
           WHERE id = ?`,
          [draft.title || "", draft.firstName || "", draft.lastName || "", email, firstPhone, details, updatedAt, draft.id],
        );
        if (sql.getRowsModified() !== 1) throw new Error("The contact no longer exists in the local database.");
        return draft.id;
      }

      sql.run(
        `INSERT INTO contacts (title, first_name, last_name, email, phone, company, negotiator, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [draft.title || "", draft.firstName || "", draft.lastName || "", email, firstPhone, "", "Avery Demo", details, updatedAt, updatedAt],
      );
      return selectOne("SELECT last_insert_rowid() AS id").id;
    });
  }

  function companyRows(searchText = "") {
    const query = `%${searchText.trim().toLowerCase()}%`;
    return selectRows(
      `SELECT id, name, category_id AS categoryId, registration_number AS registrationNumber,
              website, email, client_care_status AS clientCareStatus,
              relationship_manager AS relationshipManager, primary_address AS primaryAddress,
              is_fund AS isFund, details_json AS detailsJson
       FROM companies
       WHERE (? = '' OR LOWER(name || ' ' || COALESCE(registration_number, '') || ' ' ||
                              COALESCE(website, '') || ' ' || COALESCE(email, '') || ' ' ||
                              COALESCE(primary_address, '')) LIKE ?)
       ORDER BY name COLLATE NOCASE, id`,
      [searchText.trim(), query],
    );
  }

  function companyDuplicates(searchText, excludeId = null) {
    const query = `%${searchText.trim().toLowerCase()}%`;
    return selectRows(
      `SELECT id, name, category_id AS categoryId, registration_number AS registrationNumber,
              website, email, client_care_status AS clientCareStatus,
              relationship_manager AS relationshipManager, primary_address AS primaryAddress,
              is_fund AS isFund, details_json AS detailsJson
       FROM companies
       WHERE id <> COALESCE(?, -1)
         AND (? = '' OR LOWER(name || ' ' || COALESCE(registration_number, '')) LIKE ?)
       ORDER BY name COLLATE NOCASE, id`,
      [excludeId, searchText.trim(), query],
    );
  }

  function saveCompany(draft) {
    const details = JSON.stringify(draft);
    const updatedAt = new Date().toISOString();
    const values = [
      draft.name || "",
      draft.companyCategoryId || "",
      draft.registrationNumber || "",
      draft.websiteUrl || "",
      draft.email || "",
      draft.clientCareStatusId || "",
      draft.relationshipManager || "",
      Number(Boolean(draft.isFund)),
      details,
      updatedAt,
    ];

    return runTransaction(() => {
      if (draft.id) {
        sql.run(
          `UPDATE companies
           SET name = ?, category_id = ?, registration_number = ?, website = ?, email = ?,
               client_care_status = ?, relationship_manager = ?, is_fund = ?,
               details_json = ?, updated_at = ?
           WHERE id = ?`,
          [...values, draft.id],
        );
        if (sql.getRowsModified() !== 1) throw new Error("The company no longer exists in the local database.");
        return draft.id;
      }

      sql.run(
        `INSERT INTO companies (name, category_id, registration_number, website, email,
                                client_care_status, relationship_manager, is_fund,
                                details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [...values.slice(0, 9), updatedAt, updatedAt],
      );
      return selectOne("SELECT last_insert_rowid() AS id").id;
    });
  }

  function propertyRows({ searchText = "", area = "all", assetTypes = [] } = {}) {
    const query = `%${searchText.trim().toLowerCase()}%`;
    const typeClause = assetTypes.length ? `AND asset_type IN (${assetTypes.map(() => "?").join(", ")})` : "";
    const typeParameters = assetTypes.length ? assetTypes : [];
    return selectRows(
      `SELECT id, asset_type AS assetType, asset_name AS assetName,
              reference_code AS uniqueReferenceCode, address, city, country,
              property_type AS propertyType, ownership, area,
              details_json AS detailsJson
       FROM properties
       WHERE (? = '' OR LOWER(asset_name || ' ' || reference_code || ' ' || address || ' ' ||
                              city || ' ' || property_type || ' ' || ownership) LIKE ?)
         AND (? = 'all' OR area = ?)
         ${typeClause}
       ORDER BY asset_name COLLATE NOCASE, id`,
      [searchText.trim(), query, area, area, ...typeParameters],
    );
  }

  function propertyDuplicates(addressLine1, city = "", country = "", excludeId = null) {
    const addressQuery = `%${addressLine1.trim().toLowerCase()}%`;
    const cityQuery = `%${city.trim().toLowerCase()}%`;
    return selectRows(
      `SELECT id, asset_type AS assetType, asset_name AS assetName,
              reference_code AS uniqueReferenceCode, address, city, country,
              property_type AS propertyType, ownership, area,
              details_json AS detailsJson
       FROM properties
       WHERE id <> COALESCE(?, -1)
         AND (? = '' OR LOWER(address) LIKE ?)
         AND (? = '' OR LOWER(city) LIKE ?)
         AND (? = '' OR country = ?)
       ORDER BY asset_name COLLATE NOCASE, id`,
      [excludeId, addressLine1.trim(), addressQuery, city.trim(), cityQuery, country, country],
    );
  }

  function saveProperty(draft) {
    const details = JSON.stringify(draft);
    const updatedAt = new Date().toISOString();
    const type = draft.assetType || "Property";
    const name = draft.propertyName || draft.addressLine1 || "Unnamed synthetic property";
    const address = draft.addressLine1 || "";
    const propertyType = draft.propertyTypeLabel || draft.propertyTypeId || "";
    const ownership = draft.ownership || "Example Owner Ltd";
    const area = draft.area || "department";

    return runTransaction(() => {
      if (draft.id) {
        sql.run(
          `UPDATE properties
           SET asset_type = ?, asset_name = ?, address = ?, city = ?, country = ?,
               property_type = ?, ownership = ?, area = ?, details_json = ?, updated_at = ?
           WHERE id = ?`,
          [type, name, address, draft.city || "", draft.country || "", propertyType, ownership, area, details, updatedAt, draft.id],
        );
        if (sql.getRowsModified() !== 1) throw new Error("The property no longer exists in the local database.");
        return draft.id;
      }

      sql.run(
        `INSERT INTO properties (asset_type, asset_name, reference_code, address, city, country,
                                 property_type, ownership, area, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [type, name, "LOCAL-PENDING", address, draft.city || "", draft.country || "", propertyType, ownership, area, details, updatedAt, updatedAt],
      );
      const id = selectOne("SELECT last_insert_rowid() AS id").id;
      sql.run("UPDATE properties SET reference_code = ? WHERE id = ?", [`LOCAL-PROP-${id}`, id]);
      return id;
    });
  }

  function activityRows({ searchText = "", status = "all" } = {}) {
    const query = `%${searchText.trim().toLowerCase()}%`;
    return selectRows(
      `SELECT a.id, a.reference_code AS referenceCode, a.activity_name AS activityName,
              a.activity_type AS activityType, a.service_line AS serviceLine, a.status,
              a.property_id AS propertyId, a.negotiator, a.price,
              p.asset_name AS assetName, p.address, p.city,
              a.details_json AS detailsJson
       FROM activities a
       LEFT JOIN properties p ON p.id = a.property_id
       WHERE (? = '' OR LOWER(a.activity_name || ' ' || a.reference_code || ' ' ||
                              a.activity_type || ' ' || a.service_line || ' ' ||
                              a.status || ' ' || COALESCE(p.asset_name, '') || ' ' ||
                              COALESCE(p.address, '')) LIKE ?)
         AND (? = 'all' OR a.status = ?)
       ORDER BY a.activity_name COLLATE NOCASE, a.id`,
      [searchText.trim(), query, status, status],
    );
  }

  function saveActivity(draft) {
    const details = JSON.stringify(draft);
    const updatedAt = new Date().toISOString();
    const values = [
      draft.activityName.trim(),
      draft.activityType,
      draft.serviceLine,
      draft.status,
      Number(draft.propertyId),
      draft.negotiator.trim(),
      draft.price.trim(),
      details,
      updatedAt,
    ];

    return runTransaction(() => {
      if (draft.id) {
        sql.run(
          `UPDATE activities
           SET activity_name = ?, activity_type = ?, service_line = ?, status = ?,
               property_id = ?, negotiator = ?, price = ?, details_json = ?, updated_at = ?
           WHERE id = ?`,
          [...values, draft.id],
        );
        if (sql.getRowsModified() !== 1) throw new Error("The activity no longer exists in the local database.");
        return draft.id;
      }

      const nextReference = selectOne("SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM activities").nextId;
      sql.run(
        `INSERT INTO activities (reference_code, activity_name, activity_type, service_line, status,
                                 property_id, negotiator, price, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-A-${String(nextReference).padStart(3, "0")}`, ...values.slice(0, 8), updatedAt, updatedAt],
      );
      return selectOne("SELECT last_insert_rowid() AS id").id;
    });
  }

  function requirementRows({ searchText = "", type = "all", status = "all" } = {}) {
    const query = `%${searchText.trim().toLowerCase()}%`;
    return selectRows(
      `SELECT id, reference_code AS referenceCode, description, requirement_type AS requirementType,
              status, applicant, location, budget, details_json AS detailsJson
       FROM requirements
       WHERE (? = '' OR LOWER(reference_code || ' ' || description || ' ' || applicant || ' ' || location) LIKE ?)
         AND (? = 'all' OR requirement_type = ?)
         AND (? = 'all' OR status = ?)
       ORDER BY description COLLATE NOCASE, id`,
      [searchText.trim(), query, type, type, status, status],
    );
  }

  function saveRequirement(draft) {
    const updatedAt = new Date().toISOString();
    const values = [draft.description.trim(), draft.requirementType, draft.status, draft.applicant.trim(),
      draft.location.trim(), draft.budget.trim(), JSON.stringify(draft), updatedAt];
    return runTransaction(() => {
      if (draft.id) {
        sql.run(
          `UPDATE requirements SET description = ?, requirement_type = ?, status = ?, applicant = ?,
           location = ?, budget = ?, details_json = ?, updated_at = ? WHERE id = ?`,
          [...values, draft.id],
        );
        if (sql.getRowsModified() !== 1) throw new Error("The requirement no longer exists in the local database.");
        return draft.id;
      }
      const nextId = selectOne("SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM requirements").nextId;
      sql.run(
        `INSERT INTO requirements (reference_code, description, requirement_type, status, applicant,
                                   location, budget, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-R-${String(nextId).padStart(3, "0")}`, ...values.slice(0, 7), updatedAt, updatedAt],
      );
      return selectOne("SELECT last_insert_rowid() AS id").id;
    });
  }

  function requirementSavedSearches() {
    return selectRows(
      `SELECT id, name, search_text AS searchText, requirement_type AS requirementType, status
       FROM requirement_saved_searches ORDER BY name COLLATE NOCASE, id`,
    );
  }

  function saveRequirementSearch(name, criteria) {
    return runTransaction(() => {
      sql.run(
        `INSERT INTO requirement_saved_searches (name, search_text, requirement_type, status)
         VALUES (?, ?, ?, ?)`,
        [name.trim(), criteria.searchText, criteria.type, criteria.status],
      );
    });
  }

  function deleteRequirementSearch(id) {
    return runTransaction(() => {
      sql.run("DELETE FROM requirement_saved_searches WHERE id = ?", [id]);
      if (sql.getRowsModified() !== 1) throw new Error("The saved search no longer exists in the local database.");
    });
  }

  function requirementReport() {
    return selectRows("SELECT status, COUNT(*) AS count FROM requirements GROUP BY status ORDER BY status");
  }

  function tenancyRows({ searchText = "", phase = "all" } = {}) {
    const text = searchText.trim();
    return selectRows(
      `SELECT id, reference_code AS referenceCode, property, tenant, landlord, start_date AS startDate,
              end_date AS endDate, rent, phase, details_json AS detailsJson
       FROM tenancies
       WHERE (? = '' OR LOWER(reference_code || ' ' || property || ' ' || tenant || ' ' || landlord) LIKE ?)
         AND (? = 'all' OR phase = ?)
       ORDER BY property COLLATE NOCASE, id`,
      [text, `%${text.toLowerCase()}%`, phase, phase],
    );
  }

  function saveTenancy(draft) {
    const now = new Date().toISOString();
    const values = [draft.property.trim(), draft.tenant.trim(), draft.landlord.trim(), draft.startDate.trim(),
      draft.endDate.trim(), draft.rent.trim(), draft.phase, JSON.stringify(draft), now];
    return runTransaction(() => {
      if (draft.id) {
        sql.run(
          `UPDATE tenancies SET property = ?, tenant = ?, landlord = ?, start_date = ?, end_date = ?,
           rent = ?, phase = ?, details_json = ?, updated_at = ? WHERE id = ?`,
          [...values, draft.id],
        );
        if (sql.getRowsModified() !== 1) throw new Error("The tenancy no longer exists in the local database.");
        return draft.id;
      }
      const nextId = selectOne("SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM tenancies").nextId;
      sql.run(
        `INSERT INTO tenancies (reference_code, property, tenant, landlord, start_date, end_date, rent,
                                phase, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-T-${String(nextId).padStart(3, "0")}`, ...values.slice(0, 8), now, now],
      );
      return selectOne("SELECT last_insert_rowid() AS id").id;
    });
  }

  function tenancySavedSearches() {
    return selectRows("SELECT id, name, search_text AS searchText, phase FROM tenancy_saved_searches ORDER BY name COLLATE NOCASE, id");
  }

  function saveTenancySearch(name, criteria) {
    return runTransaction(() => {
      sql.run("INSERT INTO tenancy_saved_searches (name, search_text, phase) VALUES (?, ?, ?)",
        [name.trim(), criteria.searchText, criteria.phase]);
    });
  }

  function deleteTenancySearch(id) {
    return runTransaction(() => {
      sql.run("DELETE FROM tenancy_saved_searches WHERE id = ?", [id]);
      if (sql.getRowsModified() !== 1) throw new Error("The saved search no longer exists in the local database.");
    });
  }

  function tenancyReport() {
    return selectRows("SELECT phase, COUNT(*) AS count FROM tenancies GROUP BY phase ORDER BY phase");
  }

  function connexionRows({ searchText = "", type = "all" } = {}) {
    const text = searchText.trim();
    return selectRows(
      `SELECT id, reference_code AS referenceCode, contact, referrer, recipient, requirement,
              connexion_type AS connexionType, details_json AS detailsJson
       FROM connexions
       WHERE (? = '' OR LOWER(reference_code || ' ' || contact || ' ' || referrer || ' ' ||
              recipient || ' ' || requirement) LIKE ?)
         AND (? = 'all' OR connexion_type = ?)
       ORDER BY contact COLLATE NOCASE, id`,
      [text, `%${text.toLowerCase()}%`, type, type],
    );
  }

  function saveConnexion(draft) {
    const now = new Date().toISOString();
    const values = [draft.contact.trim(), draft.referrer.trim(), draft.recipient.trim(),
      draft.requirement.trim(), draft.connexionType, JSON.stringify(draft), now];
    return runTransaction(() => {
      if (draft.id) {
        sql.run(
          `UPDATE connexions SET contact = ?, referrer = ?, recipient = ?, requirement = ?,
           connexion_type = ?, details_json = ?, updated_at = ? WHERE id = ?`,
          [...values, draft.id],
        );
        if (sql.getRowsModified() !== 1) throw new Error("The ConneXion no longer exists in the local database.");
        return draft.id;
      }
      const nextId = selectOne("SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM connexions").nextId;
      sql.run(
        `INSERT INTO connexions (reference_code, contact, referrer, recipient, requirement,
                                connexion_type, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-CX-${String(nextId).padStart(3, "0")}`, ...values.slice(0, 6), now, now],
      );
      return selectOne("SELECT last_insert_rowid() AS id").id;
    });
  }

  function pitchRows({ searchText = "", result = "all" } = {}) {
    const text = searchText.trim();
    return selectRows(
      `SELECT id, reference_code AS referenceCode, project_title AS projectTitle, company, service_line AS serviceLine,
              brief_date AS briefDate, deadline_date AS deadlineDate, result, overview, details_json AS detailsJson
       FROM pitches
       WHERE (? = '' OR LOWER(reference_code || ' ' || project_title || ' ' || company || ' ' ||
              service_line || ' ' || overview) LIKE ?)
         AND (? = 'all' OR result = ?)
       ORDER BY project_title COLLATE NOCASE, id`,
      [text, `%${text.toLowerCase()}%`, result, result],
    );
  }

  function savePitch(draft) {
    const now = new Date().toISOString();
    const values = [draft.projectTitle.trim(), draft.company.trim(), draft.serviceLine.trim(),
      draft.briefDate, draft.deadlineDate, draft.result, draft.overview.trim(), JSON.stringify(draft), now];
    return runTransaction(() => {
      if (draft.id) {
        sql.run(
          `UPDATE pitches SET project_title = ?, company = ?, service_line = ?, brief_date = ?, deadline_date = ?,
           result = ?, overview = ?, details_json = ?, updated_at = ? WHERE id = ?`,
          [...values, draft.id],
        );
        if (sql.getRowsModified() !== 1) throw new Error("The pitch no longer exists in the local database.");
        return draft.id;
      }
      const nextId = selectOne("SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM pitches").nextId;
      sql.run(
        `INSERT INTO pitches (reference_code, project_title, company, service_line, brief_date, deadline_date,
                              result, overview, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-P-${String(nextId).padStart(3, "0")}`, ...values.slice(0, 8), now, now],
      );
      return selectOne("SELECT last_insert_rowid() AS id").id;
    });
  }

  function instructionRows({ searchText = "", status = "all", type = "all" } = {}) {
    const text = searchText.trim();
    return selectRows(
      `SELECT id, reference_code AS referenceCode, title, client, billing_client AS billingClient,
              negotiator, service_line AS serviceLine, instruction_type AS instructionType, status,
              details_json AS detailsJson
       FROM instructions
       WHERE (? = '' OR LOWER(reference_code || ' ' || title || ' ' || client || ' ' ||
              billing_client || ' ' || negotiator || ' ' || service_line) LIKE ?)
         AND (? = 'all' OR status = ?)
         AND (? = 'all' OR instruction_type = ?)
       ORDER BY title COLLATE NOCASE, id`,
      [text, `%${text.toLowerCase()}%`, status, status, type, type],
    );
  }

  function saveInstruction(draft) {
    const now = new Date().toISOString();
    const values = [draft.title.trim(), draft.client.trim(), draft.billingClient.trim(), draft.negotiator.trim(),
      draft.serviceLine.trim(), draft.instructionType, draft.status, JSON.stringify(draft), now];
    return runTransaction(() => {
      if (draft.id) {
        sql.run(
          `UPDATE instructions SET title = ?, client = ?, billing_client = ?, negotiator = ?, service_line = ?,
           instruction_type = ?, status = ?, details_json = ?, updated_at = ? WHERE id = ?`,
          [...values, draft.id],
        );
        if (sql.getRowsModified() !== 1) throw new Error("The instruction no longer exists in the local database.");
        return draft.id;
      }
      const nextId = selectOne("SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM instructions").nextId;
      sql.run(
        `INSERT INTO instructions (reference_code, title, client, billing_client, negotiator, service_line,
                                   instruction_type, status, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-I-${String(nextId).padStart(3, "0")}`, ...values.slice(0, 8), now, now],
      );
      return selectOne("SELECT last_insert_rowid() AS id").id;
    });
  }

  function marketingListRows(searchText = "") {
    const text = searchText.trim();
    return selectRows(
      `SELECT m.id, m.name, m.owner, m.department, m.topic, m.created_at AS createdAt,
              (SELECT COUNT(*) FROM marketing_list_contacts c WHERE c.list_id = m.id) AS contactCount
       FROM marketing_lists m
       WHERE (? = '' OR LOWER(m.name || ' ' || m.owner || ' ' || m.department) LIKE ?)
       ORDER BY m.name COLLATE NOCASE, m.id`,
      [text, `%${text.toLowerCase()}%`],
    );
  }

  function saveMarketingList(draft, sourceIds = []) {
    const now = new Date().toISOString();
    return runTransaction(() => {
      if (draft.id) {
        if (sourceIds.length) throw new Error("Cannot merge into an existing local list.");
        sql.run("UPDATE marketing_lists SET name = ?, owner = ?, department = ?, topic = ?, updated_at = ? WHERE id = ?",
          [draft.name.trim(), draft.owner.trim(), draft.department.trim(), draft.topic.trim(), now, draft.id]);
        if (sql.getRowsModified() !== 1) throw new Error("The marketing list no longer exists in the local database.");
        return draft.id;
      }
      if (sourceIds.length && (sourceIds.length < 2 || new Set(sourceIds).size !== sourceIds.length)) {
        throw new Error("Select at least two distinct lists to merge.");
      }
      sourceIds.forEach(id => {
        if (!selectOne("SELECT id FROM marketing_lists WHERE id = ?", [id])) {
          throw new Error("A selected source list no longer exists.");
        }
      });
      sql.run("INSERT INTO marketing_lists (name, owner, department, topic, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
        [draft.name.trim(), draft.owner.trim(), draft.department.trim(), draft.topic.trim(), now, now]);
      const id = selectOne("SELECT last_insert_rowid() AS id").id;
      sourceIds.forEach(sourceId => {
        sql.run(`INSERT OR IGNORE INTO marketing_list_contacts (list_id, contact_id)
                 SELECT ?, contact_id FROM marketing_list_contacts WHERE list_id = ?`, [id, sourceId]);
      });
      return id;
    });
  }

  function marketingListContacts(id) {
    if (!selectOne("SELECT id FROM marketing_lists WHERE id = ?", [id])) {
      throw new Error("The marketing list no longer exists in the local database.");
    }
    return selectRows(
      `SELECT c.id, c.first_name || ' ' || c.last_name AS displayName, c.email
       FROM marketing_list_contacts m JOIN contacts c ON c.id = m.contact_id
       WHERE m.list_id = ? ORDER BY c.last_name COLLATE NOCASE, c.first_name COLLATE NOCASE, c.id`, [id],
    );
  }

  function addMarketingListContact(listId, contactId) {
    return runTransaction(() => {
      if (!selectOne("SELECT id FROM marketing_lists WHERE id = ?", [listId]) ||
          !selectOne("SELECT id FROM contacts WHERE id = ?", [contactId])) {
        throw new Error("The list or contact no longer exists in the local database.");
      }
      if (selectOne("SELECT list_id FROM marketing_list_contacts WHERE list_id = ? AND contact_id = ?", [listId, contactId])) {
        throw new Error("This contact is already on the local list.");
      }
      sql.run("INSERT INTO marketing_list_contacts (list_id, contact_id) VALUES (?, ?)", [listId, contactId]);
    });
  }

  function removeMarketingListContact(listId, contactId) {
    return runTransaction(() => {
      sql.run("DELETE FROM marketing_list_contacts WHERE list_id = ? AND contact_id = ?", [listId, contactId]);
      if (sql.getRowsModified() !== 1) throw new Error("The contact is no longer on the local list.");
    });
  }

  function localReport(group) {
    const statements = {
      overview: `SELECT 'Contacts' AS label, (SELECT COUNT(*) FROM contacts) AS count UNION ALL
                 SELECT 'Companies', (SELECT COUNT(*) FROM companies) UNION ALL
                 SELECT 'Properties', (SELECT COUNT(*) FROM properties) UNION ALL
                 SELECT 'Activities', (SELECT COUNT(*) FROM activities) UNION ALL
                 SELECT 'Requirements', (SELECT COUNT(*) FROM requirements) UNION ALL
                 SELECT 'Tenancies', (SELECT COUNT(*) FROM tenancies) UNION ALL
                 SELECT 'ConneXions', (SELECT COUNT(*) FROM connexions) UNION ALL
                 SELECT 'Pitches', (SELECT COUNT(*) FROM pitches) UNION ALL
                 SELECT 'Instructions', (SELECT COUNT(*) FROM instructions) UNION ALL
                 SELECT 'Marketing lists', (SELECT COUNT(*) FROM marketing_lists)`,
      requirements: "SELECT status AS label, COUNT(*) AS count FROM requirements GROUP BY status ORDER BY status",
      tenancies: "SELECT phase AS label, COUNT(*) AS count FROM tenancies GROUP BY phase ORDER BY phase",
      pitches: "SELECT result AS label, COUNT(*) AS count FROM pitches GROUP BY result ORDER BY result",
      instructions: "SELECT status AS label, COUNT(*) AS count FROM instructions GROUP BY status ORDER BY status",
    };
    if (!Object.prototype.hasOwnProperty.call(statements, group)) throw new Error("Unknown local report.");
    return selectRows(statements[group]);
  }

  function getDashboard() {
    const row = selectOne("SELECT settings_json AS settingsJson FROM dashboard_settings WHERE id = 1");
    if (!row) throw new Error("Dashboard settings are missing from the local database.");
    return JSON.parse(row.settingsJson);
  }

  function getDashboardTasks() {
    return selectRows(
      `SELECT id, summary, category, due_date AS dueDate, status
       FROM dashboard_tasks
       ORDER BY due_date, id`,
    );
  }

  function getWidgetData() {
    return selectRows(
      `SELECT widget_name AS widgetName, item_count AS itemCount, status, summary
       FROM dashboard_widget_data
       ORDER BY widget_name COLLATE NOCASE`,
    );
  }

  function saveDashboard(settings) {
    return runTransaction(() => {
      sql.run(
        "UPDATE dashboard_settings SET settings_json = ?, updated_at = ? WHERE id = 1",
        [JSON.stringify(settings), new Date().toISOString()],
      );
      if (sql.getRowsModified() !== 1) throw new Error("Dashboard settings are missing from the local database.");
    });
  }

  function getCounts() {
    return selectOne(
      `SELECT (SELECT COUNT(*) FROM contacts) AS contacts,
              (SELECT COUNT(*) FROM companies) AS companies,
              (SELECT COUNT(*) FROM properties) AS properties,
              (SELECT COUNT(*) FROM activities) AS activities,
              (SELECT COUNT(*) FROM requirements) AS requirements,
              (SELECT COUNT(*) FROM tenancies) AS tenancies,
              (SELECT COUNT(*) FROM connexions) AS connexions,
              (SELECT COUNT(*) FROM pitches) AS pitches,
              (SELECT COUNT(*) FROM instructions) AS instructions,
              (SELECT COUNT(*) FROM marketing_lists) AS marketingLists`,
    );
  }

  function seedMarketingLists() {
    const now = "2026-01-15T12:00:00.000Z";
    [
      { name: "Sampletown updates", owner: "Avery Demo", department: "Residential", topic: "Local updates" },
      { name: "Example City briefing", owner: "Morgan Demo", department: "Commercial", topic: "Market briefing" },
    ].forEach((item, index) => {
      sql.run("INSERT INTO marketing_lists (name, owner, department, topic, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
        [item.name, item.owner, item.department, item.topic, now, now]);
      const listId = selectOne("SELECT last_insert_rowid() AS id").id;
      const contacts = selectRows("SELECT id FROM contacts ORDER BY id LIMIT 2 OFFSET ?", [index]);
      contacts.forEach(contact => sql.run("INSERT INTO marketing_list_contacts (list_id, contact_id) VALUES (?, ?)", [listId, contact.id]));
    });
  }

  function seedInstructions() {
    const timestamp = "2026-01-15T12:00:00.000Z";
    [
      { title: "Sampletown development advice", client: "Example Developments Ltd", billingClient: "Example Developments Ltd", negotiator: "Avery Demo", serviceLine: "Residential", instructionType: "Property", status: "Potential" },
      { title: "Example City office strategy", client: "Northwind Demo Ltd", billingClient: "Northwind Demo Ltd", negotiator: "Morgan Demo", serviceLine: "Commercial", instructionType: "Property", status: "Instructed" },
      { title: "Demo portfolio appraisal", client: "Sample Holdings Ltd", billingClient: "Sample Holdings Ltd", negotiator: "Jordan Example", serviceLine: "Valuation", instructionType: "Other", status: "Finished" },
    ].forEach((item, index) => {
      sql.run(
        `INSERT INTO instructions (reference_code, title, client, billing_client, negotiator, service_line,
                                   instruction_type, status, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-I-${String(index + 1).padStart(3, "0")}`, item.title, item.client, item.billingClient,
          item.negotiator, item.serviceLine, item.instructionType, item.status, JSON.stringify(item), timestamp, timestamp],
      );
    });
  }

  function seedPitches() {
    const timestamp = "2026-01-15T12:00:00.000Z";
    [
      { projectTitle: "Sampletown development advice", company: "Example Developments Ltd", serviceLine: "Residential", briefDate: "2026-01-05", deadlineDate: "2026-02-01", result: "NotYetKnown", overview: "Synthetic development advice pitch" },
      { projectTitle: "Example City office strategy", company: "Northwind Demo Ltd", serviceLine: "Commercial", briefDate: "2026-02-01", deadlineDate: "2026-03-01", result: "Pending", overview: "Synthetic office strategy pitch" },
      { projectTitle: "Demo portfolio appraisal", company: "Sample Holdings Ltd", serviceLine: "Valuation", briefDate: "2025-10-01", deadlineDate: "2025-11-01", result: "Successful", overview: "Synthetic portfolio appraisal pitch" },
    ].forEach((item, index) => {
      sql.run(
        `INSERT INTO pitches (reference_code, project_title, company, service_line, brief_date, deadline_date,
                              result, overview, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-P-${String(index + 1).padStart(3, "0")}`, item.projectTitle, item.company, item.serviceLine,
          item.briefDate, item.deadlineDate, item.result, item.overview, JSON.stringify(item), timestamp, timestamp],
      );
    });
  }

  function seedConnexions() {
    const timestamp = "2026-01-15T12:00:00.000Z";
    [
      { contact: "Alex Example", referrer: "Avery Demo", recipient: "Morgan Demo", requirement: "Sampletown property search", connexionType: "connexion" },
      { contact: "Jamie Sample", referrer: "Client Services Demo", recipient: "Jordan Example", requirement: "Example City office space", connexionType: "cs-connexion" },
      { contact: "Taylor Demo", referrer: "Morgan Demo", recipient: "Avery Demo", requirement: "Sample lettings enquiry", connexionType: "connexion" },
    ].forEach((item, index) => {
      sql.run(
        `INSERT INTO connexions (reference_code, contact, referrer, recipient, requirement,
                                connexion_type, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-CX-${String(index + 1).padStart(3, "0")}`, item.contact, item.referrer, item.recipient,
          item.requirement, item.connexionType, JSON.stringify(item), timestamp, timestamp],
      );
    });
  }

  function seedTenancies() {
    const timestamp = "2026-01-15T12:00:00.000Z";
    [
      { property: "1 Example Street", tenant: "Alex Example", landlord: "Sample Homes Ltd", startDate: "2026-01-01", endDate: "2026-12-31", rent: "1800", phase: "current" },
      { property: "2 Sample Road", tenant: "Jamie Sample", landlord: "Demo Estates Ltd", startDate: "2027-01-01", endDate: "2027-12-31", rent: "2200", phase: "preparation" },
      { property: "3 Demo Lane", tenant: "Morgan Demo", landlord: "Example Owner", startDate: "2024-01-01", endDate: "2024-12-31", rent: "1500", phase: "ended" },
    ].forEach((item, index) => {
      sql.run(
        `INSERT INTO tenancies (reference_code, property, tenant, landlord, start_date, end_date, rent,
                                phase, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-T-${String(index + 1).padStart(3, "0")}`, item.property, item.tenant, item.landlord,
          item.startDate, item.endDate, item.rent, item.phase, JSON.stringify(item), timestamp, timestamp],
      );
    });
  }

  function seedRequirements() {
    const timestamp = "2026-01-15T12:00:00.000Z";
    [
      { description: "Sampletown family home", requirementType: "ResidentialPurchase", status: "Active", applicant: "Alex Example", location: "Sampletown", budget: "500000" },
      { description: "Example Road rental", requirementType: "ResidentialLettings", status: "UnderOffer", applicant: "Jamie Sample", location: "Sampletown", budget: "2000" },
      { description: "Demo office space", requirementType: "CommercialOccupancyLetting", status: "Potential", applicant: "Northwind Demo Ltd", location: "Example City", budget: "75000" },
    ].forEach((item, index) => {
      sql.run(
        `INSERT INTO requirements (reference_code, description, requirement_type, status, applicant,
                                   location, budget, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`SYN-R-${String(index + 1).padStart(3, "0")}`, item.description, item.requirementType,
          item.status, item.applicant, item.location, item.budget, JSON.stringify(item), timestamp, timestamp],
      );
    });
  }

  function seedActivities() {
    const createdAt = "2026-01-15T12:00:00.000Z";
    const activities = [
      { reference: "SYN-A-001", name: "Example House sale", type: "FreeholdSale", serviceLine: "ResidentialSales", status: "ForSaleOnMarket", propertyId: 1, negotiator: "Avery Demo", price: "425000" },
      { reference: "SYN-A-002", name: "Example House Building letting", type: "OpenMarketLetting", serviceLine: "ResidentialLettings", status: "ToLetOnMarket", propertyId: 2, negotiator: "Morgan Demo", price: "1800" },
      { reference: "SYN-A-003", name: "Example Development appraisal", type: "Assignment", serviceLine: "CommercialAgency", status: "UnderOfferOnMarket", propertyId: 3, negotiator: "Jordan Example", price: "1250000" },
      { reference: "SYN-A-004", name: "Example Estate rent review", type: "RentReview", serviceLine: "ResidentialLettings", status: "Reserved", propertyId: 4, negotiator: "Avery Demo", price: "" },
    ];
    activities.forEach(activity => {
      const details = {
        activityName: activity.name,
        activityType: activity.type,
        serviceLine: activity.serviceLine,
        status: activity.status,
        propertyId: String(activity.propertyId),
        negotiator: activity.negotiator,
        price: activity.price,
      };
      sql.run(
        `INSERT INTO activities (reference_code, activity_name, activity_type, service_line, status,
                                 property_id, negotiator, price, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [activity.reference, activity.name, activity.type, activity.serviceLine, activity.status,
          activity.propertyId, activity.negotiator, activity.price, JSON.stringify(details), createdAt, createdAt],
      );
    });
  }

  function seedRows() {
    const createdAt = "2026-01-15T12:00:00.000Z";
    const contacts = [
      {
        title: "Mr", firstName: "Alex", lastName: "Example", email: "alex@example.test", phone: "07700 900000",
        company: "Example Holdings Ltd", negotiator: "Avery Demo",
      },
      {
        title: "Ms", firstName: "Jamie", lastName: "Sample", email: "jamie@sample.test", phone: "07700 900001",
        company: "Northwind Demo Ltd", negotiator: "Morgan Demo",
      },
      {
        title: "Dr", firstName: "Priya", lastName: "Test", email: "priya@test.test", phone: "07700 900002",
        company: "Contoso Example Ltd", negotiator: "Avery Demo",
      },
      {
        title: "Mr", firstName: "Morgan", lastName: "Demo", email: "morgan@demo.test", phone: "07700 900003",
        company: "Example Holdings Ltd", negotiator: "Morgan Demo",
      },
      {
        title: "Mx", firstName: "Taylor", lastName: "Mock", email: "taylor@mock.test", phone: "07700 900004",
        company: "Fabrikam Sample Ltd", negotiator: "Avery Demo",
      },
    ];
    contacts.forEach((contact, index) => {
      const details = {
        title: contact.title,
        firstName: contact.firstName,
        lastName: contact.lastName,
        fairProcessingNotice: "",
        directMarketingConsent: "",
        sensitive: false,
        lockToNegotiators: false,
        addresses: { Residential: [], Business: [] },
        businessHistory: [],
        relationship: "",
        negotiators: [],
        phones: {
          Home: [{ number: "", description: "", primary: false }],
          Business: [{ number: "", description: "", primary: false }],
          Mobile: [{ number: contact.phone, description: "Synthetic mobile", primary: true }],
        },
        emails: [{ email: contact.email, description: "Synthetic email", primary: true }],
        importantInformation: "",
        profile: {},
        salutations: {
          "formal-salutation": `${contact.title} ${contact.firstName} ${contact.lastName}`,
          "semiformal-salutation": `${contact.title} ${contact.lastName}`,
          "envelope-salutation": `${contact.title} ${contact.firstName} ${contact.lastName}`,
        },
        social: {},
      };
      sql.run(
        `INSERT INTO contacts (id, title, first_name, last_name, email, phone, company, negotiator, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [index + 1, contact.title, contact.firstName, contact.lastName, contact.email, contact.phone, contact.company, contact.negotiator, JSON.stringify(details), createdAt, createdAt],
      );
    });

    const companies = [
      { name: "Example Holdings Ltd", registration: "SYNTHETIC-001", address: "1 Example Street, Sampletown", manager: "Jordan Example", fund: 0 },
      { name: "Northwind Demo Ltd", registration: "SYNTHETIC-002", address: "2 Sample Road, Sampletown", manager: "Avery Demo", fund: 0 },
      { name: "Contoso Example Ltd", registration: "SYNTHETIC-003", address: "3 Demo Avenue, Sampletown", manager: "Morgan Demo", fund: 0 },
      { name: "Fabrikam Sample Ltd", registration: "SYNTHETIC-004", address: "4 Mock Lane, Sampletown", manager: "Jordan Example", fund: 0 },
      { name: "Example Opportunity Fund", registration: "SYNTHETIC-FUND-001", address: "5 Test Square, Sampletown", manager: "Avery Demo", fund: 1 },
    ];
    companies.forEach((company, index) => {
      const details = {
        name: company.name,
        companyCategoryId: "synthetic-category",
        registrationNumber: company.registration,
        holdingCompany: "",
        companyTypeId: "synthetic-type",
        description: "Synthetic demo company record.",
        websiteUrl: `https://${company.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.example.test`,
        email: `info${index + 1}@example.test`,
        clientCarePageUrl: "",
        clientCareStatusId: "synthetic-status",
        relationshipManager: company.manager,
        agreementName: company.name,
        headOfficeLocationId: "synthetic-country",
        tenantTypeId: "synthetic-tenant-type",
        tenantSubTypeId: "synthetic-tenant-subtype",
        investorTypeId: "synthetic-investor-type",
        isFund: Boolean(company.fund),
      };
      sql.run(
        `INSERT INTO companies (id, name, category_id, registration_number, website, email,
                                client_care_status, relationship_manager, primary_address,
                                is_fund, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [index + 1, company.name, "synthetic-category", company.registration, details.websiteUrl, details.email, "synthetic-status", company.manager, company.address, company.fund, JSON.stringify(details), createdAt, createdAt],
      );
    });

    const properties = [
      { type: "Property", name: "Example House", reference: "SYN-P-001", address: "1 Example Street", city: "Sampletown", propertyTypeId: "residential-property", propertyType: "Residential property", division: "residential", area: "department" },
      { type: "Building", name: "Example House Building", reference: "SYN-B-002", address: "2 Example Street", city: "Sampletown", propertyTypeId: "residential-building", propertyType: "Residential building", division: "residential", area: "department" },
      { type: "Development", name: "Example Development", reference: "SYN-D-003", address: "3 Example Road", city: "Sampletown", propertyTypeId: "development", propertyType: "Development", division: "residential", area: "region" },
      { type: "Estate", name: "Example Estate", reference: "SYN-E-004", address: "4 Example Lane", city: "Sampletown", propertyTypeId: "residential-estate", propertyType: "Residential estate", division: "residential", area: "region" },
      { type: "Portfolio", name: "Example Portfolio", reference: "SYN-PORT-005", address: "Multiple locations", city: "Sampletown", propertyTypeId: "unknown", propertyType: "Portfolio", division: "residential", area: "region" },
    ];
    properties.forEach((property, index) => {
      const details = {
        id: index + 1,
        assetType: property.type,
        propertyName: property.name,
        uniqueReferenceCode: property.reference,
        addressLine1: property.address,
        city: property.city,
        country: "synthetic-uk",
        propertyTypeId: property.propertyTypeId,
        propertyTypeLabel: property.propertyType,
        divisionId: property.division,
        agencyTypeId: "",
        manager: "",
        offices: "",
        agents: "",
        bedrooms: index === 0 ? "3" : "",
        commercialArea: "",
        importantInformation: "Synthetic demo property record.",
        ownership: "Example Owner Ltd",
        area: property.area,
      };
      sql.run(
        `INSERT INTO properties (id, asset_type, asset_name, reference_code, address, city, country,
                                 property_type, ownership, area, details_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [index + 1, property.type, property.name, property.reference, property.address, property.city, "synthetic-uk", property.propertyType, "Example Owner Ltd", property.area, JSON.stringify(details), createdAt, createdAt],
      );
    });

    sql.run(
      "INSERT INTO dashboard_settings (id, settings_json, updated_at) VALUES (1, ?, ?)",
      [JSON.stringify({
        widgets: ["Activities", "Callbacks", "Calendar"],
        selectedScenario: "residential",
        showKpis: true,
        taskListMode: false,
        currency: "GBP",
      }), createdAt],
    );

    [
      { summary: "Review Example House instruction", category: "Property", dueDate: "2026-01-20", status: "Open" },
      { summary: "Call Jamie Sample", category: "Contact", dueDate: "2026-01-21", status: "In progress" },
      { summary: "Prepare Northwind Demo Ltd brief", category: "Company", dueDate: "2026-01-22", status: "Open" },
    ].forEach((task, index) => {
      sql.run(
        `INSERT INTO dashboard_tasks (id, summary, category, due_date, status)
         VALUES (?, ?, ?, ?, ?)`,
        [index + 1, task.summary, task.category, task.dueDate, task.status],
      );
    });

    [
      { widget: "Activities", count: 8, status: "3 open", summary: "Synthetic activity items" },
      { widget: "Callbacks", count: 3, status: "1 due today", summary: "Synthetic callback reminders" },
      { widget: "Calendar", count: 2, status: "Next 7 days", summary: "Synthetic calendar entries" },
      { widget: "Notifications", count: 2, status: "Unread", summary: "Synthetic notifications" },
    ].forEach(widget => {
      sql.run(
        `INSERT INTO dashboard_widget_data (widget_name, item_count, status, summary)
         VALUES (?, ?, ?, ?)`,
        [widget.widget, widget.count, widget.status, widget.summary],
      );
    });
  }

  async function initialize() {
    if (typeof window.initSqlJs !== "function") {
      throw new Error("The local SQLite WebAssembly runtime did not load. Reload the page and check that the prototype's vendor files are published.");
    }
    const sqlModule = await window.initSqlJs({
      locateFile: filename => new URL(`vendor/sql.js/${filename}`, window.location.href).href,
    });
    SqlDatabase = sqlModule.Database;
    storage = await openStorage();
    const snapshot = await readSnapshot();
    sql = snapshot ? new SqlDatabase(new Uint8Array(snapshot)) : new SqlDatabase();

    const version = selectOne("PRAGMA user_version").user_version;
    if (version < 1) {
      sql.run("BEGIN IMMEDIATE");
      try {
        sql.run(`
          CREATE TABLE contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL DEFAULT '',
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT NOT NULL DEFAULT '',
            phone TEXT NOT NULL DEFAULT '',
            company TEXT NOT NULL DEFAULT '',
            negotiator TEXT NOT NULL DEFAULT '',
            details_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE INDEX contacts_name_idx ON contacts(last_name, first_name);
          CREATE INDEX contacts_email_idx ON contacts(email);
          CREATE TABLE companies (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category_id TEXT NOT NULL DEFAULT '',
            registration_number TEXT NOT NULL DEFAULT '',
            website TEXT NOT NULL DEFAULT '',
            email TEXT NOT NULL DEFAULT '',
            client_care_status TEXT NOT NULL DEFAULT '',
            relationship_manager TEXT NOT NULL DEFAULT '',
            primary_address TEXT NOT NULL DEFAULT '',
            is_fund INTEGER NOT NULL DEFAULT 0,
            details_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE INDEX companies_name_idx ON companies(name);
          CREATE INDEX companies_registration_idx ON companies(registration_number);
          CREATE TABLE properties (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            asset_type TEXT NOT NULL,
            asset_name TEXT NOT NULL,
            reference_code TEXT NOT NULL UNIQUE,
            address TEXT NOT NULL DEFAULT '',
            city TEXT NOT NULL DEFAULT '',
            country TEXT NOT NULL DEFAULT '',
            property_type TEXT NOT NULL DEFAULT '',
            ownership TEXT NOT NULL DEFAULT '',
            area TEXT NOT NULL DEFAULT 'department',
            details_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE INDEX properties_address_idx ON properties(address, city);
          CREATE TABLE dashboard_settings (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            settings_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE TABLE dashboard_tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            summary TEXT NOT NULL,
            category TEXT NOT NULL,
            due_date TEXT NOT NULL,
            status TEXT NOT NULL
          );
          CREATE TABLE dashboard_widget_data (
            widget_name TEXT PRIMARY KEY,
            item_count INTEGER NOT NULL,
            status TEXT NOT NULL,
            summary TEXT NOT NULL
          );
        `);
        seedRows();
        sql.run("PRAGMA user_version = 1");
        sql.run("COMMIT");
        await persistSnapshot();
      } catch (error) {
        try {
          sql.run("ROLLBACK");
        } catch {
          sql.close();
          sql = new SqlDatabase();
        }
        throw error;
      }
    }

    if (version < 2) {
      sql.run("BEGIN IMMEDIATE");
      try {
        sql.run(`
          CREATE TABLE activities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference_code TEXT NOT NULL UNIQUE,
            activity_name TEXT NOT NULL,
            activity_type TEXT NOT NULL,
            service_line TEXT NOT NULL,
            status TEXT NOT NULL,
            property_id INTEGER NOT NULL,
            negotiator TEXT NOT NULL DEFAULT '',
            price TEXT NOT NULL DEFAULT '',
            details_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE INDEX activities_name_idx ON activities(activity_name);
          CREATE INDEX activities_status_idx ON activities(status);
        `);
        seedActivities();
        sql.run("PRAGMA user_version = 2");
        sql.run("COMMIT");
        await persistSnapshot();
      } catch (error) {
        try {
          sql.run("ROLLBACK");
        } catch {
          sql.close();
          sql = new SqlDatabase();
        }
        throw error;
      }
    }

    if (version < 3) {
      sql.run("BEGIN IMMEDIATE");
      try {
        sql.run(`
          CREATE TABLE requirements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference_code TEXT NOT NULL UNIQUE,
            description TEXT NOT NULL,
            requirement_type TEXT NOT NULL,
            status TEXT NOT NULL,
            applicant TEXT NOT NULL DEFAULT '',
            location TEXT NOT NULL DEFAULT '',
            budget TEXT NOT NULL DEFAULT '',
            details_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE INDEX requirements_status_idx ON requirements(status);
          CREATE TABLE requirement_saved_searches (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            search_text TEXT NOT NULL,
            requirement_type TEXT NOT NULL,
            status TEXT NOT NULL
          );
        `);
        seedRequirements();
        sql.run("PRAGMA user_version = 3");
        sql.run("COMMIT");
        await persistSnapshot();
      } catch (error) {
        try {
          sql.run("ROLLBACK");
        } catch {
          sql.close();
          sql = new SqlDatabase();
        }
        throw error;
      }
    }

    if (version < 4) {
      sql.run("BEGIN IMMEDIATE");
      try {
        sql.run(`
          CREATE TABLE tenancies (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference_code TEXT NOT NULL UNIQUE,
            property TEXT NOT NULL,
            tenant TEXT NOT NULL,
            landlord TEXT NOT NULL DEFAULT '',
            start_date TEXT NOT NULL DEFAULT '',
            end_date TEXT NOT NULL DEFAULT '',
            rent TEXT NOT NULL DEFAULT '',
            phase TEXT NOT NULL,
            details_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE INDEX tenancies_phase_idx ON tenancies(phase);
          CREATE TABLE tenancy_saved_searches (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            search_text TEXT NOT NULL,
            phase TEXT NOT NULL
          );
        `);
        seedTenancies();
        sql.run("PRAGMA user_version = 4");
        sql.run("COMMIT");
        await persistSnapshot();
      } catch (error) {
        try {
          sql.run("ROLLBACK");
        } catch {
          sql.close();
          sql = new SqlDatabase();
        }
        throw error;
      }
    }

    if (version < 5) {
      sql.run("BEGIN IMMEDIATE");
      try {
        sql.run(`
          CREATE TABLE connexions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference_code TEXT NOT NULL UNIQUE,
            contact TEXT NOT NULL,
            referrer TEXT NOT NULL,
            recipient TEXT NOT NULL DEFAULT '',
            requirement TEXT NOT NULL DEFAULT '',
            connexion_type TEXT NOT NULL,
            details_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE INDEX connexions_type_idx ON connexions(connexion_type);
        `);
        seedConnexions();
        sql.run("PRAGMA user_version = 5");
        sql.run("COMMIT");
        await persistSnapshot();
      } catch (error) {
        try {
          sql.run("ROLLBACK");
        } catch {
          sql.close();
          sql = new SqlDatabase();
        }
        throw error;
      }
    }

    if (version < 6) {
      sql.run("BEGIN IMMEDIATE");
      try {
        sql.run(`
          CREATE TABLE pitches (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference_code TEXT NOT NULL UNIQUE,
            project_title TEXT NOT NULL,
            company TEXT NOT NULL,
            service_line TEXT NOT NULL,
            brief_date TEXT NOT NULL,
            deadline_date TEXT NOT NULL,
            result TEXT NOT NULL,
            overview TEXT NOT NULL DEFAULT '',
            details_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE INDEX pitches_result_idx ON pitches(result);
        `);
        seedPitches();
        sql.run("PRAGMA user_version = 6");
        sql.run("COMMIT");
        await persistSnapshot();
      } catch (error) {
        try {
          sql.run("ROLLBACK");
        } catch {
          sql.close();
          sql = new SqlDatabase();
        }
        throw error;
      }
    }

    if (version < 7) {
      sql.run("BEGIN IMMEDIATE");
      try {
        sql.run(`
          CREATE TABLE instructions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference_code TEXT NOT NULL UNIQUE,
            title TEXT NOT NULL,
            client TEXT NOT NULL,
            billing_client TEXT NOT NULL DEFAULT '',
            negotiator TEXT NOT NULL DEFAULT '',
            service_line TEXT NOT NULL DEFAULT '',
            instruction_type TEXT NOT NULL,
            status TEXT NOT NULL,
            details_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE INDEX instructions_status_type_idx ON instructions(status, instruction_type);
        `);
        seedInstructions();
        sql.run("PRAGMA user_version = 7");
        sql.run("COMMIT");
        await persistSnapshot();
      } catch (error) {
        try {
          sql.run("ROLLBACK");
        } catch {
          sql.close();
          sql = new SqlDatabase();
        }
        throw error;
      }
    }

    if (version < 8) {
      const backup = sql.export();
      sql.run("BEGIN IMMEDIATE");
      try {
        sql.run(`
          CREATE TABLE marketing_lists (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            owner TEXT NOT NULL,
            department TEXT NOT NULL,
            topic TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE TABLE marketing_list_contacts (
            list_id INTEGER NOT NULL,
            contact_id INTEGER NOT NULL,
            PRIMARY KEY (list_id, contact_id)
          );
        `);
        seedMarketingLists();
        sql.run("PRAGMA user_version = 8");
        sql.run("COMMIT");
        await persistSnapshot();
      } catch (error) {
        try {
          sql.run("ROLLBACK");
        } catch {
          sql.close();
          sql = new SqlDatabase(backup);
        }
        throw error;
      }
    }

    return Object.freeze({
      contactRows,
      contactDuplicates,
      saveContact,
      companyRows,
      companyDuplicates,
      saveCompany,
      propertyRows,
      propertyDuplicates,
      saveProperty,
      activityRows,
      saveActivity,
      requirementRows,
      saveRequirement,
      requirementSavedSearches,
      saveRequirementSearch,
      deleteRequirementSearch,
      requirementReport,
      tenancyRows,
      saveTenancy,
      tenancySavedSearches,
      saveTenancySearch,
      deleteTenancySearch,
      tenancyReport,
      connexionRows,
      saveConnexion,
      pitchRows,
      savePitch,
      instructionRows,
      saveInstruction,
      marketingListRows,
      saveMarketingList,
      marketingListContacts,
      addMarketingListContact,
      removeMarketingListContact,
      localReport,
      getDashboard,
      getDashboardTasks,
      getWidgetData,
      saveDashboard,
      getCounts,
      reset: async () => runTransaction(() => {
        sql.run("DELETE FROM marketing_list_contacts");
        sql.run("DELETE FROM marketing_lists");
        sql.run("DELETE FROM contacts");
        sql.run("DELETE FROM companies");
        sql.run("DELETE FROM properties");
        sql.run("DELETE FROM activities");
        sql.run("DELETE FROM requirements");
        sql.run("DELETE FROM requirement_saved_searches");
        sql.run("DELETE FROM tenancies");
        sql.run("DELETE FROM tenancy_saved_searches");
        sql.run("DELETE FROM connexions");
        sql.run("DELETE FROM pitches");
        sql.run("DELETE FROM instructions");
        sql.run("DELETE FROM dashboard_settings");
        sql.run("DELETE FROM dashboard_tasks");
        sql.run("DELETE FROM dashboard_widget_data");
        seedRows();
        seedActivities();
        seedRequirements();
        seedTenancies();
        seedConnexions();
        seedPitches();
        seedInstructions();
        seedMarketingLists();
      }),
    });
  }

  window.HubPrototypeDatabase = Object.freeze({ initialize });
})();
