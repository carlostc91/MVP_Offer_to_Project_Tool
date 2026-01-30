# Deploying Offer to Project Flow in SharePoint

This guide outlines how to adapt and deploy this app in **SharePoint** (and Microsoft 365) so that offers, projects, and files live in SharePoint with proper metadata and permissions.

---

## 1. How to host the app in SharePoint

### Option A: SharePoint Framework (SPFx) – **recommended**

- Build the app as an **SPFx web part** or **SPFx Application Customizer**.
- Runs inside SharePoint/Teams with **Microsoft 365 authentication** (no separate login).
- Use **Fluent UI (Fabric)** for UI that matches SharePoint.
- **Migration:** Refactor the current Vite/React app into an SPFx project (e.g. `yo @microsoft/sharepoint`) and move components; reuse types and business logic.

**Pros:** Native integration, SSO, respects SharePoint permissions.  
**Cons:** Build tooling differs from Vite (Webpack); some dependencies may need SPFx‑compatible versions.

### Option B: Standalone app (e.g. Azure) + SharePoint APIs

- Keep the app as a **separate React app** (e.g. hosted in **Azure Static Web Apps** or **Azure App Service**).
- Use **Microsoft Identity (MSAL)** so users sign in with their M365 account.
- Call **SharePoint REST API** or **Microsoft Graph** for lists, libraries, and files.
- Link to the app from SharePoint (e.g. link in a site or in Teams).

**Pros:** Keep current Vite/React stack; full control over hosting.  
**Cons:** Separate URL; you must implement auth and all SharePoint/Graph calls.

### Option C: Embed in SharePoint page

- Build the app as a **static SPA** (`npm run build`) and host the output (e.g. Azure CDN, blob storage, or same SharePoint site’s document library).
- Embed in a **SharePoint modern page** via an **iframe** or an **Embed web part** pointing to the app URL.
- Use **postMessage** or **URL params** to pass user/site context if needed; auth can be handled inside the iframe (e.g. MSAL).

**Pros:** Minimal change to current app; quick to try.  
**Cons:** iframe limitations (navigation, cookies); auth and “current user” must be handled by the app.

---

## 2. Authentication and “current user”

| Current (MVP) | In SharePoint |
|---------------|----------------|
| “I am” dropdown to filter offers/projects | **Remove dropdown.** Use **signed-in user** from SharePoint / Microsoft Graph. |
| No login | **SSO** via Azure AD / M365 (SPFx or MSAL). |

**Implementation:**

- **SPFx:** Use `this.context.pageContext.user` or Graph to get current user (display name, email, login name).
- **Standalone + MSAL:** After login, call Graph `GET /me` or SharePoint `/_api/web/currentuser` to get current user; filter offers/projects by **Project Manager**, **Billing Partner**, or **Project Team** membership.

---

## 3. Where to store offers and projects

| Current (MVP) | In SharePoint |
|---------------|----------------|
| `localStorage` (offers, projects) | **SharePoint lists** (or one list with a “Type” column: Offer vs Project). |

**Suggested list design:**

- **List:** e.g. “Offers and Projects” (or separate “Offers” and “Projects” lists).
- **Columns:** Map each metadata field to a column (GID, Miebach Office, Office Region, Creation Date, Offer Year, Customer Name, Customer Industry, Service Pillar, Service Line, Offer Name, Project Type, Billing Partner, Project Manager, Status, etc.). For projects add: Starting Date, Project Year, Project Team (multi‑choice or lookup), Additional Keywords, Offer Lookup (if separate lists).
- **GID:** Generate in app (same business rule); write to list on create. Optionally use a **Flow/Power Automate** or **list event** to enforce uniqueness.
- **APIs:** Create/read/update list items via **SharePoint REST** `/_api/web/lists/getbytitle('Offers')/items` or **Microsoft Graph** `sites/{site-id}/lists/{list-id}/items`.

The app already has a **data abstraction** (`src/api/`): implement the same interfaces against SharePoint list APIs so the UI stays unchanged.

---

## 4. Where to store files and folders

| Current (MVP) | In SharePoint |
|---------------|----------------|
| Simulated “files” in `localStorage` | **Document libraries** and **folders**; real file upload/download. |

**Suggested structure:**

- **One main document library** (e.g. “Offer & Project Files”), **or** one library per offer/project if you prefer isolation.
- **Folder hierarchy:**
  - **Offer:** e.g. `Offers / {GID} - {OfferName}/` → all offer files here; set **default column values** on the folder so uploaded files inherit metadata (GID, Customer, Service Pillar, Document Type = “Offer”, etc.).
  - **Project:** e.g. `Projects / {GID} - {OfferName}/` with subfolders: Offer Folder, Kick Off, Meeting Minutes, Reference Page & Case Study, Project Summary Anonymized, Suppliers Information, KM Files, plus pillar‑specific folders. Set **default column values** per folder for Document Type and other metadata.

**APIs:**

- Create folders: **SharePoint REST** “add folder” or **Graph** `drive/root/children` (create folder).
- Upload file: **REST** `/_api/web/getfolderbyserverrelativeurl('...')/files/add(url, overwrite)` or **Graph** `drive/items/{folder-id}/children` with file content.
- Set metadata on file/folder: update list item associated with the file/folder (same list as the library) with your columns (Document Type, GID, etc.).

**Content types (optional but recommended):**

- Define **content types** (e.g. “Offer Document”, “Project Document”) with your metadata columns; assign default content type and default values to each folder so every new file gets the right metadata.

---

## 5. Dropdown and reference data

