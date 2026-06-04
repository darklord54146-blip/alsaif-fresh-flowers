require("dotenv").config();

const path = require("path");
const fs = require("fs").promises;
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");

const SERVICES = [
  {
    id: "flowers",
    title: "Fresh Flower Shop",
    description:
      "Hand-tied bouquets, anniversary arrangements, and sympathy wreaths made to order.",
    icon: "❀",
  },
  {
    id: "wedding",
    title: "Bridal & Wedding Florals",
    description:
      "Bouquets, boutonnieres, ceremony installations, and reception centerpieces.",
    icon: "♡",
  },
  {
    id: "event",
    title: "Event & Venue Styling",
    description:
      "Floral arches, aisle décor, stage backdrops, and themed installations.",
    icon: "✧",
  },
  {
    id: "planning",
    title: "Wedding Planning",
    description:
      "Timeline management, vendor liaison, and day-of coordination for stress-free celebrations.",
    icon: "◇",
  },
];

const GALLERY = [
  {
    id: "arch",
    src: "/assets/wedding-arch.png",
    alt: "Floral wedding arch in a garden venue at golden hour",
    category: "Garden Ceremonies",
    title: "Floral Arches & Aisle Décor",
    featured: true,
  },
  {
    id: "bouquet",
    src: "/assets/hero-bouquet.png",
    alt: "Elegant blush and ivory wedding bouquet",
    category: "Bridal",
    title: "Signature Bouquets",
  },
  {
    id: "reception",
    src: "/assets/table-centerpiece.png",
    alt: "Wedding reception table with floral centerpiece and candles",
    category: "Reception",
    title: "Table Styling",
  },
  {
    id: "shop",
    src: "/assets/fresh-flowers.png",
    alt: "Fresh seasonal flowers in a boutique display",
    category: "Daily Fresh",
    title: "Artisan Arrangements",
    wide: true,
  },
];

const STATS = {
  weddings: 500,
  years: 15,
  freshDaily: 100,
};

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(INQUIRIES_FILE);
  } catch {
    await fs.writeFile(INQUIRIES_FILE, "[]", "utf8");
  }
}

async function readInquiries() {
  await ensureDataDir();
  const raw = await fs.readFile(INQUIRIES_FILE, "utf8");
  return JSON.parse(raw);
}

async function writeInquiries(list) {
  await fs.writeFile(INQUIRIES_FILE, JSON.stringify(list, null, 2), "utf8");
}

function validateInquiry(body) {
  const errors = {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const service = typeof body.service === "string" ? body.service.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || name.length < 2) errors.name = "Please enter your full name.";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  const validServices = SERVICES.map((s) => s.id);
  if (!service || !validServices.includes(service)) {
    errors.service = "Please select a service.";
  }
  if (!message || message.length < 10) {
    errors.message = "Message must be at least 10 characters.";
  }
  if (message.length > 2000) {
    errors.message = "Message must be under 2000 characters.";
  }

  return { errors, data: { name, email, service, message } };
}

app.use(cors());
app.use(express.json({ limit: "32kb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many requests. Please try again later." },
});

app.use("/api", apiLimiter);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "alsaif-fresh-flowers" });
});

app.get("/api/services", (_req, res) => {
  res.json({ services: SERVICES });
});

app.get("/api/gallery", (_req, res) => {
  res.json({ gallery: GALLERY });
});

app.get("/api/stats", (_req, res) => {
  res.json({ stats: STATS });
});

app.post("/api/contact", contactLimiter, async (req, res) => {
  try {
    const { errors, data } = validateInquiry(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    const inquiries = await readInquiries();
    const entry = {
      id: `inq_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      ...data,
      serviceLabel: SERVICES.find((s) => s.id === data.service)?.title || data.service,
      createdAt: new Date().toISOString(),
      status: "new",
    };

    inquiries.unshift(entry);
    await writeInquiries(inquiries);

    res.status(201).json({
      success: true,
      message: "Thank you! We received your message and will reply within one business day.",
      inquiryId: entry.id,
    });
  } catch (err) {
    console.error("Contact error:", err);
    res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again or call us directly.",
    });
  }
});

app.use((req, res, next) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ success: false, message: "API route not found." });
  }
  next();
});

app.use(express.static(ROOT, { index: "index.html" }));

ensureDataDir()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Alsaif server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
