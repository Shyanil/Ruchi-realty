import { useState, useEffect, useRef } from "react";
import MediaAdmin from "../components/admin/MediaAdmin";
import AdminShell, { showAdminToast } from "../components/admin/AdminShell";
import AdminDashboard from "../components/admin/AdminDashboard";
import RichTextEditor from "../components/admin/RichTextEditor";
import { normalizeRichTextHtml, plainTextFromRichText } from "../utils/richText";
import { heroYouTubeId } from "../utils/heroVideo";
import AmenityIcon from "../components/AmenityIcon";
import { extraAmenityPresets, resolveAmenityIcon } from "../data/amenityIcons";
import { DEFAULT_TEAM_MEMBERS } from "../data/teamMembers";
import { DEFAULT_CAREER_CULTURE } from "../data/careerCulture";
import Head from "next/head";

const toJSON = (value) => {
  try { return JSON.stringify(value, null, 2); } catch { return ""; }
};
const fromJSON = (value) => {
  try { return JSON.parse(value); } catch { return []; }
};

function extractSpecsAndCustomData(specifications) {
  const specs = [];
  let gmbReviews = null;
  let videoSection = null;
  let heroMobileUrl = "";
  let heroMedia = null;
  let companyLogoUrl = "";
  let gmbGoogleIconUrl = "";
  let gmbStarIconUrl = "";
  let locationMapUrl = "";
  let floorPlans = [];
  let constructionUpdates = [];

  (specifications || []).forEach((s) => {
    if (s.title === "__gmb_reviews__") {
      try { gmbReviews = JSON.parse(s.desc); } catch (e) {}
    } else if (s.title === "__video_section__") {
      try { videoSection = JSON.parse(s.desc); } catch (e) {}
    } else if (s.title === "__hero_media__") {
      try { heroMedia = JSON.parse(s.desc); } catch (e) {}
    } else if (s.title === "__hero_mobile_url__") {
      heroMobileUrl = s.desc;
    } else if (s.title === "__company_logo_url__") {
      companyLogoUrl = s.desc;
    } else if (s.title === "__gmb_google_icon_url__") {
      gmbGoogleIconUrl = s.desc;
    } else if (s.title === "__gmb_star_icon_url__") {
      gmbStarIconUrl = s.desc;
    } else if (s.title === "__location_map_url__") {
      locationMapUrl = s.desc;
    } else if (s.title === "__floor_plans__") {
      try { floorPlans = JSON.parse(s.desc); } catch (e) {}
    } else if (s.title === "__construction_updates__") {
      try { constructionUpdates = JSON.parse(s.desc); } catch (e) {}
    } else {
      specs.push(s);
    }
  });

  return {
    specifications: specs,
    gmbReviews,
    videoSection,
    heroMobileUrl,
    heroMedia,
    companyLogoUrl,
    gmbGoogleIconUrl,
    gmbStarIconUrl,
    locationMapUrl,
    floorPlans,
    constructionUpdates,
  };
}

const emptyProject = {
  title: "",
  slug: "",
  tag: "",
  image_url: "",
  location: "",
  description: "",
  type: "Residential",
  status: "Ongoing",
  featured: false,
  sort_order: "",
  feature_order: "",
  heroTitle: "",
  heroTagline: "",
  heroLogo: "",
  heroBg: "",
  heroMobileUrl: "",
  heroDesktopVideoUrl: "",
  heroMobileVideoUrl: "",
  heroImagePosition: "center center",
  heroImageFit: "cover",
  overviewImage: "",
  companyLogoUrl: "",
  gmbGoogleIconUrl: "",
  gmbStarIconUrl: "",
  locationMapUrl: "",
  floorPlans: [],
  videoSection: { enabled: false, videoUrl: "", thumbnailUrl: "" },
  gmbReviews: { enabled: false, googleIconUrl: "", starIconUrl: "", reviews: [] },
  overviewParagraphs: [],
  overviewHighlights: [],
  amenities: [],
  specifications: [],
  specificationImage: "",
  locationImage: "",
  locationMapEmbed: "",
  locationDestinations: [],
  nearbyLandmarks: [],
  schools: [],
  hospitals: [],
  metroRoadConnectivity: [],
  airportRailwayDistances: [],
  businessHubs: [],
  shoppingCentres: [],
  walkthroughVideoId: "",
  walkthroughThumbnailUrl: "",
  galleryImages: [],
  constructionUpdates: [],
  brochureUrl: "",
  reraNumber: "",
  faqs: [],
  relatedProjectSlugs: [],
  ctaLabels: { brochure: "Download Brochure", visit: "Schedule a Site Visit" },
  ogImage: "",
  metaTitle: "",
  metaDescription: "",
  isPublished: true,
};

const emptyBlog = {
  slug: "",
  title: "",
  excerpt: "",
  content: "",
  author: "Admin",
  image: "",
  category: "News",
  tags: "",
  internal_links: [],
  featured: false,
  status: "draft",
  image_alt: "",
  published_at: "",
  seo_title: "",
  seo_description: "",
  canonical_url: "",
  og_title: "",
  og_description: "",
  og_image_url: "",
  reading_time_minutes: "",
  old_url: "",
  related_project_links: "",
};

const emptyJob = {
  title: "",
  dept: "",
  type: "Full-time",
  desc: "",
  overview: "",
  responsibilities: "",
  requirements: "",
  is_active: true,
  sort_order: "",
};

const emptyTeamMember = {
  name: "",
  role: "",
  slug: "",
  image_url: "",
  bio: "",
  full_bio: "",
  is_visible: true,
  sort_order: "",
};

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Future Opportunity"];
const PROJECT_EDITOR_TABS = [
  ["overview", "Overview"],
  ["media", "Media"],
  ["content", "Content"],
  ["floorplans", "Floor plans"],
  ["location", "Location"],
  ["reviews", "Reviews and video"],
  ["seo", "SEO and publishing"],
];
const BLOG_EDITOR_TABS = [
  ["content", "Content"],
  ["media", "Featured image"],
  ["publishing", "Publishing"],
  ["seo", "SEO"],
  ["social", "Social"],
];
const AMENITY_PRESETS = [
  { name: "Swimming Pool", icon: "pool" },
  { name: "Gymnasium", icon: "gym" },
  { name: "Open Gym", icon: "gym" },
  { name: "Clubhouse", icon: "hall" },
  { name: "Multi-purpose Hall", icon: "hall" },
  { name: "Library", icon: "library" },
  { name: "Table Tennis", icon: "table-tennis" },
  { name: "Badminton Court", icon: "badminton" },
  { name: "Tennis Court", icon: "tennis" },
  { name: "Yoga / Meditation Area", icon: "yoga" },
  { name: "Jogging Track", icon: "jogging" },
  { name: "Children Play Area", icon: "playground" },
  { name: "Landscaped Garden", icon: "landscape" },
  { name: "Car Parking", icon: "parking" },
  { name: "Security", icon: "security" },
  { name: "Power Backup", icon: "generator" },
  ...extraAmenityPresets,
].sort((a, b) => a.name.localeCompare(b.name));

const DEFAULT_OVERVIEW_HIGHLIGHT_ICONS = ["location", "amenities", "infrastructure", "size"];
const DEFAULT_OVERVIEW_HIGHLIGHTS = [
  { label: "Prime Location", desc: "Well-connected address with everyday conveniences close by." },
  { label: "Lifestyle Amenities", desc: "Thoughtfully planned spaces for daily comfort and community living." },
  { label: "Quality Infrastructure", desc: "Designed with dependable services, security, and long-term usability." },
  { label: "Flexible Spaces", desc: "Practical layouts planned for modern residential and investment needs." },
];

function withOverviewHighlightIcons(items = []) {
  const source = Array.isArray(items) && items.length ? items : DEFAULT_OVERVIEW_HIGHLIGHTS;
  return source.slice(0, 4).map((item, index) => ({
    label: item.label || DEFAULT_OVERVIEW_HIGHLIGHTS[index]?.label || "Project Highlight",
    desc: item.desc || DEFAULT_OVERVIEW_HIGHLIGHTS[index]?.desc || "Key project advantage.",
    icon: DEFAULT_OVERVIEW_HIGHLIGHT_ICONS[index] || "location",
  }));
}

function AdminField({ label, children }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {children}
    </label>
  );
}


async function deleteUploadedAsset(url) {
  if (!url || !window.RuchiBackend?.deleteImage) return;
  const { error } = await window.RuchiBackend.deleteImage(url);
  if (error) console.warn("Could not delete uploaded asset", error);
}

function collectProjectAssetUrls(project = {}, subpage = null) {
  const urls = [project.image_url, project.img];
  if (!subpage) return urls.filter(Boolean);
  urls.push(subpage.heroLogo, subpage.heroBg, subpage.heroMobileUrl, subpage.overviewImage, subpage.specificationImage, subpage.locationImage, subpage.brochureUrl, subpage.ogImage);
  (subpage.galleryImages || []).forEach((item) => urls.push(item.src, item.largeSrc || item.lightboxSrc));
  (subpage.constructionUpdates || []).forEach((item) => urls.push(item.src));
  (subpage.specifications || []).forEach((item) => {
    if (item.title === "__floor_plans__") {
      try { JSON.parse(item.desc || "[]").forEach((plan) => urls.push(plan.desc)); } catch {}
    }
    if (item.title === "__video_section__") {
      try {
        const video = JSON.parse(item.desc || "{}");
        urls.push(video.thumbnailUrl);
      } catch {}
    }
  });
  return [...new Set(urls.filter(Boolean))];
}
function compressAndConvertToWebP(file, maxKb = 100) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;
        const maxDimension = 1600;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.85;
        const attempt = () => {
          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error("Compression failed"));
              return;
            }
            if (blob.size <= maxKb * 1024 || quality <= 0.1) {
              resolve(blob);
            } else {
              quality -= 0.08;
              attempt();
            }
          }, "image/webp", quality);
        };
        attempt();
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

function uploadErrorMessage(error, label = "image") {
  const text = String(error?.message || error || "");
  if (/failed to fetch/i.test(text)) {
    return "Upload could not reach Supabase Storage. Check your internet connection, make sure the storage bucket exists, and confirm this admin user has storage upload permission.";
  }
  if (/row-level security|violates row-level security|403|Unauthorized|permission/i.test(text)) {
    return "Upload was blocked by Supabase permissions. Confirm the logged-in user has public.profiles.role = admin and the storage policy allows admin uploads.";
  }
  if (/bucket|not found/i.test(text)) {
    return "Storage bucket is missing. Run backend/sql/25_team_members.sql (or setup SQL) to create the storage bucket, then try again.";
  }
  return text || `Could not upload ${label}.`;
}

function uploadGuidance(label = "") {
  const key = label.toLowerCase();
  if (key.includes("logo")) return "Upload only the project/logo mark here. Do not upload a landscape, building, or brochure image in this field.";
  if (key.includes("team")) return "Upload a leadership portrait photo (JPG, PNG or WebP — auto-converted to WebP) or keep/paste an image path.";
  if (key.includes("background") || key.includes("project image")) return "Upload a landscape/project visual here. Do not upload the logo in this field.";
  if (key.includes("location")) return "Upload a map or location image here.";
  if (key.includes("blog")) return "Upload JPG, PNG or WebP to convert it automatically. Pasted URLs must end in .webp. Leave blank to use the Ruchi Realty logo.";
  return "Upload the matching image for this field.";
}

