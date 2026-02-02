# Miebach Offer to Project Flow

Web app for creating **offer folders** with metadata that is inherited by files, and **project folders** (when the offer is won) with a folder structure that depends on the selected **Service Pillar**. Designed for Miebach Consulting’s supply chain consultancy workflow.

## Features

- **Offer Folder Creation**  
  Create an offer folder and capture metadata (GID auto-generated, Miebach Office, Office Region, Creation Date, Offer Year, Customer, Industry, Segment, Country, Service Pillar, Service Line, Offer Name, Project Type, Billing Partner, Project Manager). Files in the offer folder inherit this metadata.

- **Project Folder Creation**  
  When an offer is won, create a project folder from the offer. Add Starting Date, Project Year, Project Manager, Project Team (multi-select), and Additional Keywords. The app generates a folder structure based on Service Pillar (Digital, Engineering, Strategy), with common folders plus pillar-specific ones. Document Type metadata is set per folder (Offer, Reference Page & Case Study, Project Information, Supplier Information).

- **Project Closure**  
  Project Manager can close the project and “send to storage”:  
  - **KM Team storage** (folder = Project Name): Offer Folder, Project Summary Anonymized, Suppliers Information, KM Files.  
  - **MarCom storage**: Reference Page & Case Study.

- **Mark as Won**  
  Mark an offer as won so you can then create the project folder.

## Tech Stack

- **React 18** + **TypeScript** + **Vite**
- **React Router** for navigation
- **localStorage** for persistence (offers and projects); can be replaced by your backend/SharePoint API later

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

**Logo:** The header uses `public/miebach-logo.svg` (a white word mark). Replace this file with the official Miebach logo from your brand kit if you have it; keep the same filename or update the `src` in `src/App.tsx`.

Build for production:

```bash
npm run build
npm run preview
```

## Data & Integration

- **GID**: Generated as `GID-{OFFICE_CODE}-{YY}-{SEQUENCE}` (e.g. `GID-MUN-25-0001`). Sequence is per office and year (stored in `localStorage`).
- **Office → Region**: Miebach offices are mapped to LATAM, Europe, Middle East, North America, GCC. Edit `src/data.ts` to match your offices.
- **Dropdowns**: Customers, industries, service lines, partners, PMs, etc. are in `src/data.ts`. Replace with API calls or SharePoint lists when integrating.
- **API layer**: All data and file access goes through `src/api/`. The app uses localStorage today; for **SharePoint**, implement the same interface in `src/api/sharePoint.ts` (see `src/api/sharePoint.stub.ts`) and switch `src/api/index.ts` to export from it. See **[SHAREPOINT.md](./SHAREPOINT.md)** for a full deployment guide.

## Folder Structure by Service Pillar

**Common for all pillars:**  
Offer Folder, Kick Off, Meeting Minutes, Reference Page & Case Study, Project Summary Anonymized, Suppliers Information, KM Files.

**Digital:** + Digital Deliverables, Technical Documentation  
**Engineering:** + Design Documents, CAD & Layouts, Equipment Specs  
**Strategy:** + Strategy Deck, Executive Summary, Roadmap  

## Document Type by Folder

| Folder                       | Document Type              |
|-----------------------------|----------------------------|
| Offer Folder                | Offer                      |
| Reference Page & Case Study | Reference Page & Case Study|
| Project Summary Anonymized | Project Information        |
| Suppliers Information       | Supplier Information       |
| KM Files                    | Project Information        |

Files in these folders inherit all project/offer metadata and the Document Type above, visible in columns when you integrate with your document library.
