const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const prototype = path.join(__dirname, "..", "prototype");
const vendor = path.join(prototype, "vendor", "sql.js");
const initSqlJs = require(path.join(vendor, "sql-wasm.js"));

function createHarness() {
  let snapshot;
  const storage = {
    createObjectStore() {},
    transaction() {
      const transaction = {
        objectStore() {
          return {
            get() {
              const request = {};
              queueMicrotask(() => { request.result = snapshot; request.onsuccess(); });
              return request;
            },
            put(value) {
              snapshot = value;
              queueMicrotask(() => transaction.oncomplete());
            },
          };
        },
      };
      return transaction;
    },
  };
  const window = {
    indexedDB: {
      open() {
        const request = {};
        queueMicrotask(() => {
          request.result = storage;
          request.onupgradeneeded();
          request.onsuccess();
        });
        return request;
      },
    },
    location: { href: "http://localhost/prototype/index.html" },
    initSqlJs: () => initSqlJs({ locateFile: filename => path.join(vendor, filename) }),
  };
  vm.runInNewContext(fs.readFileSync(path.join(prototype, "database.js"), "utf8"), {
    window, URL, Uint8Array, Date, Promise, console,
  });
  return {
    initialize: () => window.HubPrototypeDatabase.initialize(),
    sql: () => window.initSqlJs(),
    snapshot: () => snapshot,
    setSnapshot: value => { snapshot = value; },
  };
}

test("v3 migration preserves existing records and saved searches", async () => {
  const harness = createHarness();
  let db = await harness.initialize();
  await db.saveRequirementSearch("Existing", { searchText: "sample", type: "all", status: "all" });
  const SQL = await harness.sql();
  const previous = new SQL.Database(new Uint8Array(harness.snapshot()));
  previous.run(`
    UPDATE contacts SET first_name = 'MigrationSentinel' WHERE id = 1;
    UPDATE requirements SET description = 'RequirementSentinel' WHERE id = 1;
    DROP TABLE marketing_list_contacts;
    DROP TABLE marketing_lists;
    DROP TABLE instructions;
    DROP TABLE pitches;
    DROP TABLE connexions;
    DROP TABLE tenancy_saved_searches;
    DROP TABLE tenancies;
    PRAGMA user_version = 3;
  `);
  harness.setSnapshot(previous.export().buffer);
  previous.close();

  db = await harness.initialize();
  assert.equal(db.getCounts().tenancies, 3);
  assert.equal(db.contactRows("MigrationSentinel").length, 1);
  assert.equal(db.requirementRows({ searchText: "RequirementSentinel" }).length, 1);
  assert.equal(db.requirementSavedSearches().length, 1);
});

test("v4 migration preserves tenancy edits and saved searches", async () => {
  const harness = createHarness();
  let db = await harness.initialize();
  await db.saveTenancySearch("Existing", { searchText: "Sample", phase: "current" });
  const SQL = await harness.sql();
  const previous = new SQL.Database(new Uint8Array(harness.snapshot()));
  previous.run(`
    UPDATE tenancies SET property = 'TenancySentinel' WHERE id = 1;
    UPDATE requirements SET description = 'RequirementSentinel' WHERE id = 1;
    DROP TABLE marketing_list_contacts;
    DROP TABLE marketing_lists;
    DROP TABLE instructions;
    DROP TABLE pitches;
    DROP TABLE connexions;
    PRAGMA user_version = 4;
  `);
  harness.setSnapshot(previous.export().buffer);
  previous.close();
  db = await harness.initialize();
  assert.equal(db.getCounts().connexions, 3);
  assert.equal(db.tenancyRows({ searchText: "TenancySentinel" }).length, 1);
  assert.equal(db.requirementRows({ searchText: "RequirementSentinel" }).length, 1);
  assert.equal(db.tenancySavedSearches().length, 1);
});