| Current (MVP) | In SharePoint |
|---------------|----------------|
| Hardcoded in `src/data.ts` (offices, customers, industries, etc.) | **SharePoint lists** or **Term Store** (managed metadata). |

- **Option A:** Maintain **SharePoint lists** (e.g. “Miebach Offices”, “Customers”, “Service Lines”) and load options via REST/Graph in the app.
- **Option B:** Use **Term Store** for hierarchical or reusable terms (e.g. Office → Region, Industry, Service Pillar).
- **Project Team / PM / Billing Partner:** Can come from **Azure AD / M365** (people picker) or a **SharePoint User column**; use Graph or SharePoint people API to resolve and search users.

The app’s `src/data.ts` can be replaced by **API calls** that return the same shape (arrays of { id, name } or { id, name, region }); keep the rest of the UI as is.

---

## 6. “Copy to storage” (KM Team & MarCom)

| Current (MVP) | In SharePoint |
|---------------|----------------|
| Message describing what would be copied | **Real copy/move** to target libraries. |

- **KM Team storage:** Another **document library** or **site** (e.g. “KM Team”). Copy (or move) the contents of: Offer Folder, Project Summary Anonymized, Suppliers Information, KM Files → into a folder named by project/offer name.
- **MarCom storage:** Separate **document library** or **site** (e.g. “MarCom”). Copy contents of: Reference Page & Case Study.

**Implementation:**

- **SharePoint REST:** Copy operations (e.g. `CopyTo` on file) or create new files in target library with same content.
- **Microsoft Graph:** `driveItem.copy` or create new items in target drive with content from source.
- **Power Automate:** Trigger a flow when “Status” = Closed; flow copies folders to the right libraries (good if you want minimal code in the app).

---

## 7. UI and experience in SharePoint

- **Fluent UI (Fluent UI React):** Use **@fluentui/react** so the app looks like SharePoint/Teams (same controls, theming). You can replace current custom form/buttons step by step.
- **Theming:** Use SharePoint theme (e.g. `pageContext.legacyPageContext.theme`) or Fluent’s theme provider so colors/fonts align with the site.
- **Responsive:** Keep layout responsive so it works in Teams and on mobile.
- **Navigation:** If the app is an SPFx web part, it sits on a page; no need for a full-page router unless you keep “Dashboard / Offer / Project” views (then keep React Router inside the web part). If embedded via iframe, keep the current routing.

---

## 8. Permissions and security

- **List/library permissions:** Rely on SharePoint permissions. Users see only offers/projects (and folders/files) they have access to. Filter list items and libraries by what the current user can read.
- **Create/Edit/Close:** Respect list item permissions (e.g. only PM or specific role can “Close project”; implement in API or Power Automate).
- **Metadata:** Avoid storing highly sensitive data in list column names; use SharePoint sensitivity labels and DLP if needed.

---

## 9. Code structure (already prepared)

The repo is structured so that **SharePoint can be plugged in** without rewriting the whole UI:

| Layer | Current | For SharePoint |
|-------|--------|----------------|
| **Offers/Projects CRUD** | `src/store.ts` (localStorage) | Implement same functions in `src/api/sharePoint.ts` (or similar) calling REST/Graph; switch app to use API when `USE_SHAREPOINT` or env is set. |
| **Files (list/upload)** | `src/fileStore.ts` (localStorage) | Implement in `src/api/sharePointFiles.ts`: list files in folder, upload file, set metadata. |
| **Reference data** | `src/data.ts` (static) | Replace with `src/api/sharePointData.ts`: load offices, customers, etc. from lists or Term Store. |
| **Current user** | Dashboard “I am” dropdown | Replace with `src/api/auth.ts`: from SPFx context or MSAL + Graph. |

You can introduce a small **API facade** (e.g. `src/api/index.ts`) that exports `getOffers`, `createOffer`, `getOfferFiles`, `addOfferFile`, etc., and has two implementations: **local** (current store + fileStore) and **sharePoint** (REST/Graph). The UI only calls the facade.

---

## 10. Checklist before go‑live in SharePoint

- [ ] Hosting chosen: SPFx, standalone, or iframe.
- [ ] Auth: current user from M365/SharePoint; “I am” dropdown removed.
- [ ] Offers and projects stored in SharePoint list(s); GID and status updated via API.
- [ ] Document library (and folders) created per offer/project; default column values set so files inherit metadata.
- [ ] File upload and list files use SharePoint (or Graph) APIs; metadata (Document Type, etc.) set on upload.
- [ ] Reference data (offices, customers, etc.) loaded from lists or Term Store.
- [ ] “Close project & copy to storage” performs real copy to KM Team and MarCom libraries (or triggers Flow).
- [ ] Permissions and roles (e.g. who can close project) aligned with SharePoint or Power Automate.
- [ ] UI tested inside SharePoint/Teams (and iframe if used); Fluent UI and theme applied if desired.

---

## Summary

To run this app **in SharePoint** you will:

1. **Host** it as SPFx, standalone app, or iframe.
2. **Authenticate** users with M365 and use **current user** instead of the “I am” dropdown.
3. **Store** offers and projects in **SharePoint lists** (same fields as today).
4. **Store** files in **document libraries** with **folders** and **default metadata** so files inherit GID, Document Type, etc.
5. **Load** dropdown options from **lists or Term Store**.
6. **Implement** “copy to storage” with **REST/Graph** (or Power Automate).

The existing **types**, **forms**, and **routing** can stay; only the **data and file layer** need SharePoint-backed implementations.