function AdminImageUpload({ label, value, onChange }) {
  const [error, setError] = useState("");
  const [compressing, setCompressing] = useState(false);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setError("");
      setCompressing(true);

      if (!file.type.startsWith("image/")) {
        throw new Error(`${label} must be an image file.`);
      }
      const webpBlob = await compressAndConvertToWebP(file, 100);
      const safeName = file.name.replace(/\.[^.]+$/, "") + ".webp";
      const webpFile = new File([webpBlob], safeName, { type: "image/webp" });

      const key = label.toLowerCase();
      const bucket = key.includes("blog") ? "blog-images" : key.includes("team") ? "team-images" : "project-images";
      const url = await window.RuchiBackend.uploadImage(webpFile, bucket);
      onChange(url);
    } catch (uploadError) {
      setError(uploadErrorMessage(uploadError, label));
    } finally {
      setCompressing(false);
    }
  };

  return (
    <div className="admin-uploader">
      <div className="admin-uploader__preview">
        {value ? <img decoding="async" loading="lazy" src={value} alt="" /> : <span>No image selected</span>}
      </div>
      <div className="admin-uploader__body">
        <span className="admin-uploader__label">{label}</span>
        <p className="admin-note" style={{ margin: "0 0 8px" }}>{uploadGuidance(label)}</p>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
          <label className="admin-upload-btn" style={{ opacity: compressing ? 0.6 : 1 }}>
            {compressing ? "Uploading..." : "Upload file"}
            <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp,image/*" onChange={upload} disabled={compressing} style={{ display: "none" }} />
          </label>
          {value ? <button type="button" className="admin-text-btn" onClick={async () => { setError(""); await deleteUploadedAsset(value); onChange(""); }} disabled={compressing}>Remove</button> : null}
        </div>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste local path / URL (e.g. assets/projects/...)"
          style={{ width: "100%", padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
          disabled={compressing}
        />
        {error ? <p className="admin-error">{error}</p> : null}
      </div>
    </div>
  );
}
function AdminLogin({ onLogin, hrPortal }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (loading) return;
    if (!window.RuchiBackend?.auth?.login) {
      setError("Admin backend is not loaded. Refresh the page and try again.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const { data, error: loginError } = await window.RuchiBackend.auth.login(email, password);
      if (loginError) {
        setError(loginError.message || "Sign in failed. Please check the Supabase user and admin profile.");
        return;
      }
      onLogin(data);
    } catch (loginError) {
      setError(loginError.message || "Sign in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login">
      <form className="admin-login__box" onSubmit={submit}>
        <img decoding="async" loading="lazy" src="/assets/logo-h.webp" alt="Ruchi Realty" />
        <Head><title>{hrPortal ? "HR Login" : "Admin Login"} | Ruchi Realty</title><meta name="robots" content="noindex,nofollow" /></Head>
        <p className="admin-kicker">Secure staff login</p>
        <h1>{hrPortal ? "HR workspace" : "Admin panel"}</h1>
        <AdminField label="Email">
          <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </AdminField>
        <AdminField label="Password">
          <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </AdminField>
        {error ? <p className="admin-error">{error}</p> : null}
        <button className="admin-primary" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        <p className="admin-note">Sign in with your assigned Ruchi Realty staff account.</p>
      </form>
    </main>
  );
}
function DashboardAdmin({ onTab }) {
  const [projects, setProjects] = useState([]);
  const [leads, setLeads] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    window.RuchiBackend.projects.getAllProjects().then(({ data }) => setProjects(data || []));
    window.RuchiBackend.leads.getAllLeads().then(({ data }) => setLeads(data || []));
    window.RuchiBackend.blogs.getAllBlogs().then(({ data }) => setBlogs(data || []));
    window.RuchiBackend.careers.getAll().then(({ data }) => setJobs(data || []));
    window.RuchiBackend.careerApplications.getAll().then(({ data }) => setApplications(data || []));
  }, []);

  const newLeads = leads.filter((lead) => lead.status === "new").length;
  const activeJobs = jobs.filter((job) => job.is_active).length;
  const latestLeads = leads.slice(0, 4);
  const latestApps = applications.slice(0, 4);

  const navigateMetric = (label) => {
    if (label.includes("lead")) return onTab("leads");
    if (label.includes("blog")) return onTab("blogs");
    if (label.includes("job") || label.includes("Career")) return onTab("careers");
    return onTab("projects");
  };

  return (
    <section className="admin-dashboard">
      <div className="admin-hero">
        <div>
          <p className="admin-kicker">Staff workspace</p>
          <h2>Manage live website content</h2>
          <p>Projects, leads, settings, and articles are managed through authenticated staff access with RLS protection.</p>
        </div>
        <button type="button" className="admin-primary" onClick={() => onTab("projects")}>Add project</button>
      </div>
      <div className="admin-metrics">
        {[
          ["Admin projects", projects.length],
          ["New leads", newLeads],
          ["Active jobs", activeJobs],
          ["Draft blogs", blogs.length],
        ].map(([label, value]) => (
          <button type="button" className="admin-metric" key={label} onClick={() => navigateMetric(label)}>
            <span>{label}</span>
            <strong>{value}</strong>
          </button>
        ))}
      </div>
      <div className="admin-grid admin-grid--dashboard">
        <div className="admin-panel">
          <h2>Latest leads</h2>
          <div className="admin-list">
            {latestLeads.length ? latestLeads.map((lead) => (
              <article className="admin-row" key={lead.id}>
                <div>
                  <strong>{lead.name}</strong>
                  <span>{lead.interest} - {lead.status}</span>
                </div>
                <button type="button" className="admin-text-btn" onClick={() => onTab("leads")}>Open</button>
              </article>
            )) : <p className="admin-empty">No leads yet.</p>}
          </div>
        </div>
        <div className="admin-panel">
          <h2>Latest applications</h2>
          <div className="admin-list">
            {latestApps.length ? latestApps.map((app) => (
              <article className="admin-row" key={app.id}>
                <div>
                  <strong>{app.full_name}</strong>
                  <span>{app.job_title || "Career"} - {app.status}</span>
                </div>
                <button type="button" className="admin-text-btn" onClick={() => onTab("careers")}>Open</button>
              </article>
            )) : <p className="admin-empty">No applications yet.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

function KeyValueListEditor({ title, items, onChange, keyPlaceholder = "Label", valuePlaceholder = "Description", keyProp = "label", valueProp = "desc", thirdProp = "", thirdPlaceholder = "" }) {
  const list = Array.isArray(items) ? items : [];
  const updateRow = (index, prop, val) => {
    const newList = [...list];
    newList[index] = { ...newList[index], [prop]: val };
    onChange(newList);
  };
  const addRow = () => {
    const newItem = { [keyProp]: "", [valueProp]: "" };
    if (thirdProp) {
      newItem[thirdProp] = "";
    }
    onChange([...list, newItem]);
  };
  const removeRow = (index) => {
    onChange(list.filter((_, i) => i !== index));
  };

  return (
    <div className="admin-list-editor" style={{ marginBottom: "18px", padding: "12px", border: "1px solid rgba(35, 31, 32, 0.15)", borderRadius: "6px" }}>
      <h4 style={{ margin: "0 0 10px 0", fontSize: "13px", fontWeight: "600", textTransform: "uppercase", opacity: 0.7 }}>{title}</h4>
      {list.map((item, index) => (
        <div key={index} style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "8px", alignItems: "center" }}>
          <input
            type="text"
            value={item[keyProp] || ""}
            onChange={(e) => updateRow(index, keyProp, e.target.value)}
            placeholder={keyPlaceholder}
            style={{ flex: "1 1 120px", minWidth: "120px", padding: "6px 10px", fontSize: "13px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
          />
          <input
            type="text"
            value={item[valueProp] || ""}
            onChange={(e) => updateRow(index, valueProp, e.target.value)}
            placeholder={valuePlaceholder}
            style={{ flex: "2 1 180px", minWidth: "180px", padding: "6px 10px", fontSize: "13px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
          />
          {thirdProp && (
            <input
              type="text"
              value={item[thirdProp] || ""}
              onChange={(e) => updateRow(index, thirdProp, e.target.value)}
              placeholder={thirdPlaceholder}
              list={thirdProp === "icon" ? "highlight-icons" : undefined}
              style={{ flex: "1.5 1 140px", minWidth: "140px", padding: "6px 10px", fontSize: "13px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
            />
          )}
          <button
            type="button"
            onClick={() => removeRow(index)}
            style={{
              background: "#ff4d4d",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              padding: "6px 10px",
              cursor: "pointer",
              fontSize: "12px"
            }}
          >
            Remove
          </button>
        </div>
      ))}
      {thirdProp === "icon" && (
        <datalist id="highlight-icons">
          {["location", "home", "amenities", "security"].map((ico) => <option key={ico} value={ico} />)}
        </datalist>
      )}
      <button
        type="button"
        onClick={addRow}
        style={{
          background: "var(--rr-indigo)",
          color: "#fff",
          border: "none",
          borderRadius: "4px",
          padding: "6px 12px",
          cursor: "pointer",
          fontSize: "12px"
        }}
      >
        + Add Row
      </button>
    </div>
  );
}

function AmenitiesListEditor({ items, onChange }) {
  const list = Array.isArray(items) ? items : [];
  const updateRow = (index, prop, val) => {
    const newList = [...list];
    newList[index] = { ...newList[index], [prop]: val };
    onChange(newList);
  };
  const addPreset = (presetName) => {
    const preset = AMENITY_PRESETS.find((item) => item.name === presetName);
    if (!preset) return;
    if (list.some((item) => item.name === preset.name)) return;
    onChange([...list, { ...preset }]);
  };
  const addCustom = () => onChange([...list, { name: "", icon: "other" }]);
  const removeRow = (index) => onChange(list.filter((_, i) => i !== index));
  const iconOptions = [...new Set(AMENITY_PRESETS.map((item) => item.icon))].sort();

  return (
    <div className="admin-list-editor" style={{ marginBottom: "18px", padding: "12px", border: "1px solid rgba(35, 31, 32, 0.15)", borderRadius: "6px" }}>
      <h4 style={{ margin: "0 0 10px 0", fontSize: "13px", fontWeight: "600", textTransform: "uppercase", opacity: 0.7 }}>Amenities</h4>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
        <select defaultValue="" onChange={(e) => { addPreset(e.target.value); e.target.value = ""; }} style={{ flex: "1 1 220px", minWidth: "220px", padding: "8px 10px", border: "1px solid rgba(35,31,32,.2)", borderRadius: "4px" }}>
          <option value="" disabled>Select amenity to add</option>
          {AMENITY_PRESETS.map((item) => <option key={item.name} value={item.name} disabled={list.some((row) => row.name === item.name)}>{item.name}</option>)}
        </select>
        <button type="button" className="admin-text-btn" onClick={addCustom}>Add custom amenity</button>
      </div>
      {list.map((item, index) => {
        const selectedIcon = resolveAmenityIcon(item.name, item.icon);
        return (
          <div key={index} style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "8px", alignItems: "center" }}>
            <span className="project-amenity-card__icon"><AmenityIcon name={item.name} icon={item.icon} /></span>
            <input type="text" value={item.name || ""} onChange={(e) => updateRow(index, "name", e.target.value)} placeholder="Amenity Name" style={{ flex: "2 1 180px", minWidth: "180px", padding: "6px 10px", fontSize: "13px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }} />
            <select aria-label={`Icon for ${item.name || "new amenity"}`} value={selectedIcon} onChange={(e) => updateRow(index, "icon", e.target.value)} style={{ flex: "1.5 1 140px", minWidth: "140px", padding: "6px 10px", fontSize: "13px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}>
              <option value="other">Automatic</option>
              {selectedIcon !== "other" && !iconOptions.includes(selectedIcon) && <option value={selectedIcon}>{selectedIcon}</option>}
              {iconOptions.map((ico) => <option key={ico} value={ico}>{ico.replaceAll("-", " ")}</option>)}
            </select>
            <button type="button" onClick={() => removeRow(index)} style={{ background: "#ff4d4d", color: "#fff", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "12px" }}>Remove</button>
          </div>
        );
      })}
      {!list.length ? <p className="admin-note">Choose amenities from the dropdown. The selected name and matching icon will be saved to the project subpage.</p> : null}
    </div>
  );
}
function FloorPlansEditor({ items, onChange }) {
  const list = Array.isArray(items) ? items : [];
  const updateRow = (index, prop, val) => {
    const newList = [...list];
    newList[index] = { ...newList[index], [prop]: val };
    onChange(newList);
  };
  const addRow = () => onChange([...list, { title: "", desc: "", config: "" }]);
  const removeRow = async (index) => {
    await deleteUploadedAsset(list[index]?.desc);
    onChange(list.filter((_, i) => i !== index));
  };
  const handleUpload = async (index, event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const webpBlob = await compressAndConvertToWebP(file, 140);
      const safeName = file.name.replace(/\.[^.]+$/, "") + ".webp";
      const webpFile = new File([webpBlob], safeName, { type: "image/webp" });
      const url = await window.RuchiBackend.uploadImage(webpFile, "project-images");
      updateRow(index, "desc", url);
    } catch (err) {
      alert(uploadErrorMessage(err, "floor plan image"));
    }
  };

  return (
    <div className="admin-list-editor" style={{ marginBottom: "18px", padding: "12px", border: "1px solid rgba(35, 31, 32, 0.15)", borderRadius: "6px" }}>
      <h4 style={{ margin: "0 0 10px 0", fontSize: "13px", fontWeight: "600", textTransform: "uppercase", opacity: 0.7 }}>Floor Plans</h4>
      {list.map((item, index) => (
        <div key={index} style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "10px", background: "rgba(0,0,0,0.02)", border: "1px dashed rgba(35, 31, 32, 0.2)", borderRadius: "4px", marginBottom: "10px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
            {item.desc ? <img decoding="async" loading="lazy" src={item.desc} alt="" style={{ width: "56px", height: "56px", objectFit: "cover", borderRadius: "4px" }} /> : <div style={{ width: "56px", height: "56px", background: "#eee", borderRadius: "4px", display: "grid", placeItems: "center", fontSize: "10px", color: "#999" }}>No plan</div>}
            <input type="text" value={item.title || ""} onChange={(e) => updateRow(index, "title", e.target.value)} placeholder="Plan title (e.g. 10th Floor Plan)" style={{ flex: "1 1 180px", minWidth: "180px", padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }} />
            <input type="text" value={item.config || ""} onChange={(e) => updateRow(index, "config", e.target.value)} placeholder="Config (e.g. 3 BHK)" style={{ flex: "0 1 140px", minWidth: "120px", padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }} />
            <button type="button" onClick={() => removeRow(index)} style={{ background: "#ff4d4d", color: "#fff", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "12px" }}>Remove</button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
            <label className="admin-upload-btn" style={{ margin: 0, padding: "6px 12px", fontSize: "12px" }}>
              Upload plan image
              <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp,image/*" onChange={(e) => handleUpload(index, e)} style={{ display: "none" }} />
            </label>
            <input type="text" value={item.desc || ""} onChange={(e) => updateRow(index, "desc", e.target.value)} placeholder="Or paste floor plan image URL / local path" style={{ flex: "1 1 260px", minWidth: "220px", padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }} />
          </div>
        </div>
      ))}
      <button type="button" onClick={addRow} style={{ background: "var(--rr-indigo)", color: "#fff", border: "none", borderRadius: "4px", padding: "6px 12px", cursor: "pointer", fontSize: "12px" }}>+ Add Floor Plan</button>
    </div>
  );
}
function GalleryListEditor({ items, onChange, title = "Gallery Images", addLabel = "+ Add Gallery Image", uploadKind = "gallery image" }) {
  const list = Array.isArray(items) ? items : [];
  const updateRow = (index, prop, val) => {
    const newList = [...list];
    newList[index] = { ...newList[index], [prop]: val };
    onChange(newList);
  };
  const addRow = () => {
    onChange([...list, { src: "", alt: "" }]);
  };
  const removeRow = async (index) => {
    await deleteUploadedAsset(list[index]?.src);
    onChange(list.filter((_, i) => i !== index));
  };
  const handleUpload = async (index, event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (!file.type.startsWith("image/")) throw new Error(`${title} must contain image files only.`);
      const webpBlob = await compressAndConvertToWebP(file, 140);
      const safeName = file.name.replace(/\.[^.]+$/, "") + ".webp";
      const webpFile = new File([webpBlob], safeName, { type: "image/webp" });
      const url = await window.RuchiBackend.uploadImage(webpFile, "project-images");
      updateRow(index, "src", url);
    } catch (err) {
      alert(uploadErrorMessage(err, uploadKind));
    }
  };

  return (
    <div className="admin-list-editor" style={{ marginBottom: "18px", padding: "12px", border: "1px solid rgba(35, 31, 32, 0.15)", borderRadius: "6px" }}>
      <h4 style={{ margin: "0 0 10px 0", fontSize: "13px", fontWeight: "600", textTransform: "uppercase", opacity: 0.7 }}>{title}</h4>
      {list.map((item, index) => (
        <div key={index} style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "10px", background: "rgba(0,0,0,0.02)", border: "1px dashed rgba(35, 31, 32, 0.2)", borderRadius: "4px", marginBottom: "10px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
            {item.src ? (
              <img decoding="async" loading="lazy" src={item.src} alt="" style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "4px" }} />
            ) : (
              <div style={{ width: "50px", height: "50px", background: "#eee", borderRadius: "4px", display: "grid", placeItems: "center", fontSize: "10px", color: "#999" }}>No Img</div>
            )}
            <div style={{ flex: 1, display: "flex", gap: "8px", alignItems: "center" }}>
              <label className="admin-upload-btn" style={{ margin: 0, padding: "6px 12px", fontSize: "12px" }}>
                Upload file
                <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp,image/*" onChange={(e) => handleUpload(index, e)} style={{ display: "none" }} />
              </label>
              <input
                type="text"
                value={item.src || ""}
                onChange={(e) => updateRow(index, "src", e.target.value)}
                placeholder="Or paste local path / URL"
                style={{ flex: 1, padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
              />
            </div>
            <button
              type="button"
              onClick={() => removeRow(index)}
              style={{
                background: "#ff4d4d",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                padding: "6px 10px",
                cursor: "pointer",
                fontSize: "12px"
              }}
            >
              Remove
            </button>
          </div>
                    <input
            type="text"
            value={item.alt || ""}
            onChange={(e) => updateRow(index, "alt", e.target.value)}
            placeholder="Alt description / Caption"
            style={{ padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
          />
          <input
            type="text"
            value={item.largeSrc || item.lightboxSrc || ""}
            onChange={(e) => updateRow(index, "largeSrc", e.target.value)}
            placeholder="Large lightbox image URL (optional)"
            style={{ padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
          />
        </div>
      ))}
      <button
        type="button"
        onClick={addRow}
        style={{
          background: "var(--rr-indigo)",
          color: "#fff",
          border: "none",
          borderRadius: "4px",
          padding: "6px 12px",
          cursor: "pointer",
          fontSize: "12px"
        }}
      >
        {addLabel}
      </button>
    </div>
  );
}

function ReviewsListEditor({ items, onChange }) {
  const list = Array.isArray(items) ? items : [];
  const updateRow = (index, prop, val) => {
    const newList = [...list];
    newList[index] = { ...newList[index], [prop]: val };
    onChange(newList);
  };
  const addRow = () => {
    onChange([...list, { author: "", text: "", time: "Recent" }]);
  };
  const removeRow = (index) => {
    onChange(list.filter((_, i) => i !== index));
  };
  return (
    <div className="admin-list-editor" style={{ marginBottom: "18px", padding: "12px", border: "1px solid rgba(35, 31, 32, 0.15)", borderRadius: "6px" }}>
      <h4 style={{ margin: "0 0 10px 0", fontSize: "13px", fontWeight: "600", textTransform: "uppercase", opacity: 0.7 }}>GMB Reviews List</h4>
      {list.map((item, index) => (
        <div key={index} style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "10px", background: "rgba(0,0,0,0.02)", border: "1px dashed rgba(35, 31, 32, 0.2)", borderRadius: "4px", marginBottom: "10px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <input
              type="text"
              value={item.author || ""}
              onChange={(e) => updateRow(index, "author", e.target.value)}
              placeholder="Author Name"
              style={{ flex: "1 1 120px", minWidth: "120px", padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
            />
            <input
              type="text"
              value={item.time || ""}
              onChange={(e) => updateRow(index, "time", e.target.value)}
              placeholder="Time (e.g., 2 weeks ago)"
              style={{ flex: "1 1 120px", minWidth: "120px", padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
            />
            <button
              type="button"
              onClick={() => removeRow(index)}
              style={{ background: "#ff4d4d", color: "#fff", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "12px" }}
            >
              Remove
            </button>
          </div>
          <input
            type="text"
            value={item.avatar || ""}
            onChange={(e) => updateRow(index, "avatar", e.target.value)}
            placeholder="Reviewer profile image URL (optional)"
            style={{ padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
          />
          <textarea
            value={item.text || ""}
            onChange={(e) => updateRow(index, "text", e.target.value)}
            placeholder="Review Text"
            rows={2}
            style={{ padding: "6px 10px", fontSize: "12px", border: "1px solid rgba(35, 31, 32, 0.2)", borderRadius: "4px" }}
          />
        </div>
      ))}
      <button
        type="button"
        onClick={addRow}
        style={{ background: "var(--rr-indigo)", color: "#fff", border: "none", borderRadius: "4px", padding: "6px 12px", cursor: "pointer", fontSize: "12px" }}
      >
        + Add Review
      </button>
    </div>
  );
}

function ProjectsAdmin() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyProject);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [locationFilter, setLocationFilter] = useState("All");
  const [featuredFilter, setFeaturedFilter] = useState("All");
  const [projectSort, setProjectSort] = useState("updated");
  const [overviewText, setOverviewText] = useState("");
  const [updating, setUpdating] = useState(false);
  const [editorTab, setEditorTab] = useState("overview");
  const [editorOpen, setEditorOpen] = useState(false);
  const [projectPage, setProjectPage] = useState(1);

  const load = async () => {
    const { data } = await window.RuchiBackend.projects.getAllProjects();
    setProjects(data || []);
  };

  useEffect(() => { load(); }, []);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  
  const edit = async (project) => {
    setEditingId(project.id);
    setEditorTab("overview");
    setEditorOpen(true);
    
    // Smooth scroll to the form container
    const formElement = document.querySelector(".admin-grid form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    const base = {
      title: project.title || "",
      slug: project.slug || "",
      tag: project.tag || "",
      image_url: project.image_url || "",
      location: project.location || "",
      description: project.description || "",
      type: project.type || "Residential",
      status: project.status || "Ongoing",
      featured: Boolean(project.featured),
      sort_order: project.sort_order ?? "",
      feature_order: project.feature_order ?? "",
    };
    const { data: sp } = await window.RuchiBackend.projectSubpages.getByProjectId(project.id);
    setOverviewText(sp?.overviewParagraphs?.join("\n\n") || "");
    const extracted = extractSpecsAndCustomData(sp?.specifications);
    setForm({
      ...base,
      heroTitle: sp?.heroTitle || "",
      heroTagline: sp?.heroTagline || "",
      heroLogo: sp?.heroLogo || "",
      heroBg: sp?.heroBg || "",
      overviewParagraphs: sp?.overviewParagraphs || [],
      overviewHighlights: withOverviewHighlightIcons(sp?.overviewHighlights),
      amenities: sp?.amenities || [],
      specifications: extracted.specifications || [],
      heroMobileUrl: sp?.heroMobileUrl || extracted.heroMobileUrl || "",
      heroDesktopVideoUrl: extracted.heroMedia?.url || "",
      heroMobileVideoUrl: extracted.heroMedia?.mobileUrl || "",
      heroImagePosition: sp?.heroImagePosition || "center center",
      heroImageFit: sp?.heroImageFit || "cover",
      overviewImage: sp?.overviewImage || "",
      companyLogoUrl: extracted.companyLogoUrl || "",
      gmbGoogleIconUrl: extracted.gmbGoogleIconUrl || "",
      gmbStarIconUrl: extracted.gmbStarIconUrl || "",
      locationMapUrl: extracted.locationMapUrl || "",
      floorPlans: sp?.floorPlans?.length ? sp.floorPlans : extracted.floorPlans || [],
      videoSection: sp?.videos?.find((video) => video.kind === "testimonial") || (extracted.videoSection?.kind === "testimonial" ? extracted.videoSection : { enabled: false, videoUrl: "", thumbnailUrl: "" }),
      gmbReviews: extracted.gmbReviews || { enabled: false, googleIconUrl: "", starIconUrl: "", reviews: [] },
      locationImage: sp?.locationImage || "",
      locationMapEmbed: sp?.locationMapEmbed || "",
      locationDestinations: sp?.locationDestinations || [],
      nearbyLandmarks: sp?.nearbyLandmarks?.length ? sp.nearbyLandmarks : sp?.locationDestinations || [],
      schools: sp?.schools || [],
      hospitals: sp?.hospitals || [],
      metroRoadConnectivity: sp?.metroRoadConnectivity || [],
      airportRailwayDistances: sp?.airportRailwayDistances || [],
      businessHubs: sp?.businessHubs || [],
      shoppingCentres: sp?.shoppingCentres || [],
      walkthroughVideoId: sp?.videos?.find((video) => video.kind === "walkthrough")?.videoUrl || sp?.walkthroughVideoId || (extracted.videoSection?.kind !== "testimonial" ? extracted.videoSection?.videoUrl : "") || "",
      walkthroughThumbnailUrl: sp?.videos?.find((video) => video.kind === "walkthrough")?.thumbnailUrl || (extracted.videoSection?.kind !== "testimonial" ? extracted.videoSection?.thumbnailUrl : "") || "",
      galleryImages: sp?.galleryImages || [],
      constructionUpdates: sp?.constructionUpdates?.length ? sp.constructionUpdates : extracted.constructionUpdates || [],
      brochureUrl: sp?.brochureUrl || "",
      reraNumber: sp?.reraNumber || "",
      specificationImage: sp?.specificationImage || "",
      faqs: sp?.faqs || [],
      relatedProjectSlugs: sp?.relatedProjectSlugs || [],
      ctaLabels: sp?.ctaLabels || { brochure: "Download Brochure", visit: "Schedule a Site Visit" },
      ogImage: sp?.ogImage || "",
      metaTitle: sp?.metaTitle || "",
      metaDescription: sp?.metaDescription || "",
      isPublished: sp?.isPublished ?? true,
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm(emptyProject);
    setOverviewText("");
    setEditorTab("overview");
    setEditorOpen(false);
  };

  const save = async (event) => {
    event.preventDefault();
    const missingField = [
      ["overview", "project title", form.title?.trim()],
      ["overview", "project tag", form.tag?.trim()],
      ["overview", "project location", form.location?.trim()],
    ].find(([, , value]) => !value);
    if (missingField) {
      setEditorTab(missingField[0]);
      alert(`Please complete the ${missingField[1]} before saving.`);
      return;
    }
    const desktopHeroVideo = form.heroDesktopVideoUrl.trim();
    const mobileHeroVideo = form.heroMobileVideoUrl.trim();
    if ([desktopHeroVideo, mobileHeroVideo].some((url) => url && !heroYouTubeId(url))) {
      setEditorTab("media");
      alert("Enter a valid YouTube video link for each hero video, or leave the field blank.");
      return;
    }
    setUpdating(true);
    try {
      const overviewHtml = normalizeRichTextHtml(overviewText);
      const paragraphs = overviewHtml ? [overviewHtml] : [];
      const richDescription = normalizeRichTextHtml(form.description);
      const plainDescription = plainTextFromRichText(richDescription);
      const vidUrl = (form.videoSection?.videoUrl || "").trim();
      const walkthroughUrl = (form.walkthroughVideoId || "").trim();
      const walkthroughVideo = walkthroughUrl ? { kind: "walkthrough", title: "Project Walkthrough", videoUrl: walkthroughUrl, thumbnailUrl: form.walkthroughThumbnailUrl || "" } : null;
      const videoSectionPayload = {
        kind: "testimonial",
        enabled: Boolean(form.videoSection?.enabled && vidUrl),
        title: form.videoSection?.title || "Video Testimonial",
        videoUrl: vidUrl,
        thumbnailUrl: form.videoSection?.thumbnailUrl || ""
      };
      const specsWithCustom = [
        ...(form.specifications || []),
        { title: "__hero_mobile_url__", desc: form.heroMobileUrl || "" },
        ...(desktopHeroVideo || mobileHeroVideo ? [{
          title: "__hero_media__",
          desc: JSON.stringify({ type: "youtube_video", url: desktopHeroVideo, mobileUrl: mobileHeroVideo }),
        }] : []),
        { title: "__company_logo_url__", desc: form.companyLogoUrl || "" },
        { title: "__gmb_google_icon_url__", desc: form.gmbGoogleIconUrl || "" },
        { title: "__gmb_star_icon_url__", desc: form.gmbStarIconUrl || "" },
        { title: "__location_map_url__", desc: "" },
        { title: "__floor_plans__", desc: JSON.stringify(form.floorPlans || []) },
        { title: "__video_section__", desc: JSON.stringify(videoSectionPayload) },
        { title: "__gmb_reviews__", desc: JSON.stringify(form.gmbReviews || { enabled: false, googleIconUrl: "", starIconUrl: "", reviews: [] }) },
      ];
      const subpagePayload = (projectId) => ({
        project_id: projectId,
        heroTitle: form.heroTitle || form.title,
        heroTagline: form.heroTagline || form.tag || plainDescription,
        heroLogo: form.heroLogo || form.companyLogoUrl || "assets/logo-h.webp",
        heroBg: form.heroBg || form.image_url,
        heroMobileUrl: form.heroMobileUrl || "",
        heroImagePosition: form.heroImagePosition || "center center",
        heroImageFit: form.heroImageFit || "cover",
        overviewImage: form.overviewImage || "",
        overviewParagraphs: paragraphs.length ? paragraphs : [richDescription].filter(Boolean),
        overviewHighlights: withOverviewHighlightIcons(form.overviewHighlights),
        amenities: form.amenities,
        specifications: specsWithCustom,
        specificationImage: form.specificationImage || "",
        floorPlans: form.floorPlans || [],
        locationImage: form.locationImage,
        locationMapEmbed: form.locationMapEmbed,
        locationDestinations: form.nearbyLandmarks || [],
        nearbyLandmarks: form.nearbyLandmarks || [],
        schools: form.schools || [],
        hospitals: form.hospitals || [],
        metroRoadConnectivity: form.metroRoadConnectivity || [],
        airportRailwayDistances: form.airportRailwayDistances || [],
        businessHubs: form.businessHubs || [],
        shoppingCentres: form.shoppingCentres || [],
        walkthroughVideoId: walkthroughUrl,
        videos: [walkthroughVideo, videoSectionPayload.enabled ? videoSectionPayload : null].filter(Boolean),
        galleryImages: form.galleryImages,
        constructionUpdates: form.constructionUpdates,
        brochureUrl: form.brochureUrl || "",
        reraNumber: form.reraNumber || "",
        faqs: form.faqs || [],
        relatedProjectSlugs: form.relatedProjectSlugs || [],
        ctaLabels: form.ctaLabels || { brochure: "Download Brochure", visit: "Schedule a Site Visit" },
        ogImage: form.ogImage || form.heroBg || form.image_url || "",
        metaTitle: form.metaTitle || `${form.title} | Ruchi Realty`,
        metaDescription: form.metaDescription || plainDescription,
        isPublished: form.isPublished !== false,
      });
      const projectRecord = { ...form, slug: form.slug.trim(), description: richDescription };
      if (editingId) {
        const { error: updateError } = await window.RuchiBackend.projects.updateProject(editingId, projectRecord);
        if (updateError) throw updateError;
        const { error: subpageError } = await window.RuchiBackend.projectSubpages.upsert(subpagePayload(editingId));
        if (subpageError) throw subpageError;
      } else {
        const { data: created, error: createError } = await window.RuchiBackend.projects.createProject(projectRecord);
        if (createError) throw createError;
        if (!created?.id) throw new Error("Project was not returned after saving.");
        const { error: subpageError } = await window.RuchiBackend.projectSubpages.upsert(subpagePayload(created.id));
        if (subpageError) throw subpageError;
      }
      showAdminToast(editingId ? "Project updated" : "Project created", `${form.title || "Project"} was saved successfully.`);
      reset();
      load();
    } catch (e) {
      alert("Failed to save: " + e.message);
    } finally {
      setUpdating(false);
    }
  };

  const remove = async (id) => {
    const project = projects.find((item) => item.id === id) || {};
    if (!confirm(`Delete ${project.title || "this project"} and its uploaded project assets permanently?`)) return;
    try {
      const { data: sp, error: lookupError } = await window.RuchiBackend.projectSubpages.getByProjectId(id);
      if (lookupError) throw lookupError;
      const { error: subpageError } = await window.RuchiBackend.projectSubpages.delete(id);
      if (subpageError) throw subpageError;
      const { error: projectError } = await window.RuchiBackend.projects.deleteProject(id);
      if (projectError) throw projectError;
      await Promise.all(collectProjectAssetUrls(project, sp).map((url) => deleteUploadedAsset(url)));
      showAdminToast("Project deleted", `${project.title || "The project"} and its managed assets were removed.`);
      if (editingId === id) reset();
      load();
    } catch (error) {
      alert(`Failed to delete project: ${error.message}`);
    }
  };

  const duplicateProject = async (project) => {
    const { data: created, error } = await window.RuchiBackend.projects.createProject({
      ...project,
      title: `${project.title} Copy`,
      slug: `${project.slug || "project"}-copy-${Date.now().toString().slice(-6)}`,
      featured: false,
      feature_order: "",
    });
    if (error) return alert(`Could not duplicate project: ${error.message}`);
    if (!created?.id) return alert("Could not duplicate project: the new project was not returned.");
    const { data: subpage } = await window.RuchiBackend.projectSubpages.getByProjectId(project.id);
    if (subpage) {
      const { error: subpageError } = await window.RuchiBackend.projectSubpages.upsert({ ...subpage, project_id: created.id, isPublished: false });
      if (subpageError) return alert(`Project copied, but its detail page could not be copied: ${subpageError.message}`);
    }
    showAdminToast("Project duplicated", "A new copy is ready to review.");
    load();
  };

  const projectLocations = [...new Set(projects.map((project) => project.location).filter(Boolean))].sort();
  const filteredProjects = projects.filter((project) => {
    const haystack = `${project.title} ${project.location} ${project.type} ${project.status}`.toLowerCase();
    return haystack.includes(query.toLowerCase())
      && (statusFilter === "All" || project.status === statusFilter)
      && (typeFilter === "All" || project.type === typeFilter)
      && (locationFilter === "All" || project.location === locationFilter)
      && (featuredFilter === "All" || Boolean(project.featured) === (featuredFilter === "Featured"));
  }).sort((a, b) => {
    if (projectSort === "name") return String(a.title || "").localeCompare(String(b.title || ""));
    if (projectSort === "order") return Number(a.sort_order ?? 9999) - Number(b.sort_order ?? 9999);
    return new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0);
  });
  const projectsPerPage = editorOpen ? 2 : 9;
  const projectPageCount = Math.max(1, Math.ceil(filteredProjects.length / projectsPerPage));
  const safeProjectPage = Math.min(projectPage, projectPageCount);
  const pagedProjects = filteredProjects.slice((safeProjectPage - 1) * projectsPerPage, safeProjectPage * projectsPerPage);

  useEffect(() => { setProjectPage(1); }, [query, statusFilter, typeFilter, locationFilter, featuredFilter, projectSort, editorOpen]);

  useEffect(() => {
    const container = document.querySelector(".admin-project-editor-content");
    if (!container) return;
    const details = container.querySelector(":scope > .admin-details");
    Array.from(container.children).forEach((child) => {
      child.hidden = editorTab === "overview" ? child === details : child !== details;
    });
    if (!details || editorTab === "overview") return;
    details.open = true;
    const summary = details.querySelector(":scope > summary");
    if (summary) summary.hidden = true;
    const body = details.querySelector(":scope > div");
    if (!body) return;
    const sectionFor = (heading) => {
      const value = heading.toLowerCase();
      if (value.includes("floor plan")) return "floorplans";
      if (["hero", "gallery", "construction updates", "brochure"].some((item) => value.includes(item))) return "media";
      if (["overview", "amenities", "specifications", "faq"].some((item) => value.includes(item))) return "content";
      if (value.includes("location")) return "location";
      if (["walkthrough", "video / testimonial", "gmb reviews"].some((item) => value.includes(item))) return "reviews";
      if (value.includes("seo")) return "seo";
      return "content";
    };
    let currentSection = "content";
    Array.from(body.children).forEach((child) => {
      if (child.tagName === "H3") currentSection = sectionFor(child.textContent || "");
      child.hidden = currentSection !== editorTab;
    });
  }, [editorTab, editingId, editorOpen]);

  return (
    <section className={`admin-projects-page${editorOpen ? " is-editing" : ""}`}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      {updating && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(35, 31, 32, 0.7)",
          zIndex: 9999,
          display: "grid",
          placeItems: "center",
          color: "#fff",
          backdropFilter: "blur(4px)"
        }}>
          <div style={{
            background: "#fff",
            color: "var(--rr-ink)",
            padding: "32px 48px",
            borderRadius: "8px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px"
          }}>
            <div style={{
              width: "40px",
              height: "40px",
              border: "3px solid rgba(46,49,146,0.1)",
              borderTopColor: "var(--rr-indigo)",
              borderRadius: "50%",
              animation: "spin 1s linear infinite"
            }} />
            <strong style={{ fontSize: "16px" }}>Updating Project...</strong>
            <span style={{ fontSize: "13px", opacity: 0.6 }}>Saving changes to Supabase database</span>
          </div>
        </div>
      )}
      <div className="admin-collection-head"><div><span className="admin-section-kicker">Website portfolio</span><h2>Projects</h2><p>Manage all residential and commercial projects.</p></div><button type="button" className="admin-primary" onClick={() => { setEditingId(null); setForm(emptyProject); setOverviewText(""); setEditorTab("overview"); setEditorOpen(true); }}>+ Add project</button></div>
      <div className="admin-projects-layout">
      {editorOpen ? <form className="admin-panel admin-project-editor" onSubmit={save} noValidate style={{ maxWidth: "100%", overflowX: "hidden" }}>
        <div className="admin-panel__head">
          <div><span className="admin-section-kicker">Project editor</span><h2>{editingId ? form.title || "Update project" : "Create project"}</h2></div>
          <div className="admin-header-actions">
            {editingId ? <button type="button" className="admin-text-btn" onClick={reset}>Cancel edit</button> : null}
            <button className="admin-primary" type="submit" disabled={updating}>{updating ? "Saving…" : "Save"}</button>
          </div>
        </div>
        <div className="admin-editor-tabs admin-project-editor-tabs" role="tablist" aria-label="Project editor sections">
          {PROJECT_EDITOR_TABS.map(([id, label], index) => <button type="button" role="tab" aria-selected={editorTab === id} className={editorTab === id ? "is-active" : ""} key={id} onClick={() => setEditorTab(id)}><span>{String(index + 1).padStart(2, "0")}</span><b>{label}</b></button>)}
        </div>
        <div className="admin-editor-actions admin-editor-actions--top">
          <span>{editingId ? `Save details for "${form.title || "Project"}" (${PROJECT_EDITOR_TABS.find(([id]) => id === editorTab)?.[1] || "Overview"})` : "Save new project details"}</span>
          <button className="admin-primary" type="submit" disabled={updating}>{updating ? "Saving…" : "Save"}</button>
        </div>
        <div className={`admin-project-editor-content is-${editorTab}`}>
        <div className="admin-form-grid">
          <AdminField label="Title"><input required value={form.title} onChange={(event) => set("title", event.target.value)} /></AdminField>
          <AdminField label="Project page URL slug"><input value={form.slug} onChange={(event) => set("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="generated-from-title-and-location" /><small className="admin-field-hint">/projects/{form.slug || "generated-from-title-and-location"}</small></AdminField>
          <AdminField label="Tag"><input required value={form.tag} onChange={(event) => set("tag", event.target.value)} /></AdminField>
          <AdminField label="Location"><input required value={form.location} onChange={(event) => set("location", event.target.value)} /></AdminField>
          <AdminField label="Type">
            <select value={form.type} onChange={(event) => set("type", event.target.value)}>
              {["Residential", "Commercial"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </AdminField>
          <AdminField label="Status">
            <select value={form.status} onChange={(event) => set("status", event.target.value)}>
              {["Ready to Move", "Ongoing", "Upcoming", "New Launch", "For Sale"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </AdminField>
          <AdminField label="Sort order"><input inputMode="numeric" pattern="[0-9]*" value={form.sort_order ?? ""} onChange={(event) => set("sort_order", event.target.value.replace(/[^0-9]/g, ""))} placeholder="Projects page order, lower first" /></AdminField>
          <AdminField label="Feature order"><input inputMode="numeric" pattern="[0-9]*" value={form.feature_order ?? ""} onChange={(event) => set("feature_order", event.target.value.replace(/[^0-9]/g, ""))} placeholder="Homepage featured order, lower first" /></AdminField>
        </div>
        <AdminImageUpload label="Project image" value={form.image_url} onChange={(value) => set("image_url", value)} />
        <AdminField label="Description"><RichTextEditor value={form.description} onChange={(value) => set("description", value)} placeholder="Write a short project summary..." minHeight={150} /><small className="admin-field-hint">Used for project search and fallback page descriptions. Edit the visible Overview section under Content.</small></AdminField>
        <label className="admin-check"><input type="checkbox" checked={form.featured} onChange={(event) => set("featured", event.target.checked)} /> Featured project</label>

        <details className="admin-details" open={!editingId} style={{ marginTop: "24px", width: "100%", maxWidth: "100%", overflow: "hidden" }}>
          <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: "14px", userSelect: "none" }}>Project subpage content</summary>
          <div style={{ marginTop: "16px", width: "100%", maxWidth: "100%", overflowX: "hidden" }}>
            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Hero</h3>
            <AdminField label="Hero title"><input value={form.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} /></AdminField>
            <AdminField label="Hero tagline"><input value={form.heroTagline} onChange={(e) => set("heroTagline", e.target.value)} /></AdminField>
            <AdminImageUpload label="Hero logo only" value={form.heroLogo} onChange={(v) => set("heroLogo", v)} />
            <AdminImageUpload label="Hero background landscape" value={form.heroBg} onChange={(v) => set("heroBg", v)} />
            <AdminImageUpload label="Optional mobile hero image" value={form.heroMobileUrl} onChange={(v) => set("heroMobileUrl", v)} />
            <AdminField label="Desktop hero YouTube URL"><input inputMode="url" value={form.heroDesktopVideoUrl} onChange={(e) => set("heroDesktopVideoUrl", e.target.value)} placeholder="https://www.youtube.com/watch?v=…" /><small className="admin-field-hint">Optional. Use a video with embedding enabled. It plays muted on page load.</small></AdminField>
            <AdminField label="Mobile hero YouTube URL"><input inputMode="url" value={form.heroMobileVideoUrl} onChange={(e) => set("heroMobileVideoUrl", e.target.value)} placeholder="https://youtu.be/…" /><small className="admin-field-hint">Optional. If blank, mobile uses the desktop video when available.</small></AdminField>
            <AdminField label="Hero image focal position"><input value={form.heroImagePosition} onChange={(e) => set("heroImagePosition", e.target.value)} placeholder="center center, 50% 30%, left center" /></AdminField>
            <AdminField label="Hero image fit"><select value={form.heroImageFit} onChange={(e) => set("heroImageFit", e.target.value)}><option value="cover">Cover — fill hero</option><option value="contain">Contain — preserve entire image</option></select></AdminField>

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Overview</h3>
            <AdminImageUpload label="Overview image" value={form.overviewImage} onChange={(value) => set("overviewImage", value)} />
            <AdminField label="Overview content"><RichTextEditor value={overviewText} onChange={setOverviewText} placeholder="Write the formatted project overview..." minHeight={260} /></AdminField>
            <KeyValueListEditor title="Overview Highlights" items={form.overviewHighlights.length ? form.overviewHighlights : DEFAULT_OVERVIEW_HIGHLIGHTS} onChange={(list) => set("overviewHighlights", withOverviewHighlightIcons(list))} keyPlaceholder="Highlight Label" valuePlaceholder="Highlight Description" />

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Amenities</h3>
            <AmenitiesListEditor items={form.amenities} onChange={(list) => set("amenities", list)} />

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Specifications / Landscape</h3>
            <KeyValueListEditor title="Specifications / Landscape" items={form.specifications} onChange={(list) => set("specifications", list)} keyPlaceholder="Specification Title" valuePlaceholder="Specification Details" keyProp="title" valueProp="desc" />
            <AdminImageUpload label="Optional shared specification image" value={form.specificationImage} onChange={(v) => set("specificationImage", v)} />
            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Floor Plans</h3>
            <FloorPlansEditor items={form.floorPlans} onChange={(list) => set("floorPlans", list)} />

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Location</h3>
            <AdminField label="Google Maps embed iframe URL"><input value={form.locationMapEmbed} onChange={(e) => set("locationMapEmbed", e.target.value)} placeholder="Paste Google Maps embed URL or iframe code only" /></AdminField>
            <AdminImageUpload label="Static location map (used when no Google Map embed is provided)" value={form.locationImage} onChange={(value) => set("locationImage", value)} />
            <p className="admin-field-hint" style={{ margin: "4px 0 16px" }}>Add a name and its distance or travel time. Empty groups remain hidden on the public project page.</p>
            <KeyValueListEditor title="Nearby landmarks" items={form.nearbyLandmarks} onChange={(list) => set("nearbyLandmarks", list)} keyPlaceholder="Landmark name" valuePlaceholder="Distance / time (e.g. 2.5 km)" keyProp="name" valueProp="distance" />
            <KeyValueListEditor title="Schools" items={form.schools} onChange={(list) => set("schools", list)} keyPlaceholder="School name" valuePlaceholder="Distance / time" keyProp="name" valueProp="distance" />
            <KeyValueListEditor title="Hospitals" items={form.hospitals} onChange={(list) => set("hospitals", list)} keyPlaceholder="Hospital name" valuePlaceholder="Distance / time" keyProp="name" valueProp="distance" />
            <KeyValueListEditor title="Metro / road connectivity" items={form.metroRoadConnectivity} onChange={(list) => set("metroRoadConnectivity", list)} keyPlaceholder="Metro station, road or junction" valuePlaceholder="Distance / travel time" keyProp="name" valueProp="distance" />
            <KeyValueListEditor title="Airport / railway distance" items={form.airportRailwayDistances} onChange={(list) => set("airportRailwayDistances", list)} keyPlaceholder="Airport or railway station" valuePlaceholder="Distance / travel time" keyProp="name" valueProp="distance" />
            <KeyValueListEditor title="Business hubs" items={form.businessHubs} onChange={(list) => set("businessHubs", list)} keyPlaceholder="Business or IT hub" valuePlaceholder="Distance / travel time" keyProp="name" valueProp="distance" />
            <KeyValueListEditor title="Shopping centres" items={form.shoppingCentres} onChange={(list) => set("shoppingCentres", list)} keyPlaceholder="Mall or shopping centre" valuePlaceholder="Distance / travel time" keyProp="name" valueProp="distance" />

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Walkthrough</h3>
            <AdminField label="Walkthrough YouTube URL (e.g. https://www.youtube.com/watch?v=...)">
              <input 
                type="text" 
                value={form.walkthroughVideoId ? (form.walkthroughVideoId.length === 11 ? `https://www.youtube.com/watch?v=${form.walkthroughVideoId}` : form.walkthroughVideoId) : ""} 
                onChange={(e) => {
                  const val = e.target.value;
                  const getYouTubeId = (url) => {
                    if (!url) return "";
                    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
                    const match = url.match(regExp);
                    return (match && match[2].length === 11) ? match[2] : url;
                  };
                  set("walkthroughVideoId", getYouTubeId(val));
                }}
                placeholder="Paste YouTube video link here"
              />
            </AdminField>
            <AdminField label="Walkthrough thumbnail URL"><input value={form.walkthroughThumbnailUrl || ""} onChange={(e) => set("walkthroughThumbnailUrl", e.target.value)} placeholder="Optional image URL; YouTube thumbnail is used automatically" /></AdminField>

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Video / Testimonial Section</h3>
            <label className="admin-check" style={{ margin: "12px 0" }}>
              <input type="checkbox" checked={form.videoSection?.enabled} onChange={(e) => set("videoSection", { ...form.videoSection, enabled: e.target.checked })} /> Enable Video / Testimonial Section
            </label>
            <AdminField label="Testimonial video URL"><input value={form.videoSection?.videoUrl || ""} onChange={(e) => set("videoSection", { ...form.videoSection, videoUrl: e.target.value })} placeholder="YouTube link or direct video file URL" /></AdminField>
            <AdminField label="Testimonial thumbnail URL"><input value={form.videoSection?.thumbnailUrl || ""} onChange={(e) => set("videoSection", { ...form.videoSection, thumbnailUrl: e.target.value })} placeholder="Optional image URL; YouTube thumbnail is used automatically" /></AdminField>

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>GMB Reviews Section</h3>
            <label className="admin-check" style={{ margin: "12px 0" }}>
              <input type="checkbox" checked={form.gmbReviews?.enabled} onChange={(e) => set("gmbReviews", { ...form.gmbReviews, enabled: e.target.checked })} /> Enable GMB Reviews Section
            </label>
            <AdminField label="Google Icon URL"><input value={form.gmbReviews?.googleIconUrl || ""} onChange={(e) => set("gmbReviews", { ...form.gmbReviews, googleIconUrl: e.target.value })} /></AdminField>
            <AdminField label="Star Icon URL"><input value={form.gmbReviews?.starIconUrl || ""} onChange={(e) => set("gmbReviews", { ...form.gmbReviews, starIconUrl: e.target.value })} /></AdminField>
            <ReviewsListEditor items={form.gmbReviews?.reviews} onChange={(list) => set("gmbReviews", { ...form.gmbReviews, reviews: list })} />

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Gallery</h3>
            <GalleryListEditor items={form.galleryImages} onChange={(list) => set("galleryImages", list)} />

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Construction Updates</h3>
            <GalleryListEditor items={form.constructionUpdates} onChange={(list) => set("constructionUpdates", list)} title="Construction Update Images" addLabel="+ Add Construction Image" uploadKind="construction update image" />

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>Brochure</h3>
            <AdminField label="Brochure URL"><input value={form.brochureUrl} onChange={(e) => set("brochureUrl", e.target.value)} placeholder="Optional. Leave blank to keep the brochure CTA and send users to enquiry." /></AdminField>
            <AdminField label="Brochure CTA label"><input value={form.ctaLabels?.brochure || ""} onChange={(e) => set("ctaLabels", { ...form.ctaLabels, brochure: e.target.value })} /></AdminField>
            <AdminField label="Enquiry / visit CTA label"><input value={form.ctaLabels?.visit || ""} onChange={(e) => set("ctaLabels", { ...form.ctaLabels, visit: e.target.value })} /></AdminField>

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>FAQ & Related Projects</h3>
            <AdminField label="RERA registration number"><input value={form.reraNumber} onChange={(e) => set("reraNumber", e.target.value)} placeholder="For example: WBRERA/P/NOR/2024/001080" /></AdminField>
            <KeyValueListEditor title="Project-specific Frequently Asked Questions" items={form.faqs} onChange={(list) => set("faqs", list)} keyPlaceholder="Question" valuePlaceholder="Answer" keyProp="question" valueProp="answer" />
            <AdminField label="Related projects">
              <select value="" onChange={(event) => { if (event.target.value) set("relatedProjectSlugs", [...new Set([...(form.relatedProjectSlugs || []), event.target.value])]); }}><option value="">Search or select a project</option>{projects.filter((project) => project.id !== editingId && !(form.relatedProjectSlugs || []).includes(project.slug)).map((project) => <option key={project.id} value={project.slug}>{project.title} · {project.location}</option>)}</select>
              {(form.relatedProjectSlugs || []).length ? <div className="admin-selected-projects">{form.relatedProjectSlugs.map((slug) => <button type="button" key={slug} onClick={() => set("relatedProjectSlugs", form.relatedProjectSlugs.filter((item) => item !== slug))}>{projects.find((project) => project.slug === slug)?.title || slug}<span aria-hidden="true">×</span></button>)}</div> : <small className="admin-field-hint">No related projects selected.</small>}
            </AdminField>

            <h3 style={{ margin: "20px 0 8px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>SEO</h3>
            <AdminField label="Meta title"><input value={form.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} /></AdminField>
            <AdminField label="Meta description"><textarea rows={2} value={form.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} /></AdminField>
            <AdminImageUpload label="Open Graph sharing image" value={form.ogImage} onChange={(v) => set("ogImage", v)} />

            <label className="admin-check" style={{ margin: "12px 0" }}>
              <input type="checkbox" checked={form.isPublished} onChange={(e) => set("isPublished", e.target.checked)} /> Subpage published
            </label>
          </div>
        </details>

        </div>
        <div className="admin-editor-actions"><span>{editingId ? "Changes update the existing project and its public subpage." : "Complete the project details, then create the new entry."}</span><button className="admin-primary" type="submit">{editingId ? "Save changes" : "Create project"}</button></div>
      </form> : null}

      <div className="admin-panel">
        <div className="admin-panel__head admin-project-list-head">
          <div><h2>Admin-added projects</h2><small>{filteredProjects.length ? `${(safeProjectPage - 1) * projectsPerPage + 1}-${Math.min(safeProjectPage * projectsPerPage, filteredProjects.length)} of ${filteredProjects.length}` : "No projects"}</small></div>
          <div className="admin-project-pagination" aria-label="Project pages">
            <button type="button" aria-label="Previous project page" disabled={safeProjectPage <= 1} onClick={() => setProjectPage((page) => Math.max(1, page - 1))}>{"\u2190"}</button>
            <span>{safeProjectPage} / {projectPageCount}</span>
            <button type="button" aria-label="Next project page" disabled={safeProjectPage >= projectPageCount} onClick={() => setProjectPage((page) => Math.min(projectPageCount, page + 1))}>{"\u2192"}</button>
          </div>
        </div>
        <div className="admin-project-filterbar" aria-label="Project filters">
          <label className="admin-project-filter admin-project-filter--search"><span>Search</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects..." /></label>
          <label className="admin-project-filter"><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {["All", "Ready to Move", "Ongoing", "Upcoming", "New Launch", "For Sale"].map((item) => <option value={item} key={item}>{item === "All" ? "All statuses" : item}</option>)}
          </select></label>
          <label className="admin-project-filter"><span>Type</span><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            <option value="All">All types</option><option>Residential</option><option>Commercial</option>
          </select></label>
          <label className="admin-project-filter"><span>Location</span><select value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)}>
            <option value="All">All locations</option>{projectLocations.map((item) => <option key={item}>{item}</option>)}
          </select></label>
          <label className="admin-project-filter"><span>Visibility</span><select value={featuredFilter} onChange={(event) => setFeaturedFilter(event.target.value)}>
            <option value="All">All projects</option><option value="Featured">Featured</option><option value="Standard">Not featured</option>
          </select></label>
          <label className="admin-project-filter"><span>Sort by</span><select value={projectSort} onChange={(event) => setProjectSort(event.target.value)}>
            <option value="updated">Recently updated</option><option value="name">Name A-Z</option><option value="order">Display order</option>
          </select></label>
        </div>
        <div className="admin-list">
          {pagedProjects.length ? pagedProjects.map((project) => (
            <article className="admin-row admin-row--media" key={project.id}>
              <img decoding="async" loading="lazy" className="admin-thumb" src={project.image_url || "assets/logo-mark.webp"} alt="" />
              <div>
                <strong>{project.title}</strong>
                <span>{project.location} · {project.type}</span>
                <div className="admin-card-meta">
                  <span className={`admin-status admin-status--${String(project.status || "").toLowerCase().replace(/\s+/g, "-")}`}><i />{project.status}</span>
                  {project.featured ? <span className="admin-featured-pill">Featured</span> : null}
                  {project.updated_at ? <small>Updated {new Date(project.updated_at).toLocaleDateString()}</small> : null}
                </div>
              </div>
              <div className="admin-actions">
                <button type="button" onClick={() => window.open(project.url || `/projects/${project.slug}`, "_blank", "noopener,noreferrer")}>View</button>
                <button type="button" onClick={() => edit(project)}>Edit</button>
                <button type="button" onClick={() => duplicateProject(project)}>Duplicate</button>
                <button type="button" onClick={() => remove(project.id)}>Delete</button>
              </div>
            </article>
          )) : <p className="admin-empty">No matching projects in Supabase yet.</p>}
        </div>
      </div>
      </div>
    </section>
  );
}

function leadVerificationStatus(lead = {}) {
  const status = String(lead.verification_status || "").trim().toLowerCase();
  return status === "verified" || Boolean(lead.verified_at) ? "verified" : "unverified";
}

function LeadsAdmin() {
  const [leads, setLeads] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [verificationFilter, setVerificationFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [leadSort, setLeadSort] = useState("newest");
  const [selectedLead, setSelectedLead] = useState(null);
  const load = async ({ silent = false } = {}) => {
    const { data, error } = await window.RuchiBackend.leads.getAllLeads();
    if (error) {
      if (!silent) showAdminToast("Leads could not refresh", error.message || "Check the admin connection and try again.");
      return;
    }
    const nextLeads = data || [];
    setLeads(nextLeads);
    setSelectedLead((current) => current ? nextLeads.find((lead) => lead.id === current.id) || null : null);
  };
  useEffect(() => {
    load();
    const refreshVisibleLeads = () => {
      if (document.visibilityState === "visible") load({ silent: true });
    };
    window.addEventListener("focus", refreshVisibleLeads);
    document.addEventListener("visibilitychange", refreshVisibleLeads);
    return () => {
      window.removeEventListener("focus", refreshVisibleLeads);
      document.removeEventListener("visibilitychange", refreshVisibleLeads);
    };
  }, []);

  const updateStatus = async (id, status) => {
    const { error } = await window.RuchiBackend.leads.updateLeadStatus(id, status);
    if (error) {
      showAdminToast("Lead status update failed", error.message);
      return false;
    }
    showAdminToast("Lead status updated", `The lead is now marked ${status}.`);
    load();
    return true;
  };
  const remove = async (id) => {
    if (!confirm("Delete this lead permanently?")) return;
    const { error } = await window.RuchiBackend.leads.deleteLead(id);
    if (error) return showAdminToast("Lead deletion failed", error.message);
    showAdminToast("Lead deleted", "The enquiry was removed from the website lead database.");
    setSelectedLead(null);
    load();
    return true;
  };
  const toggleVerification = async (lead) => {
    const isCurrentlyVerified = leadVerificationStatus(lead) === "verified";
    const nextStatus = isCurrentlyVerified ? "unverified" : "verified";
    const { error } = await window.RuchiBackend.leads.updateVerificationStatus(lead.id, nextStatus);
    if (error) {
      showAdminToast("Verification update failed", error.message || "Could not update lead verification.");
      return false;
    }
    showAdminToast(
      nextStatus === "verified" ? "Lead verified" : "Lead unverified",
      `The lead has been marked as ${nextStatus}.`
    );
    load();
    return true;
  };

  const filteredLeads = leads.filter((lead) => {
    const haystack = `${lead.name} ${lead.phone} ${lead.email} ${lead.interest} ${lead.city} ${lead.source}`.toLowerCase();
    const cutoff = dateFilter === "All" ? 0 : Date.now() - Number(dateFilter) * 86400000;
    return haystack.includes(query.toLowerCase())
      && (statusFilter === "All" || lead.status === statusFilter)
      && (verificationFilter === "All" || leadVerificationStatus(lead) === verificationFilter)
      && (sourceFilter === "All" || lead.source === sourceFilter)
      && (!cutoff || new Date(lead.created_at || 0).getTime() >= cutoff);
  }).sort((a, b) => leadSort === "oldest" ? new Date(a.created_at || 0) - new Date(b.created_at || 0) : new Date(b.created_at || 0) - new Date(a.created_at || 0));

  const leadStatuses = ["new", "contacted", "qualified", "lost", "closed"];
  const leadSources = [...new Set(leads.map((lead) => lead.source).filter(Boolean))].sort();
  const verifiedCount = leads.filter((lead) => leadVerificationStatus(lead) === "verified").length;
  const unverifiedCount = leads.length - verifiedCount;

  return (
    <section className="admin-crm-page">
      <div className="admin-collection-head"><div><span className="admin-section-kicker">Website lead database</span><h2>Leads</h2><p>Verified leads are sent to the CRM. Unverified enquiries remain here for manual follow-up and export.</p></div><span className="admin-record-total">{leads.length} total leads</span></div>
      <div className="admin-pipeline-stats">{[["All leads", leads.length, "All"], ["Verified", verifiedCount, "verified"], ["Unverified", unverifiedCount, "unverified"]].map(([label, value, filter]) => <button type="button" className={verificationFilter === filter ? "is-active" : ""} key={label} onClick={() => setVerificationFilter(filter)}><span>{label}</span><strong>{value}</strong></button>)}</div>
      <div className="admin-panel admin-data-panel">
      <div className="admin-panel__head">
        <div><span className="admin-section-kicker">Lead directory</span><h2>All enquiries</h2></div>
        <span className="admin-count">{filteredLeads.length}</span>
      </div>
      <div className="admin-toolbar">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search leads" />
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          {["All", "new", "contacted", "qualified", "lost", "closed"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Verification status" value={verificationFilter} onChange={(event) => setVerificationFilter(event.target.value)}><option value="All">All verification</option><option value="verified">Verified</option><option value="unverified">Unverified</option></select>
        <select aria-label="Lead source" value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}><option value="All">All sources</option>{leadSources.map((source) => <option key={source}>{source}</option>)}</select>
        <select aria-label="Lead date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}><option value="All">Any date</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select>
        <select aria-label="Sort leads" value={leadSort} onChange={(event) => setLeadSort(event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
        <button type="button" onClick={() => window.RuchiBackend.leads.downloadCSV(filteredLeads)}>Download CSV</button>
      </div>
      <div className="admin-list">
        {filteredLeads.length ? filteredLeads.map((lead) => (
          <article className="admin-row admin-row--lead admin-lead-card" key={lead.id}>
            <div className="admin-lead-card__main">
              <header className="admin-lead-card__header">
                <span className="admin-lead-avatar" aria-hidden="true">{String(lead.name || "L").trim().slice(0, 1).toUpperCase()}</span>
                <div><strong>{lead.name || "Unnamed lead"}</strong><small>{lead.created_at ? new Date(lead.created_at).toLocaleString() : "Recently received"}</small></div>
                <div className="admin-lead-card__badges">
                  <span className={`admin-status admin-status--${lead.status || "new"}`}><i />{lead.status || "new"}</span>
                  <span className={`admin-app-status admin-app-status--${leadVerificationStatus(lead)}`}>{leadVerificationStatus(lead)}</span>
                </div>
              </header>
              <div className="admin-lead-card__details">
                <span><small>Phone</small>{lead.phone || "Not provided"}</span>
                <span><small>Email</small>{lead.email || "Not provided"}</span>
                <span><small>Interest</small>{lead.interest || "Not specified"}</span>
                <span><small>City</small>{lead.city || "Not specified"}</span>
                <span><small>Source</small>{lead.source || "Website"}</span>
                <span><small>CRM</small>{lead.crm_status || "not_sent"}</span>
              </div>
              {lead.notes ? <p className="admin-lead-card__notes">{lead.notes}</p> : null}
            </div>
            <div className="admin-actions admin-lead-card__actions">
              <button type="button" onClick={() => setSelectedLead(lead)}>View details</button>
              <button
                type="button"
                className={`admin-lead-verify-toggle ${leadVerificationStatus(lead) === "verified" ? "is-verified" : "is-unverified"}`}
                onClick={() => toggleVerification(lead)}
                title={leadVerificationStatus(lead) === "verified" ? "Click to mark as unverified" : "Click to mark as verified"}
              >
                {leadVerificationStatus(lead) === "verified" ? "✓ Verified" : "Verify Lead"}
              </button>
              <select aria-label={`Status for ${lead.name || "lead"}`} value={lead.status || "new"} onChange={(event) => updateStatus(lead.id, event.target.value)}>
                {["new", "contacted", "qualified", "lost", "closed"].map((item) => <option key={item}>{item}</option>)}
              </select>
              <button type="button" onClick={() => remove(lead.id)}>Delete</button>
            </div>
          </article>
        )) : <div className="admin-empty-state"><h3>No matching leads</h3><p>New website enquiries will appear here. Adjust the search or status filter to see other records.</p><a href="/#contact" target="_blank" rel="noreferrer">View website form</a></div>}
      </div>
      </div>
      {selectedLead ? <div className="admin-drawer-layer" role="dialog" aria-modal="true" aria-label={`Lead details for ${selectedLead.name}`}><button className="admin-drawer-scrim" type="button" aria-label="Close lead details" onClick={() => setSelectedLead(null)} /><aside className="admin-drawer"><header><div><span>Lead details</span><h2>{selectedLead.name}</h2></div><button type="button" onClick={() => setSelectedLead(null)} aria-label="Close">×</button></header><div className="admin-drawer__body"><span className={`admin-app-status admin-app-status--${selectedLead.status}`}>{selectedLead.status}</span> <span className={`admin-app-status admin-app-status--${leadVerificationStatus(selectedLead)}`}>{leadVerificationStatus(selectedLead)}</span><dl><div><dt>Email</dt><dd><a href={`mailto:${selectedLead.email}`}>{selectedLead.email || "Not provided"}</a></dd></div><div><dt>Phone</dt><dd><a href={`tel:${selectedLead.phone}`}>{selectedLead.phone || "Not provided"}</a></dd></div><div><dt>Project interest</dt><dd>{selectedLead.interest || "Not specified"}</dd></div><div><dt>City</dt><dd>{selectedLead.city || "Not specified"}</dd></div><div><dt>Verification</dt><dd>{leadVerificationStatus(selectedLead)}{selectedLead.verified_at ? ` on ${new Date(selectedLead.verified_at).toLocaleString()}` : ""}</dd></div><div><dt>CRM delivery</dt><dd>{selectedLead.crm_status || "not_sent"}{selectedLead.crm_error ? ` — ${selectedLead.crm_error}` : ""}</dd></div><div><dt>Source</dt><dd>{selectedLead.source || "Not specified"}</dd></div><div><dt>Received</dt><dd>{selectedLead.created_at ? new Date(selectedLead.created_at).toLocaleString() : "Not available"}</dd></div></dl>{selectedLead.notes ? <section><h3>Notes</h3><p>{selectedLead.notes}</p></section> : null}</div><footer><select value={selectedLead.status} onChange={async (event) => { const status = event.target.value; if (await updateStatus(selectedLead.id, status)) setSelectedLead((lead) => ({ ...lead, status })); }}>{leadStatuses.map((item) => <option key={item}>{item}</option>)}</select><button type="button" className={`admin-lead-verify-toggle ${leadVerificationStatus(selectedLead) === "verified" ? "is-verified" : "is-unverified"}`} onClick={async () => { if (!(await toggleVerification(selectedLead))) return; const nextVerStatus = leadVerificationStatus(selectedLead) === "verified" ? "unverified" : "verified"; setSelectedLead((lead) => ({ ...lead, verification_status: nextVerStatus, verified_at: nextVerStatus === "verified" ? new Date().toISOString() : null })); }}>{leadVerificationStatus(selectedLead) === "verified" ? "Mark unverified" : "Mark verified"}</button><button type="button" className="admin-danger" onClick={() => remove(selectedLead.id)}>Delete lead</button></footer></aside></div> : null}
    </section>
  );
}

function SettingsAdmin() {
  const [settings, setSettings] = useState(null);
  const [baseline, setBaseline] = useState(null);
  const [saved, setSaved] = useState(false);
  const [section, setSection] = useState("general");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    window.RuchiBackend.settings.getSettings().then(({ data }) => { setSettings(data); setBaseline(data); });
  }, []);

  const dirty = Boolean(settings && baseline && JSON.stringify(settings) !== JSON.stringify(baseline));
  useEffect(() => {
    const warn = (event) => { if (dirty) { event.preventDefault(); event.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!settings) return null;

  const set = (key, value) => {
    setSaved(false);
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await window.RuchiBackend.settings.updateSettings(settings);
      setSettings(data);
      setBaseline(data);
      setSaved(true);
      showAdminToast("Settings saved", "The current website contact and company details were updated.");
      window.setTimeout(() => setSaved(false), 3000);
    } finally { setSaving(false); }
  };

  return (
    <section className="admin-settings-page">
      <div className="admin-collection-head"><div><span className="admin-section-kicker">Website configuration</span><h2>Settings</h2><p>Maintain the public contact, social and location information already stored in Supabase.</p></div>{dirty ? <span className="admin-unsaved">Unsaved changes</span> : null}</div>
      <div className="admin-settings-layout">
        <nav aria-label="Settings sections">{[["general", "General"], ["social", "Social"], ["location", "Location"]].map(([id, label]) => <button type="button" className={section === id ? "is-active" : ""} key={id} onClick={() => setSection(id)}>{label}</button>)}</nav>
        <form className="admin-panel admin-settings-form" onSubmit={save}>
          <div className="admin-panel__head">
            <div><span className="admin-section-kicker">{section} settings</span><h2>{section === "general" ? "Contact and business" : section === "social" ? "Social profiles" : "Office location"}</h2></div>
            <div className="admin-header-actions">
              <button className="admin-primary" type="submit" disabled={!dirty || saving}>{saving ? "Saving…" : "Save"}</button>
            </div>
          </div>
          <div className="admin-editor-actions admin-editor-actions--top">
            <span>{dirty ? "Review and save your changes." : "All changes are saved."}</span>
            <button className="admin-primary" type="submit" disabled={!dirty || saving}>{saving ? "Saving…" : "Save"}</button>
          </div>
          {section === "general" ? <div className="admin-form-grid">
        {["siteName", "phone", "whatsapp", "email", "workingHours"].map((key) => (
          <AdminField key={key} label={key}>
            <input value={settings[key] || ""} onChange={(event) => set(key, event.target.value)} />
          </AdminField>
        ))}
          </div> : null}
          {section === "social" ? <div className="admin-form-grid">{["facebook", "instagram", "youtube", "linkedin"].map((key) => <AdminField key={key} label={key}><input type="url" value={settings[key] || ""} onChange={(event) => set(key, event.target.value)} /></AdminField>)}</div> : null}
          {section === "location" ? <div className="admin-settings-stack"><AdminField label="Address"><textarea rows={3} value={settings.address || ""} onChange={(event) => set("address", event.target.value)} /></AdminField><AdminField label="Map embed URL"><input value={settings.mapEmbedUrl || ""} onChange={(event) => set("mapEmbedUrl", event.target.value)} /></AdminField><AdminField label="Map link"><input value={settings.mapLink || ""} onChange={(event) => set("mapLink", event.target.value)} /></AdminField></div> : null}
          <div className="admin-settings-actions"><span>{dirty ? "Review and save your changes." : "All changes are saved."}</span><button className="admin-primary" type="submit" disabled={!dirty || saving}>{saving ? "Saving…" : "Save changes"}</button></div>
        </form>
      </div>
      {saved ? <div className="admin-toast" role="status"><strong>Changes saved</strong><span>Website settings were updated successfully.</span></div> : null}
    </section>
  );
}

function BlogsAdmin() {
  const [blogs, setBlogs] = useState([]);
  const [relatedProjects, setRelatedProjects] = useState([]);
  const [form, setForm] = useState(emptyBlog);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [updating, setUpdating] = useState(false);
  const [comments, setComments] = useState([]);
  const [subTab, setSubTab] = useState("posts");
  const [postFilter, setPostFilter] = useState("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState("content");

  const load = async () => {
    const { data } = await window.RuchiBackend.blogs.getAllBlogs();
    setBlogs(data || []);
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { window.RuchiBackend.projects.getAllProjects().then(({ data }) => setRelatedProjects(data || [])); }, []);
  const loadComments = async () => { const { data } = await window.RuchiBackend.blogs.getAllComments(); setComments(data || []); };
  useEffect(() => { loadComments(); }, []);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const reset = () => {
    setEditingId(null);
    setForm(emptyBlog);
    setEditorOpen(false);
    setEditorTab("content");
  };
  const save = async (event) => {
    event.preventDefault();
    const missingField = [
      ["content", "title", form.title?.trim()],
      ["content", "excerpt", form.excerpt?.trim()],
      ["content", "article content", plainTextFromRichText(form.content).trim()],
      ["media", "image alt text", form.image_alt?.trim()],
    ].find(([, , value]) => !value);
    if (missingField) {
      setEditorTab(missingField[0]);
      alert(`Please complete the ${missingField[1]} before saving.`);
      return;
    }
    if (form.image?.trim() && !/\.webp$/i.test(form.image.trim())) {
      setEditorTab("media");
      alert("Featured image URL must end in .webp. Use Upload file to convert a JPG or PNG automatically.");
      return;
    }
    setUpdating(true);
    try {
      const payload = { ...form, content: normalizeRichTextHtml(form.content), related_project_links: String(form.related_project_links || "").split(",").map((item) => item.trim()).filter(Boolean) };
      const result = editingId ? await window.RuchiBackend.blogs.updateBlog(editingId, payload) : await window.RuchiBackend.blogs.createBlog(payload);
      if (result.error) throw result.error;
      showAdminToast(editingId ? "Blog updated" : "Blog created", `${form.title || "The article"} was saved successfully.`);
      reset();
      load();
    } catch (e) {
      alert("Failed to save blog: " + e.message);
    } finally {
      setUpdating(false);
    }
  };
  const edit = (blog) => {
    setEditingId(blog.id);
    setEditorOpen(true);
    setEditorTab("content");
    
    // Smooth scroll to the form container
    const formElement = document.querySelector(".admin-grid form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    setForm({ ...emptyBlog, ...blog, tags: Array.isArray(blog.tags) ? blog.tags.join(", ") : blog.tags || "", related_project_links: Array.isArray(blog.related_project_links) ? blog.related_project_links.join(", ") : blog.related_project_links || "", published_at: blog.published_at ? blog.published_at.slice(0, 16) : "" });
  };
  const remove = async (id) => {
    if (!confirm("Delete this blog post permanently?")) return;
    const { error } = await window.RuchiBackend.blogs.deleteBlog(id);
    if (error) return showAdminToast("Blog deletion failed", error.message);
    showAdminToast("Blog deleted", "The article was removed from the content library.");
    if (editingId === id) reset();
    load();
  };

  const duplicateBlog = async (blog) => {
    const suffix = Date.now().toString().slice(-6);
    const { error } = await window.RuchiBackend.blogs.createBlog({
      ...blog,
      title: `${blog.title} Copy`,
      slug: `${blog.slug || "article"}-copy-${suffix}`,
      image: /\.webp$/i.test(String(blog.image || "").trim()) ? blog.image : "/assets/logo-h.webp",
      old_url: null,
      canonical_url: null,
      status: "draft",
      featured: false,
      published_at: new Date().toISOString(),
    });
    if (error) return alert(`Could not duplicate blog: ${error.message}`);
    showAdminToast("Blog duplicated", "A draft copy is ready for editing.");
    load();
  };

  const internalLinks = Array.isArray(form.internal_links) ? form.internal_links : [];
  const relatedLinks = String(form.related_project_links || "").split(",").map((item) => item.trim()).filter(Boolean);
  const addRelatedProject = (url) => {
    if (!url) return;
    const project = relatedProjects.find((item) => (item.url || `/projects/${item.slug}`) === url);
    setForm((current) => ({
      ...current,
      internal_links: current.internal_links?.some((item) => item.url === url) ? current.internal_links : [...(current.internal_links || []), { label: project?.title || "Related project", url }],
      related_project_links: [...new Set([...relatedLinks, url])].join(", "),
    }));
  };
  const removeRelatedProject = (url) => setForm((current) => ({ ...current, internal_links: (current.internal_links || []).filter((item) => item.url !== url), related_project_links: relatedLinks.filter((item) => item !== url).join(", ") }));

  const filteredBlogs = blogs.filter((blog) => {
    const matchesQuery = `${blog.title} ${blog.category} ${blog.author}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = postFilter === "all" || (postFilter === "featured" ? blog.featured : blog.status === postFilter);
    return matchesQuery && matchesFilter;
  });
  const moderate = async (id, status) => { const { error } = await window.RuchiBackend.blogs.updateCommentStatus(id, status); if (error) return showAdminToast("Comment update failed", error.message); showAdminToast("Comment updated", `The comment is now marked ${status}.`); loadComments(); };
  const removeComment = async (id) => { if (!confirm("Delete this comment permanently?")) return; const { error } = await window.RuchiBackend.blogs.deleteComment(id); if (error) return showAdminToast("Comment deletion failed", error.message); loadComments(); };

  useEffect(() => {
    const formElement = document.querySelector(".admin-blog-editor");
    if (!formElement) return;
    const sectionFor = (label) => {
      const value = label.toLowerCase();
      if (value.includes("image")) return value.includes("og") ? "social" : "media";
      if (value.includes("og ")) return "social";
      if (["status", "publish date", "reading time", "featured"].some((item) => value.includes(item))) return "publishing";
      if (["seo", "canonical"].some((item) => value.includes(item))) return "seo";
      return "content";
    };
    formElement.querySelectorAll(".admin-field").forEach((field) => {
      field.hidden = sectionFor(field.querySelector(":scope > span")?.textContent || "") !== editorTab;
    });
    formElement.querySelectorAll(":scope > .admin-uploader").forEach((uploader) => { uploader.hidden = editorTab !== "media"; });
    formElement.querySelectorAll(":scope > .admin-check").forEach((field) => { field.hidden = editorTab !== "publishing"; });
    formElement.querySelectorAll(":scope > .admin-list-editor").forEach((field) => { field.hidden = editorTab !== "content"; });
    formElement.querySelectorAll(":scope > .admin-form-grid").forEach((grid) => { grid.hidden = Array.from(grid.children).every((child) => child.hidden); });
  }, [editorTab, editorOpen]);

  return (
    <section className="admin-blogs-page">
      <div className="admin-collection-head"><div><span className="admin-section-kicker">Editorial CMS</span><h2>Blogs</h2><p>Create, publish and maintain website articles.</p></div><button type="button" className="admin-primary" onClick={() => { setEditingId(null); setForm(emptyBlog); setEditorOpen(true); setEditorTab("content"); setSubTab("posts"); }}>+ Add blog</button></div>
      <div className="admin-pipeline-stats admin-blog-stats">{[["All", blogs.length, "all"], ["Published", blogs.filter((blog) => blog.status === "published").length, "published"], ["Drafts", blogs.filter((blog) => blog.status === "draft").length, "draft"], ["Featured", blogs.filter((blog) => blog.featured).length, "featured"]].map(([label, value, filter]) => <button type="button" className={postFilter === filter ? "is-active" : ""} key={label} onClick={() => { setPostFilter(filter); setSubTab("posts"); }}><span>{label}</span><strong>{value}</strong></button>)}</div>
      <div className="admin-subtabs"><button type="button" className={subTab === "posts" ? "is-active" : ""} onClick={() => setSubTab("posts")}>Blog posts ({blogs.length})</button><button type="button" className={subTab === "comments" ? "is-active" : ""} onClick={() => setSubTab("comments")}>Comments ({comments.length})</button></div>
      {updating && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(35, 31, 32, 0.7)",
          zIndex: 9999,
          display: "grid",
          placeItems: "center",
          color: "#fff",
          backdropFilter: "blur(4px)"
        }}>
          <div style={{
            background: "#fff",
            color: "var(--rr-ink)",
            padding: "32px 48px",
            borderRadius: "8px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px"
          }}>
            <div style={{
              width: "40px",
              height: "40px",
              border: "3px solid rgba(46,49,146,0.1)",
              borderTopColor: "var(--rr-indigo)",
              borderRadius: "50%",
              animation: "spin 1s linear infinite"
            }} />
            <strong style={{ fontSize: "16px" }}>Updating Blog...</strong>
            <span style={{ fontSize: "13px", opacity: 0.6 }}>Saving changes to Supabase database</span>
          </div>
        </div>
      )}
      {subTab === "posts" ? <div className={`admin-blogs-layout${editorOpen ? " is-editing" : ""}`}>{editorOpen ? <form className="admin-panel admin-blog-editor" onSubmit={save} noValidate>
        <div className="admin-panel__head">
          <div><span className="admin-section-kicker">Blog editor</span><h2>{editingId ? form.title || "Update blog" : "Create blog"}</h2></div>
          <div className="admin-header-actions">
            {editingId ? <button type="button" className="admin-text-btn" onClick={reset}>Cancel edit</button> : null}
            <button className="admin-primary" type="submit" disabled={updating}>{updating ? "Saving…" : "Save"}</button>
          </div>
        </div>
        <div className="admin-editor-tabs" role="tablist" aria-label="Blog editor sections">{BLOG_EDITOR_TABS.map(([id, label]) => <button type="button" role="tab" aria-selected={editorTab === id} className={editorTab === id ? "is-active" : ""} key={id} onClick={() => setEditorTab(id)}>{label}</button>)}</div>
        <div className="admin-editor-actions admin-editor-actions--top">
          <span>{editingId ? `Save details for "${form.title || "Blog post"}"` : "Save new blog post"}</span>
          <button className="admin-primary" type="submit" disabled={updating}>{updating ? "Saving…" : "Save"}</button>
        </div>
        <div className="admin-form-grid">
          <AdminField label="Title"><input required value={form.title} onChange={(event) => set("title", event.target.value)} /></AdminField>
          <AdminField label="Category">
            <select value={form.category} onChange={(event) => set("category", event.target.value)}>
              {["News", "Buying Guide", "Market Trends", "Investment"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </AdminField>
          <AdminField label="Author"><input value={form.author} onChange={(event) => set("author", event.target.value)} /></AdminField>
          <AdminField label="Slug"><input value={form.slug} onChange={(event) => set("slug", event.target.value)} placeholder="generated-from-title" /></AdminField>
          <AdminField label="Status"><select value={form.status} onChange={(event) => set("status", event.target.value)}><option value="draft">Draft</option><option value="published">Published</option><option value="unpublished">Unpublished</option></select></AdminField>
          <AdminField label="Publish date"><input type="datetime-local" value={form.published_at} onChange={(event) => set("published_at", event.target.value)} /></AdminField>
        </div>
        <AdminImageUpload label="Blog image" value={form.image} onChange={(value) => set("image", value)} />
        <AdminField label="Image alt text"><input required value={form.image_alt} onChange={(event) => set("image_alt", event.target.value)} /></AdminField>
        <AdminField label="Excerpt"><textarea required rows={3} value={form.excerpt} onChange={(event) => set("excerpt", event.target.value)} /></AdminField>
        <AdminField label="Content"><RichTextEditor required value={form.content} onChange={(value) => set("content", value)} placeholder="Write and format the full article..." minHeight={420} /></AdminField>
        <AdminField label="Tags, comma separated"><input value={form.tags} onChange={(event) => set("tags", event.target.value)} /></AdminField>
        <div className="admin-form-grid"><AdminField label="SEO title"><input maxLength="70" value={form.seo_title} onChange={(event) => set("seo_title", event.target.value)} /></AdminField><AdminField label="Canonical URL"><input type="url" value={form.canonical_url} onChange={(event) => set("canonical_url", event.target.value)} /></AdminField><AdminField label="Reading time (minutes)"><input type="number" min="1" value={form.reading_time_minutes} onChange={(event) => set("reading_time_minutes", event.target.value)} /></AdminField></div>
        <AdminField label="SEO description"><textarea maxLength="170" rows={3} value={form.seo_description} onChange={(event) => set("seo_description", event.target.value)} /></AdminField>
        <div className="admin-form-grid"><AdminField label="OG title"><input value={form.og_title} onChange={(event) => set("og_title", event.target.value)} /></AdminField><AdminField label="OG image URL"><input value={form.og_image_url} onChange={(event) => set("og_image_url", event.target.value)} /></AdminField></div>
        <AdminField label="OG description"><textarea rows={2} value={form.og_description} onChange={(event) => set("og_description", event.target.value)} /></AdminField>
        <KeyValueListEditor title="Internal hyperlinks" items={form.internal_links} onChange={(list) => set("internal_links", list)} keyPlaceholder="Link label" valuePlaceholder="Internal path, e.g. /projects/one-victoria-new-town" keyProp="label" valueProp="url" />
        <AdminField label="Related projects">
          <select value="" onChange={(event) => addRelatedProject(event.target.value)}><option value="">Search or select a project</option>{relatedProjects.filter((project) => !internalLinks.some((link) => link.url === (project.url || `/projects/${project.slug}`))).map((project) => <option key={project.id} value={project.url || `/projects/${project.slug}`}>{project.title} · {project.location}</option>)}</select>
          {internalLinks.length ? <div className="admin-selected-projects">{internalLinks.filter((link) => String(link.url || "").startsWith("/projects/")).map((link) => <button type="button" key={`${link.label}-${link.url}`} onClick={() => removeRelatedProject(link.url)}>{link.label || link.url}<span aria-hidden="true">×</span></button>)}</div> : <small className="admin-field-hint">No related projects selected.</small>}
        </AdminField>
        <label className="admin-check"><input type="checkbox" checked={form.featured} onChange={(event) => set("featured", event.target.checked)} /> Featured article</label>
        <div className="admin-editor-actions"><span>{form.status === "published" ? "This article is set to publish on the website." : "This article is not publicly published."}</span><button className="admin-primary" type="submit">{editingId ? "Save article" : "Create article"}</button></div>
      </form> : null}
      <div className="admin-panel">
        <div className="admin-panel__head">
          <h2>Blogs</h2>
          <span className="admin-count">{filteredBlogs.length}</span>
        </div>
        <div className="admin-toolbar">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search blogs" />
        </div>
        <div className="admin-list">
          {filteredBlogs.length ? filteredBlogs.map((blog) => (
            <article className="admin-row admin-row--media" key={blog.id}>
              <img decoding="async" loading="lazy" className="admin-thumb" src={blog.image || "assets/logo-mark.webp"} alt="" />
              <div>
                <strong>{blog.title}</strong>
                <span>{blog.category} · {blog.author}</span>
                <div className="admin-card-meta"><span className={`admin-status admin-status--${blog.status}`}><i />{blog.status}</span>{blog.featured ? <span className="admin-featured-pill">Featured</span> : null}{blog.published_at ? <small>{new Date(blog.published_at).toLocaleDateString()}</small> : null}</div>
              </div>
              <div className="admin-actions">
                {blog.slug ? <button type="button" onClick={() => window.open(`/blogs/${blog.slug}`, "_blank", "noopener,noreferrer")}>Preview</button> : null}
                <button type="button" onClick={() => edit(blog)}>Edit</button>
                <button type="button" onClick={() => duplicateBlog(blog)}>Duplicate</button>
                <button type="button" onClick={() => remove(blog.id)}>Delete</button>
              </div>
            </article>
          )) : <p className="admin-empty">No matching blogs yet.</p>}
        </div>
      </div></div> : <div className="admin-panel admin-comments"><div className="admin-panel__head"><h2>Comment moderation</h2><span className="admin-count">{comments.length}</span></div><div className="admin-list">{comments.map((item) => <article className="admin-comment" key={item.id}><div><strong>{item.name}</strong><span>{item.email} · {item.blogs?.title || "Blog"} · {new Date(item.created_at).toLocaleString()}</span><p>{item.comment}</p><em className={`comment-status comment-status--${item.status}`}>{item.status}</em></div><div className="admin-actions"><button type="button" onClick={() => moderate(item.id, "approved")}>Approve</button><button type="button" onClick={() => moderate(item.id, "rejected")}>Reject</button><button type="button" onClick={() => moderate(item.id, "spam")}>Spam</button><button type="button" onClick={() => removeComment(item.id)}>Delete</button></div></article>)}</div></div>}
    </section>
  );
}

function CareerCultureAdmin() {
  const [form, setForm] = useState(DEFAULT_CAREER_CULTURE);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    window.RuchiBackend.careers.getCulture().then(({ data, error }) => {
      if (data) setForm(data);
      if (error) setError(error.message);
      setLoading(false);
    });
  }, []);
  const set = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const blob = await compressAndConvertToWebP(file, 100);
      const image = new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, { type: "image/webp" });
      set("image_url", await window.RuchiBackend.uploadImage(image, "career-images"));
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  };
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await window.RuchiBackend.careers.saveCulture(form);
    setBusy(false);
    if (error) return setError(error.message);
    showAdminToast("Work culture updated", "Your changes are published on the Careers page.");
  };
  return <form className="admin-panel admin-job-editor" onSubmit={save}>
    <div className="admin-panel__head"><div><h2>Work culture</h2><p>Share your workplace, values and employee experience on the Careers page.</p></div><button className="admin-primary" disabled={loading || busy} type="submit">{busy ? "Working..." : "Publish changes"}</button></div>
    {error ? <p className="admin-error">{error}</p> : null}
    <fieldset disabled={loading || busy} className="admin-form-grid" style={{border: 0, padding: 0}}>
      <AdminField label="Heading"><input required value={form.heading} onChange={(event) => set("heading", event.target.value)} /></AdminField>
      <AdminField label="Culture description"><textarea required rows={5} value={form.description} onChange={(event) => set("description", event.target.value)} /></AdminField>
      <AdminField label="Culture quote"><textarea rows={3} value={form.quote} onChange={(event) => set("quote", event.target.value)} /></AdminField>
      <AdminField label="Culture photo"><img src={form.image_url || DEFAULT_CAREER_CULTURE.image_url} alt="Work culture preview" style={{width: "100%", maxWidth: 360, borderRadius: 8}} /><input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} /></AdminField>
    </fieldset>
  </form>;
}

function CareersAdmin() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [subTab, setSubTab] = useState("jobs");
  const [form, setForm] = useState(emptyJob);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [applicationQuery, setApplicationQuery] = useState("");
  const [applicationStatus, setApplicationStatus] = useState("All");
  const [applicationJob, setApplicationJob] = useState("All");
  const jobEditorRef = useRef(null);

  const loadJobs = async () => {
    const { data, error } = await window.RuchiBackend.careers.getAll();
    if (error) return showAdminToast("Could not load jobs", error.message, "error");
    setJobs(data || []);
  };
  const loadApplications = async () => {
    const { data, error } = await window.RuchiBackend.careerApplications.getAll();
    if (error) return showAdminToast("Could not load applications", error.message, "error");
    setApplications(data || []);
  };

  useEffect(() => { loadJobs(); loadApplications(); }, []);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const reset = () => {
    setEditingId(null);
    setForm(emptyJob);
    setEditorOpen(false);
  };
  const save = async (event) => {
    event.preventDefault();
    const { error } = editingId
      ? await window.RuchiBackend.careers.update(editingId, form)
      : await window.RuchiBackend.careers.create(form);
    if (error) return showAdminToast("Job save failed", error.message);
    showAdminToast(editingId ? "Job updated" : "Job created", `${form.title || "The position"} was saved successfully.`);
    reset();
    loadJobs();
  };
  const edit = (job) => {
    setEditingId(job.id);
    setEditorOpen(true);
    setForm({
      title: job.title || "",
      dept: job.dept || "",
      type: job.type || "Full-time",
      desc: job.desc || "",
      overview: job.overview || "",
      responsibilities: Array.isArray(job.responsibilities) ? job.responsibilities.join("\n") : "",
      requirements: Array.isArray(job.requirements) ? job.requirements.join("\n") : "",
      is_active: job.is_active !== false,
      sort_order: job.sort_order ?? "",
    });
    setTimeout(() => {
      jobEditorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };
  const remove = async (id) => {
    if (!confirm("Delete this job listing permanently?")) return;
    const { error } = await window.RuchiBackend.careers.remove(id);
    if (error) return showAdminToast("Job deletion failed", error.message);
    showAdminToast("Job deleted", "The career listing was removed.");
    if (editingId === id) reset();
    loadJobs();
  };
  const download = () => {
    window.RuchiBackend.careerApplications.downloadCSV(applications);
  };
  const openResume = async (url) => {
    const preview = window.open("about:blank", "_blank");
    if (!preview) return showAdminToast("Could not open resume", "Allow pop-ups and try again.", "error");
    preview.opener = null;
    const { data, error } = await window.RuchiBackend.careerApplications.resumeLink(url);
    if (error) {
      preview.close();
      return showAdminToast("Could not open resume", error.message, "error");
    }
    preview.location.replace(data);
  };

  const toggleActive = async (id, current) => {
    const job = jobs.find((j) => j.id === id);
    if (!job) return;
    const { error } = await window.RuchiBackend.careers.update(id, { ...job, is_active: !current });
    if (error) return showAdminToast("Job visibility update failed", error.message);
    loadJobs();
  };

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.dept} ${job.type}`.toLowerCase().includes(query.toLowerCase())
  );
  const filteredApplications = applications.filter((app) => {
    const matchesQuery = `${app.full_name} ${app.email} ${app.phone} ${app.city}`.toLowerCase().includes(applicationQuery.toLowerCase());
    return matchesQuery && (applicationStatus === "All" || app.status === applicationStatus) && (applicationJob === "All" || app.job_title === applicationJob);
  });

  return (
    <>
      <div className="admin-collection-head">
        <div>
          <span className="admin-section-kicker">Recruitment</span>
          <h2>Careers</h2>
          <p>Manage open positions and candidate applications.</p>
        </div>
        <button
          type="button"
          className="admin-primary"
          onClick={() => {
            setEditingId(null);
            setForm(emptyJob);
            setEditorOpen(true);
            setSubTab("jobs");
            setTimeout(() => {
              jobEditorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 60);
          }}
        >
          + Add job
        </button>
      </div>
      <div className="admin-pipeline-stats admin-career-stats">
        {[["Active jobs", jobs.filter((job) => job.is_active).length], ["Total applications", applications.length], ["New applications", applications.filter((app) => app.status === "new").length], ["Closed positions", jobs.filter((job) => !job.is_active).length]].map(([label, value]) => (
          <article key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="admin-careers-head">
        <div className="admin-subtabs admin-careers-subtabs">
          <button type="button" className={subTab === "jobs" ? "is-active" : ""} onClick={() => setSubTab("jobs")}>Job Listings</button>
          <button type="button" className={subTab === "applications" ? "is-active" : ""} onClick={() => setSubTab("applications")}>Applications ({applications.length})</button>
          <button type="button" className={subTab === "analytics" ? "is-active" : ""} onClick={() => setSubTab("analytics")}>Analytics</button>
          <button type="button" className={subTab === "culture" ? "is-active" : ""} onClick={() => setSubTab("culture")}>Work Culture</button>
        </div>
      </div>

      {subTab === "culture" ? <CareerCultureAdmin /> : subTab === "jobs" ? (
        <div className="admin-careers-jobs-layout">
          {editorOpen ? (
            <form ref={jobEditorRef} className="admin-panel admin-job-editor" onSubmit={save} noValidate>
              <div className="admin-panel__head">
                <div>
                  <span className="admin-section-kicker">Career editor</span>
                  <h2>{editingId ? form.title || "Update job" : "Add new job"}</h2>
                </div>
                <div className="admin-header-actions">
                  <button type="button" className="admin-text-btn" onClick={reset}>Close</button>
                  <button className="admin-primary" type="submit">{editingId ? "Save changes" : "Add job"}</button>
                </div>
              </div>
              <div className="admin-editor-actions admin-editor-actions--top">
                <span>{editingId ? `Save details for "${form.title || "Job listing"}"` : "Save new job listing"}</span>
                <div className="admin-header-actions">
                  <button type="button" className="admin-text-btn" onClick={reset}>Cancel</button>
                  <button className="admin-primary" type="submit">{editingId ? "Save changes" : "Add job"}</button>
                </div>
              </div>
              <div className="admin-form-grid">
                <AdminField label="Title *">
                  <input required value={form.title} onChange={(event) => set("title", event.target.value)} placeholder="e.g. Senior Project Manager" />
                </AdminField>
                <AdminField label="Department *">
                  <input required value={form.dept} onChange={(event) => set("dept", event.target.value)} placeholder="e.g. Construction & Engineering" />
                </AdminField>
                <AdminField label="Type">
                  <select value={form.type} onChange={(event) => set("type", event.target.value)}>
                    {JOB_TYPES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </AdminField>
                <AdminField label="Sort order">
                  <input type="number" value={form.sort_order} onChange={(event) => set("sort_order", event.target.value)} placeholder="0" />
                </AdminField>
              </div>
              <AdminField label="Short description *">
                <textarea required rows={2} value={form.desc} onChange={(event) => set("desc", event.target.value)} placeholder="Brief summary of the role shown in the job card" />
              </AdminField>
              <AdminField label="Overview">
                <textarea rows={3} value={form.overview} onChange={(event) => set("overview", event.target.value)} placeholder="Full role overview, department goals, and team introduction" />
              </AdminField>
              <AdminField label="Responsibilities (one per line)">
                <textarea rows={4} value={form.responsibilities} onChange={(event) => set("responsibilities", event.target.value)} placeholder="Lead on-site construction activities&#10;Manage contractor schedules&#10;Ensure safety compliance" />
              </AdminField>
              <AdminField label="Requirements (one per line)">
                <textarea rows={4} value={form.requirements} onChange={(event) => set("requirements", event.target.value)} placeholder="B.Tech in Civil Engineering&#10;5+ years experience in high-rise residential projects&#10;Strong communication skills" />
              </AdminField>
              <label className="admin-check">
                <input type="checkbox" checked={form.is_active} onChange={(event) => set("is_active", event.target.checked)} /> Active listing (visible to applicants)
              </label>
              <div className="admin-editor-actions">
                <button type="button" className="admin-text-btn" onClick={reset}>Cancel</button>
                <button className="admin-primary" type="submit">{editingId ? "Update job" : "Add job"}</button>
              </div>
            </form>
          ) : null}

          <div className="admin-panel">
            <div className="admin-panel__head">
              <h2>Job Listings</h2>
              <span className="admin-count">{filteredJobs.length}</span>
            </div>
            <div className="admin-toolbar">
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search jobs..." />
            </div>
            <div className="admin-list">
              {filteredJobs.length ? filteredJobs.map((job) => (
                <article className={`admin-row ${job.is_active ? "" : "admin-row--inactive"}`} key={job.id}>
                  <div>
                    <strong>{job.title}</strong>
                    <div className="admin-job-meta">
                      <span className="admin-job-dept">{job.dept}</span>
                      <span className="admin-job-type">{job.type}</span>
                      <span>{applications.filter((app) => app.job_title === job.title).length} applications</span>
                      {job.created_at ? <span>Created {new Date(job.created_at).toLocaleDateString()}</span> : null}
                      {!job.is_active ? <span className="admin-job-inactive">Inactive</span> : null}
                    </div>
                  </div>
                  <div className="admin-actions">
                    <button type="button" onClick={() => edit(job)}>Edit</button>
                    <button type="button" onClick={() => toggleActive(job.id, job.is_active)}>{job.is_active ? "Deactivate" : "Activate"}</button>
                    <button type="button" onClick={() => remove(job.id)}>Delete</button>
                  </div>
                </article>
              )) : <p className="admin-empty">No job listings yet.</p>}
            </div>
          </div>
        </div>
      ) : subTab === "applications" ? (
        <>
          <div className="admin-apps-toolbar">
            <div className="admin-apps-toolbar-left">
              <h3 style={{ margin: 0 }}>Applications</h3>
              <span className="admin-apps-count">{filteredApplications.length} application{filteredApplications.length !== 1 ? "s" : ""}</span>
            </div>
            <button type="button" className="admin-primary" onClick={download}>Download CSV</button>
          </div>
          <div className="admin-toolbar admin-app-filterbar"><input value={applicationQuery} onChange={(event) => setApplicationQuery(event.target.value)} placeholder="Search candidates..." /><select value={applicationStatus} onChange={(event) => setApplicationStatus(event.target.value)}><option value="All">All statuses</option>{["new", "contacted", "qualified", "lost", "closed"].map((item) => <option key={item}>{item}</option>)}</select><select value={applicationJob} onChange={(event) => setApplicationJob(event.target.value)}><option value="All">All positions</option>{[...new Set([...jobs.map((job) => job.title), ...applications.map((app) => app.job_title)].filter(Boolean))].map((title) => <option key={title}>{title}</option>)}</select></div>
          <div className="admin-list">
            {filteredApplications.length ? filteredApplications.map((app) => (
              <article className="admin-row admin-app-card" key={app.id}>
                <div className="admin-app-main">
                  <div className="admin-app-header">
                    <strong className="admin-app-name">{app.full_name}</strong>
                    <span className="admin-app-date">{app.created_at ? new Date(app.created_at).toLocaleString() : ""}</span>
                  </div>
                  <div className="admin-app-contact">
                    <span>{app.phone}</span>
                    <span>{app.email}</span>
                    {app.job_title ? <span className="admin-app-job">{app.job_title}</span> : null}
                    {app.city ? <span>{app.city}</span> : null}
                  </div>
                  {app.candidate_profile ? <div className="admin-app-section"><span className="admin-app-label">Profile</span><p>{app.candidate_profile}</p></div> : null}
                  {app.message ? <div className="admin-app-section"><span className="admin-app-label">Message</span><p className="admin-app-message">{app.message}</p></div> : null}
                  {app.resume_url ? (
                    <div className="admin-app-section">
                      <button type="button" onClick={() => openResume(app.resume_url)} className="admin-text-btn admin-app-resume">View Resume ({app.resume_name || "file"})</button>
                    </div>
                  ) : null}
                </div>
                <div className="admin-app-side">
                  <span className={`admin-app-status admin-app-status--${app.status}`}>{app.status}</span>
                  <button type="button" className="admin-text-btn" onClick={() => setSelectedApplication(app)}>View details</button>
                  <select value={app.status} onChange={async (event) => {
                    const { error } = await window.RuchiBackend.careerApplications.updateStatus(app.id, event.target.value);
                    if (error) return showAdminToast("Application update failed", error.message);
                    loadApplications();
                  }}>
                    {["new", "contacted", "qualified", "lost", "closed"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                </div>
              </article>
            )) : <p className="admin-empty">No career applications yet.</p>}
          </div>
        </>
      ) : <div className="admin-analytics-grid admin-career-analytics"><article className="admin-chart-card"><header><div><span>Application pipeline</span><h3>Status overview</h3></div></header><div className="admin-bars">{["new", "contacted", "qualified", "lost", "closed"].map((status) => { const value = applications.filter((app) => app.status === status).length; const max = Math.max(1, applications.length); return <div key={status}><span>{status}</span><div><i style={{ width: `${Math.max(4, value / max * 100)}%` }} /></div><strong>{value}</strong></div>; })}</div></article><article className="admin-chart-card"><header><div><span>Openings</span><h3>Applications by job</h3></div></header><div className="admin-bars">{jobs.map((job) => { const value = applications.filter((app) => app.job_title === job.title).length; const max = Math.max(1, applications.length); return <div key={job.id}><span>{job.title}</span><div><i style={{ width: `${Math.max(4, value / max * 100)}%` }} /></div><strong>{value}</strong></div>; })}</div></article></div>}
      {selectedApplication ? <div className="admin-drawer-layer" role="presentation">
        <button type="button" className="admin-drawer-scrim" aria-label="Close application details" onClick={() => setSelectedApplication(null)} />
        <aside className="admin-drawer" role="dialog" aria-modal="true" aria-labelledby="application-drawer-title">
          <header><div><span>Candidate application</span><h2 id="application-drawer-title">{selectedApplication.full_name}</h2></div><button type="button" aria-label="Close" onClick={() => setSelectedApplication(null)}>×</button></header>
          <div className="admin-drawer__body">
            <span className={`admin-status admin-status--${selectedApplication.status}`}><i />{selectedApplication.status}</span>
            <dl>
              <div><dt>Applied position</dt><dd>{selectedApplication.job_title || "General application"}</dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${selectedApplication.email}`}>{selectedApplication.email || "Not provided"}</a></dd></div>
              <div><dt>Phone</dt><dd><a href={`tel:${selectedApplication.phone}`}>{selectedApplication.phone || "Not provided"}</a></dd></div>
              {selectedApplication.city ? <div><dt>City</dt><dd>{selectedApplication.city}</dd></div> : null}
              <div><dt>Received</dt><dd>{selectedApplication.created_at ? new Date(selectedApplication.created_at).toLocaleString() : "Not available"}</dd></div>
            </dl>
            {selectedApplication.candidate_profile ? <section><h3>Candidate profile</h3><p>{selectedApplication.candidate_profile}</p></section> : null}
            {selectedApplication.message ? <section><h3>Message</h3><p>{selectedApplication.message}</p></section> : null}
            {selectedApplication.resume_url ? <button type="button" onClick={() => openResume(selectedApplication.resume_url)} className="admin-primary admin-drawer-resume">Open resume</button> : null}
          </div>
          <footer><span>Application status</span><select value={selectedApplication.status} onChange={async (event) => { const status = event.target.value; const { error } = await window.RuchiBackend.careerApplications.updateStatus(selectedApplication.id, status); if (error) return showAdminToast("Application update failed", error.message); setSelectedApplication((current) => ({ ...current, status })); loadApplications(); }}>{["new", "contacted", "qualified", "lost", "closed"].map((item) => <option key={item}>{item}</option>)}</select></footer>
        </aside>
      </div> : null}
    </>
  );
}

function TeamAdmin() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(emptyTeamMember);
  const [editingId, setEditingId] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const editorRef = useRef(null);

  const loadMembers = async () => {
    setLoading(true);
    setLoadError("");
    const result = await window.RuchiBackend.team.getAll();
    if (result?.error) {
      setLoadError(result.error.message || "Could not load team members. Run backend/sql/25_team_members.sql in Supabase first.");
      setMembers([]);
    } else {
      setMembers(result?.data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const reset = () => {
    setEditingId(null);
    setForm(emptyTeamMember);
    setEditorOpen(false);
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyTeamMember, sort_order: members.length });
    setEditorOpen(true);
    setTimeout(() => {
      editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const edit = (member) => {
    setEditingId(member.id);
    setForm({
      name: member.name || "",
      role: member.role || "",
      slug: member.slug || "",
      image_url: member.image_url || member.img || "",
      bio: member.bio || "",
      full_bio: member.full_bio || member.fullBio || "",
      is_visible: member.is_visible !== false,
      sort_order: member.sort_order ?? 0,
    });
    setEditorOpen(true);
    setTimeout(() => {
      editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.role.trim()) {
      return showAdminToast("Missing required fields", "Please enter both a name and role.", "error");
    }
    setSaving(true);
    const { error } = editingId
      ? await window.RuchiBackend.team.update(editingId, form)
      : await window.RuchiBackend.team.create(form);
    setSaving(false);
    if (error) return showAdminToast("Team member save failed", error.message, "error");
    showAdminToast(editingId ? "Team member updated" : "Team member added", `${form.name} is now saved for About.html#team.`);
    reset();
    loadMembers();
  };

  const toggleVisibility = async (member) => {
    const { error } = await window.RuchiBackend.team.update(member.id, {
      ...member,
      is_visible: !member.is_visible,
    });
    if (error) return showAdminToast("Visibility update failed", error.message, "error");
    showAdminToast(member.is_visible ? "Member hidden" : "Member visible", `${member.name} visibility updated.`);
    loadMembers();
  };

  const remove = async (member) => {
    if (!confirm(`Delete ${member.name} from About.html#team permanently?`)) return;
    const { error } = await window.RuchiBackend.team.remove(member.id);
    if (error) return showAdminToast("Delete failed", error.message, "error");
    await deleteUploadedAsset(member.image_url || member.img);
    showAdminToast("Team member deleted", `${member.name} was removed.`);
    if (editingId === member.id) reset();
    loadMembers();
  };

  const seedDefaults = async () => {
    setSaving(true);
    const { error } = await window.RuchiBackend.team.seedDefaults(DEFAULT_TEAM_MEMBERS);
    setSaving(false);
    if (error) return showAdminToast("Import failed", error.message, "error");
    showAdminToast("Current team imported", "Existing About.html#team profiles are ready to edit.");
    loadMembers();
  };

  const filteredMembers = members.filter((member) =>
    `${member.name} ${member.role} ${member.bio}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section className={`admin-projects-page${editorOpen ? " is-editing" : ""}`}>
      <div className="admin-collection-head">
        <div>
          <span className="admin-section-kicker">About page</span>
          <h2>Team Members</h2>
          <p>Update photos, bios, order, or add new leadership members for About.html#team.</p>
        </div>
        <div className="admin-header-actions">
          <button type="button" className="admin-secondary" onClick={() => window.open("/About.html#team", "_blank", "noopener,noreferrer")}>
            View About#team
          </button>
          <button type="button" className="admin-primary" onClick={openNew}>
            + Add team member
          </button>
        </div>
      </div>

      <div className="admin-pipeline-stats">
        {[
          ["Total members", members.length],
          ["Visible on About", members.filter((m) => m.is_visible !== false).length],
          ["Hidden", members.filter((m) => m.is_visible === false).length],
        ].map(([label, value]) => (
          <article key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>

      {loadError ? (
        <div className="admin-error-state">
          <strong>Team database table is not ready</strong>
          <p>{loadError} Run <code>backend/sql/25_team_members.sql</code> in the Supabase SQL Editor, then refresh.</p>
          <button type="button" onClick={loadMembers}>Retry</button>
        </div>
      ) : null}

      <div className="admin-projects-layout">
        {editorOpen ? (
          <form ref={editorRef} className="admin-panel admin-blog-editor" onSubmit={save} noValidate>
            <div className="admin-panel__head">
              <div>
                <span className="admin-section-kicker">Team editor</span>
                <h2>{editingId ? form.name || "Update team member" : "Add team member"}</h2>
              </div>
              <div className="admin-header-actions">
                <button type="button" className="admin-text-btn" onClick={reset}>Close</button>
                <button className="admin-primary" type="submit" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Save changes" : "Add member"}
                </button>
              </div>
            </div>
            <div className="admin-form-grid">
              <AdminField label="Full name *">
                <input required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Mr. Manish Shahra" />
              </AdminField>
              <AdminField label="Role / Designation *">
                <input required value={form.role} onChange={(e) => set("role", e.target.value)} placeholder="e.g. Managing Director" />
              </AdminField>
              <AdminField label="Display order">
                <input type="number" value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} placeholder="0" />
              </AdminField>
              <AdminField label="URL slug">
                <input value={form.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="auto-generated-from-name" />
              </AdminField>
            </div>
            <AdminImageUpload label="Team member photo" value={form.image_url} onChange={(val) => set("image_url", val)} />
            <AdminField label="Short bio (shown on team card) *">
              <textarea required rows={3} value={form.bio} onChange={(e) => set("bio", e.target.value)} placeholder="Short leadership summary displayed on the About page card." />
            </AdminField>
            <AdminField label="Full bio (shown in Read Full Bio modal)">
              <textarea rows={5} value={form.full_bio} onChange={(e) => set("full_bio", e.target.value)} placeholder="Detailed biography shown when a visitor clicks Read Full Bio." />
            </AdminField>
            <label className="admin-check">
              <input type="checkbox" checked={form.is_visible} onChange={(e) => set("is_visible", e.target.checked)} />
              Show on About.html#team
            </label>
            <div className="admin-editor-actions">
              <button type="button" className="admin-text-btn" onClick={reset}>Cancel</button>
              <button className="admin-primary" type="submit" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Save changes" : "Add member"}
              </button>
            </div>
          </form>
        ) : null}

        <div className="admin-panel">
          <div className="admin-panel__head">
            <h2>Team Profiles</h2>
            <div className="admin-header-actions">
              {!loading && !loadError && members.length === 0 ? (
                <button type="button" className="admin-secondary" onClick={seedDefaults} disabled={saving}>
                  Import current team
                </button>
              ) : null}
              <span className="admin-count">{filteredMembers.length}</span>
            </div>
          </div>
          <div className="admin-toolbar">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search team members by name or role..." />
          </div>
          <div className="admin-list">
            {loading ? (
              <p className="admin-empty">Loading team members...</p>
            ) : filteredMembers.length ? (
              filteredMembers.map((member) => (
                <article className={`admin-row admin-row--media${member.is_visible === false ? " admin-row--inactive" : ""}`} key={member.id}>
                  <img decoding="async" loading="lazy" className="admin-thumb" src={member.image_url || member.img || "/assets/logo-mark.webp"} alt={member.name} />
                  <div>
                    <strong>{member.name}</strong>
                    <span>{member.role}</span>
                    <div className="admin-card-meta">
                      <span className={`admin-status admin-status--${member.is_visible === false ? "upcoming" : "ready-to-move"}`}>
                        <i />{member.is_visible === false ? "Hidden" : "Visible"}
                      </span>
                      <small>Order #{member.sort_order ?? 0}</small>
                    </div>
                  </div>
                  <div className="admin-actions">
                    <button type="button" onClick={() => edit(member)}>Edit / Photo</button>
                    <button type="button" onClick={() => toggleVisibility(member)}>{member.is_visible === false ? "Show" : "Hide"}</button>
                    <button type="button" onClick={() => remove(member)}>Delete</button>
                  </div>
                </article>
              ))
            ) : (
              <p className="admin-empty">No team members found.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AdminPage({ hrPortal = false }) {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [requestedTab, setRequestedTab] = useState("dashboard");
  const careersOnly = hrPortal || user?.role === "hr";
  const tab = careersOnly ? "careers" : requestedTab;
  const setTab = (nextTab) => setRequestedTab(careersOnly ? "careers" : nextTab);
  useEffect(() => {
    document.body.classList.add("admin-body");
    return () => document.body.classList.remove("admin-body");
  }, []);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (!window.RuchiBackend?.auth?.verifyCurrentUser) {
        setCheckingSession(false);
        return;
      }
      const { data, error } = await window.RuchiBackend.auth.verifyCurrentUser();
      if (!active) return;
      setUser(error ? null : data);
      setCheckingSession(false);
    };
    verify();
    return () => { active = false; };
  }, []);

  if (checkingSession) return <main className="admin-login"><Head><title>{hrPortal ? "HR Login" : "Admin Login"} | Ruchi Realty</title><meta name="robots" content="noindex,nofollow" /></Head><div className="admin-login__box"><p className="admin-kicker">Secure staff login</p><h1>Checking session</h1></div></main>;
  if (!user) return <AdminLogin onLogin={setUser} hrPortal={hrPortal} />;

  const logout = async () => {
    await window.RuchiBackend.auth.logout();
    setUser(null);
    setRequestedTab("dashboard");
  };

  return (
    <AdminShell tab={tab} onTab={setTab} user={user} onLogout={logout} careersOnly={careersOnly}>
        <Head><title>{careersOnly ? "HR Workspace" : "Admin Workspace"} | Ruchi Realty</title><meta name="robots" content="noindex,nofollow" /></Head>
        {tab === "dashboard" ? <AdminDashboard onTab={setTab} user={user} /> : null}
        {tab === "projects" ? <ProjectsAdmin /> : null}
        {tab === "team" ? <TeamAdmin /> : null}
        {tab === "careers" ? <CareersAdmin /> : null}
        {tab === "leads" ? <LeadsAdmin /> : null}
        {tab === "settings" ? <SettingsAdmin /> : null}
        {tab === "blogs" ? <BlogsAdmin /> : null}
        {tab === "media" || tab.startsWith("media_") ? <MediaAdmin initialTab={tab === "media_press" ? "press" : tab === "media_events" ? "events" : "gallery"} onSectionChange={(section) => setTab(`media_${section}`)} /> : null}
    </AdminShell>
  );
}