test("v5 migration preserves ConneXion edits and other data", async () => {
  const harness = createHarness();
  let db = await harness.initialize();
  await db.saveTenancySearch("Existing", { searchText: "Sample", phase: "current" });
  const SQL = await harness.sql();
  const previous = new SQL.Database(new Uint8Array(harness.snapshot()));
  previous.run(`
    UPDATE connexions SET contact = 'ConnexionSentinel' WHERE id = 1;
    UPDATE tenancies SET property = 'TenancySentinel' WHERE id = 1;
    DROP TABLE marketing_list_contacts;
    DROP TABLE marketing_lists;
    DROP TABLE instructions;
    DROP TABLE pitches;
    PRAGMA user_version = 5;
  `);
  harness.setSnapshot(previous.export().buffer);
  previous.close();
  db = await harness.initialize();
  assert.equal(db.getCounts().pitches, 3);
  assert.equal(db.connexionRows({ searchText: "ConnexionSentinel" }).length, 1);
  assert.equal(db.tenancyRows({ searchText: "TenancySentinel" }).length, 1);
  assert.equal(db.tenancySavedSearches().length, 1);
});

test("v6 migration preserves pitch and other existing data", async () => {
  const harness = createHarness();
  let db = await harness.initialize();
  await db.saveTenancySearch("Existing", { searchText: "Sample", phase: "current" });
  const SQL = await harness.sql();
  const previous = new SQL.Database(new Uint8Array(harness.snapshot()));
  previous.run(`
    UPDATE pitches SET project_title = 'PitchSentinel' WHERE id = 1;
    UPDATE connexions SET contact = 'ConnexionSentinel' WHERE id = 1;
    DROP TABLE marketing_list_contacts;
    DROP TABLE marketing_lists;
    DROP TABLE instructions;
    PRAGMA user_version = 6;
  `);
  harness.setSnapshot(previous.export().buffer);
  previous.close();
  db = await harness.initialize();
  assert.equal(db.getCounts().instructions, 3);
  assert.equal(db.pitchRows({ searchText: "PitchSentinel" }).length, 1);
  assert.equal(db.connexionRows({ searchText: "ConnexionSentinel" }).length, 1);
  assert.equal(db.tenancySavedSearches().length, 1);
});

test("v7 migration preserves records and saved searches", async () => {
  const harness = createHarness();
  let db = await harness.initialize();
  await db.saveRequirementSearch("Existing", { searchText: "sample", type: "all", status: "all" });
  const SQL = await harness.sql();
  const previous = new SQL.Database(new Uint8Array(harness.snapshot()));
  previous.run(`
    UPDATE instructions SET title = 'InstructionSentinel' WHERE id = 1;
    DROP TABLE marketing_list_contacts;
    DROP TABLE marketing_lists;
    PRAGMA user_version = 7;
  `);
  harness.setSnapshot(previous.export().buffer);
  previous.close();
  db = await harness.initialize();
  assert.equal(db.instructionRows({ searchText: "InstructionSentinel" }).length, 1);
  assert.equal(db.requirementSavedSearches().length, 1);
  assert.equal(db.marketingListRows().length, 2);
  assert.equal(db.marketingListContacts(db.marketingListRows()[0].id).length, 2);
});

test("marketing lists persist, merge distinct contacts without changing sources, and reset", async () => {
  const harness = createHarness();
  let db = await harness.initialize();
  const sources = db.marketingListRows();
  const originals = sources.map(list => db.marketingListContacts(list.id).map(contact => contact.id));
  const draft = { name: "Synthetic merge", owner: "Demo", department: "Test", topic: "" };
  await assert.rejects(db.saveMarketingList(draft, [sources[0].id]), /at least two/);
  await assert.rejects(db.saveMarketingList(draft, [sources[0].id, 999999]), /no longer exists/);
  draft.id = await db.saveMarketingList(draft, sources.map(list => list.id));
  assert.equal(db.marketingListContacts(draft.id).length, new Set(originals.flat()).size);
  assert.deepEqual(sources.map(list => db.marketingListContacts(list.id).map(contact => contact.id)), originals);
  draft.name = "Updated merge";
  await db.saveMarketingList(draft);
  const member = db.marketingListContacts(draft.id)[0];
  await assert.rejects(db.addMarketingListContact(draft.id, member.id), /already/);
  await db.removeMarketingListContact(draft.id, member.id);
  await db.addMarketingListContact(draft.id, member.id);
  db = await harness.initialize();
  assert.equal(db.marketingListRows("updated merge")[0].id, draft.id);
  assert.equal(db.marketingListRows("demo").length, 3);
  assert.equal(db.marketingListContacts(draft.id).length, new Set(originals.flat()).size);
  assert.equal(db.localReport("overview").find(row => row.label === "Marketing lists").count, 3);
  for (const group of ["requirements", "tenancies", "pitches", "instructions"]) {
    assert.ok(db.localReport(group).length > 0);
  }
  assert.throws(() => db.localReport("unknown"), /Unknown/);
  await db.reset();
  assert.equal(db.marketingListRows().length, 2);
  assert.equal(db.marketingListRows("updated merge").length, 0);
  assert.equal(db.marketingListContacts(db.marketingListRows()[0].id).length, 2);
});

