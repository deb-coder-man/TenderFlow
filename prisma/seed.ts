import { PrismaClient, TenderStatus, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // -------------------------------------------------------------------------
  // 1. Test user
  // -------------------------------------------------------------------------
  const passwordHash = await bcrypt.hash("Password123!", 12);

  const user = await prisma.user.upsert({
    where: { email: "alice@tenderflow.dev" },
    update: {},
    create: {
      email: "alice@tenderflow.dev",
      passwordHash,
      name: "Alice Procurement",
      organizationName: "Acme Corp",
      role: Role.ADMIN,
    },
  });
  console.log("  User:", user.email);

  // -------------------------------------------------------------------------
  // 2. Two tenders
  // -------------------------------------------------------------------------
  const tender1 = await prisma.tender.upsert({
    where: { id: "seed-tender-001" },
    update: {},
    create: {
      id: "seed-tender-001",
      title: "Office Fit-Out 2026",
      description:
        "Full fit-out of 1,200 m² office space including partitioning, flooring, electrical, and AV installation.",
      category: "Construction & Fit-Out",
      requirements:
        "Contractor must hold a current builder's licence, provide SWMS, and carry minimum $5M public liability insurance.",
      userId: user.id,
      status: TenderStatus.ACTIVE,
      budget: 480000,
      deadline: new Date("2026-06-30T23:59:00Z"),
    },
  });

  const tender2 = await prisma.tender.upsert({
    where: { id: "seed-tender-002" },
    update: {},
    create: {
      id: "seed-tender-002",
      title: "IT Infrastructure Refresh",
      description:
        "Supply and installation of 80 workstations, 4 network switches, and structured cabling across two floors.",
      category: "IT & Technology",
      requirements:
        "Vendor must be an authorised reseller of the proposed hardware and provide a 3-year on-site warranty.",
      userId: user.id,
      status: TenderStatus.DRAFT,
      budget: 120000,
      deadline: new Date("2026-08-15T23:59:00Z"),
    },
  });
  console.log("  Tenders:", tender1.title, "|", tender2.title);

  // -------------------------------------------------------------------------
  // 3. Five vendors
  // -------------------------------------------------------------------------
  const vendorData = [
    {
      id: "seed-vendor-001",
      name: "BuildRight Contractors",
      email: "tenders@buildright.example",
      phone: "+61 2 9000 0001",
      address: "12 Industrial Ave, Sydney NSW 2000",
      country: "AU",
      website: "https://buildright.example",
      categoryTags: ["Construction & Fit-Out", "Electrical"],
      certifications: ["ISO 9001", "Master Builders Licence"],
      yearsInBusiness: 18,
      notes: "Preferred fit-out vendor from last cycle.",
    },
    {
      id: "seed-vendor-002",
      name: "Apex Interiors",
      email: "procurement@apexinteriors.example",
      phone: "+61 2 9000 0002",
      address: "88 Design St, Melbourne VIC 3000",
      country: "AU",
      website: "https://apexinteriors.example",
      categoryTags: ["Construction & Fit-Out", "Furniture"],
      certifications: ["ISO 14001"],
      yearsInBusiness: 12,
      notes: null,
    },
    {
      id: "seed-vendor-003",
      name: "TechSource Solutions",
      email: "bids@techsource.example",
      phone: "+64 9 000 0003",
      address: "5 Innovation Blvd, Auckland 1010",
      country: "NZ",
      website: "https://techsource.example",
      categoryTags: ["IT & Technology", "Networking"],
      certifications: ["Cisco Premier Partner", "Microsoft Gold Partner"],
      yearsInBusiness: 9,
      notes: "Previously supplied networking equipment — competitive pricing.",
    },
    {
      id: "seed-vendor-004",
      name: "CoreIT Supplies",
      email: "quotes@coreit.example",
      phone: "+61 3 9000 0004",
      address: "200 Tech Park, Brisbane QLD 4000",
      country: "AU",
      website: "https://coreit.example",
      categoryTags: ["IT & Technology", "Hardware"],
      certifications: ["HP Platinum Partner"],
      yearsInBusiness: 6,
      notes: null,
    },
    {
      id: "seed-vendor-005",
      name: "Spark Electrical Services",
      email: "tenders@sparkelectrical.example",
      phone: "+61 2 9000 0005",
      address: "33 Watt Road, Perth WA 6000",
      country: "AU",
      website: "https://sparkelectrical.example",
      categoryTags: ["Electrical", "Construction & Fit-Out"],
      certifications: ["Licensed Electrical Contractor"],
      yearsInBusiness: 22,
      notes: "Specialises in commercial fit-out electrical.",
    },
  ];

  const vendors = await Promise.all(
    vendorData.map((v) =>
      prisma.vendor.upsert({
        where: { id: v.id },
        update: {},
        create: { ...v, userId: user.id },
      })
    )
  );
  console.log("  Vendors:", vendors.map((v) => v.name).join(", "));

  // -------------------------------------------------------------------------
  // 4. Three TenderVendors (invitations)
  // -------------------------------------------------------------------------
  const tenderVendorData = [
    {
      tenderId: tender1.id,
      vendorId: vendors[0].id, // BuildRight → Office Fit-Out
      responseToken: "seed-token-tv-001",
      invitedAt: new Date("2026-04-01T09:00:00Z"),
    },
    {
      tenderId: tender1.id,
      vendorId: vendors[1].id, // Apex Interiors → Office Fit-Out
      responseToken: "seed-token-tv-002",
      invitedAt: new Date("2026-04-01T09:00:00Z"),
    },
    {
      tenderId: tender1.id,
      vendorId: vendors[4].id, // Spark Electrical → Office Fit-Out (no bid yet)
      responseToken: "seed-token-tv-003",
      invitedAt: null,
    },
  ];

  await Promise.all(
    tenderVendorData.map((tv) =>
      prisma.tenderVendor.upsert({
        where: {
          tenderId_vendorId: {
            tenderId: tv.tenderId,
            vendorId: tv.vendorId,
          },
        },
        update: {},
        create: tv,
      })
    )
  );
  console.log("  TenderVendors: 3 records created");

  // -------------------------------------------------------------------------
  // 5. Two bids
  // -------------------------------------------------------------------------
  const bidData = [
    {
      tenderId: tender1.id,
      vendorId: vendors[0].id, // BuildRight bid
      quotedPrice: 462000,
      notes:
        "Price includes all materials and labour. 10% deposit on contract signing.",
      pdfUrl: null,
      submittedAt: new Date("2026-04-05T14:30:00Z"),
    },
    {
      tenderId: tender1.id,
      vendorId: vendors[1].id, // Apex Interiors bid
      quotedPrice: 498500,
      notes: "Premium finishes. Extended warranty on furniture included.",
      pdfUrl: null,
      submittedAt: new Date("2026-04-06T10:15:00Z"),
    },
  ];

  await Promise.all(
    bidData.map((b) =>
      prisma.bid.upsert({
        where: {
          tenderId_vendorId: {
            tenderId: b.tenderId,
            vendorId: b.vendorId,
          },
        },
        update: {},
        create: b,
      })
    )
  );
  console.log("  Bids: 2 records created");

  console.log("Seed complete.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