test("instruction create, edit, filter, reload and reset", async () => {
  const harness = createHarness();
  let db = await harness.initialize();
  const draft = { title: "Demo instruction", client: "Demo client", billingClient: "Demo billing",
    negotiator: "Demo negotiator", serviceLine: "Example", instructionType: "Other", status: "Potential" };
  draft.id = await db.saveInstruction(draft);
  draft.title = "Updated instruction";
  await db.saveInstruction(draft);
  db = await harness.initialize();
  assert.equal(db.instructionRows({ searchText: "Updated", status: "Potential", type: "Other" }).length, 1);
  assert.equal(db.instructionRows({ searchText: "Updated", status: "Finished" }).length, 0);
  assert.equal(db.instructionRows({ searchText: "Updated", type: "Property" }).length, 0);
  assert.equal(db.getCounts().instructions, 4);
  await db.reset();
  assert.equal(db.getCounts().instructions, 3);
  assert.equal(db.instructionRows({ searchText: "Updated" }).length, 0);
});

test("pitch create, edit, filter, reload and reset", async () => {
  const harness = createHarness();
  let db = await harness.initialize();
  const draft = { projectTitle: "Demo pitch", company: "Demo company", serviceLine: "Example",
    briefDate: "2026-01-01", deadlineDate: "2026-02-01", result: "Pending", overview: "Demo" };
  draft.id = await db.savePitch(draft);
  draft.projectTitle = "Updated pitch";
  await db.savePitch(draft);
  db = await harness.initialize();
  assert.equal(db.pitchRows({ searchText: "Updated", result: "Pending" }).length, 1);
  assert.equal(db.pitchRows({ searchText: "Updated", result: "Successful" }).length, 0);
  assert.equal(db.getCounts().pitches, 4);
  await db.reset();
  assert.equal(db.getCounts().pitches, 3);
  assert.equal(db.pitchRows({ searchText: "Updated" }).length, 0);
});

test("ConneXion create, edit, filter, reload and reset", async () => {
  const harness = createHarness();
  let db = await harness.initialize();
  const draft = { contact: "Demo contact", referrer: "Demo referrer", recipient: "Demo recipient",
    requirement: "Example", connexionType: "connexion" };
  draft.id = await db.saveConnexion(draft);
  draft.contact = "Updated contact";
  await db.saveConnexion(draft);
  db = await harness.initialize();
  assert.equal(db.connexionRows({ searchText: "Updated", type: "connexion" }).length, 1);
  assert.equal(db.connexionRows({ searchText: "Updated", type: "cs-connexion" }).length, 0);
  assert.equal(db.getCounts().connexions, 4);
  await db.reset();
  assert.equal(db.getCounts().connexions, 3);
  assert.equal(db.connexionRows({ searchText: "Updated" }).length, 0);
});

test("tenancy edits and saved searches persist, and reset restores seeds", async () => {
  const harness = createHarness();
  let db = await harness.initialize();
  const draft = {
    property: "Demo property", tenant: "Example tenant", landlord: "",
    startDate: "2026-01-01", endDate: "2026-12-31", rent: "1000", phase: "current",
  };
  draft.id = await db.saveTenancy(draft);
  draft.property = "Updated property";
  await db.saveTenancy(draft);
  await db.saveTenancySearch("Example", { searchText: "Updated", phase: "current" });

  db = await harness.initialize();
  assert.equal(db.tenancyRows({ searchText: "Updated", phase: "current" }).length, 1);
  assert.equal(db.tenancyRows({ searchText: "Updated", phase: "ended" }).length, 0);
  assert.equal(db.tenancySavedSearches().length, 1);
  await db.deleteTenancySearch(db.tenancySavedSearches()[0].id);
  assert.equal(db.tenancySavedSearches().length, 0);
  await db.saveTenancySearch("Reset", { searchText: "", phase: "all" });
  await db.reset();
  assert.equal(db.getCounts().tenancies, 3);
  assert.equal(db.tenancySavedSearches().length, 0);
});
