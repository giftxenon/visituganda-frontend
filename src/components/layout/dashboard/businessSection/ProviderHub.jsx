import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { slugForCategory, getVertical } from "../../../../config/verticals";
import BusinessItemManagement from "../../../../pages/Booking/BusinessItemManagement";

const API = import.meta.env.VITE_API_BASE_URL;
const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("jwtToken")}` });

// Loads data from an endpoint that may not exist yet.
function usePanel(path) {
  const [state, setState] = useState({ loading: true, data: null, unavailable: false });
  useEffect(() => {
    fetch(`${API}${path}`, { headers: authHeader() })
      .then(async (r) => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then((data) => setState({ loading: false, data, unavailable: false }))
      .catch(() => setState({ loading: false, data: null, unavailable: true }));
  }, [path]);
  return state;
}

const Unavailable = ({ what }) => <p style={{ color: "#777" }}>{what} are not available yet.</p>;

function Profile({ company }) {
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <img
        src={`${API}/api/v1/businesses/logo/${company.id}`}
        alt="logo"
        style={{ width: 90, height: 90, borderRadius: 12, objectFit: "cover" }}
      />
      <div>
        <h2 style={{ margin: 0 }}>{company.companyName}</h2>
        <p style={{ margin: "4px 0" }}>{company.category} · {company.location}</p>
        <p style={{ margin: 0 }}>{company.phone} · {company.email}</p>
        <p style={{ margin: "4px 0" }}>{company.description}</p>
      </div>
    </div>
  );
}

function Messages() {
  const { loading, data, unavailable } = usePanel("/api/v1/conversations/company");
  if (loading) return <p>Loading...</p>;
  if (unavailable) return <Unavailable what="Messages" />;
  if (!data.length) return <p>No messages yet.</p>;
  return data.map((c) => (
    <div key={c.id} style={{ borderBottom: "1px solid #eee", padding: 8 }}>
      <strong>{c.customerName}</strong> about {c.itemTitle}
      <div style={{ color: "#555" }}>{c.lastMessage}</div>
    </div>
  ));
}

function MyPosts({ slug }) {
  const v = getVertical(slug);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const url =
      slug === "car-rentals"
        ? `${API}/api/v1/cars/my-cars`
        : `${API}/api/v1/${v.itemApi}/my-items`;

    fetch(url, { headers: authHeader() })
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.text()) || `HTTP ${r.status}`);
        return r.json();
      })
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <p>Loading your posts...</p>;
  if (error) return <p style={{ color: "crimson" }}>Could not load posts: {error}</p>;
  if (items.length === 0) return <p>You have not posted any {v.itemLabel.toLowerCase()}s yet.</p>;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
      {items.map((item) => (
        <div key={item.id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
          <h3 style={{ margin: "0 0 6px" }}>{item.title}</h3>
          <p style={{ margin: "0 0 6px" }}>{item.description}</p>
          <strong>{v.priceLabel}: {item[v.priceField] ?? "not set"}</strong>
        </div>
      ))}
    </div>
  );
}


function Notifications() {
  const { loading, data, unavailable } = usePanel("/api/v1/notifications");
  if (loading) return <p>Loading...</p>;
  if (unavailable) return <Unavailable what="Notifications" />;
  if (!data.length) return <p>No notifications.</p>;
  return data.map((n) => <p key={n.id}>{n.text}</p>);
}

function Balance() {
  const { loading, data, unavailable } = usePanel("/api/v1/wallet");
  if (loading) return <p>Loading...</p>;
  if (unavailable) return <Unavailable what="Account balance details" />;
  return <h2>UGX {data.balance}</h2>;
}

const TABS = ["Posts", "Messages", "Notifications", "Balance"];

export default function ProviderHub() {
  const [company, setCompany] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | none | error | ready
  const [errorText, setErrorText] = useState("");
  const [tab, setTab] = useState("Posts");

  useEffect(() => {
    fetch(`${API}/api/v1/businesses/me`, { headers: authHeader() })
      .then(async (r) => {
        if (r.status === 404) {
          const body = await r.text();
          // only a message from our own backend means "no company"
          if (body.toLowerCase().includes("no company")) {
            setStatus("none");
          } else {
            setErrorText("The /businesses/me endpoint was not found (404).");
            setStatus("error");
          }
          return null;
        }
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((c) => {
        if (c) {
          setCompany(c);
          setStatus("ready");
        }
      })
      .catch((e) => {
        setErrorText(e.message);
        setStatus("error");
      });
  }, []);

  if (status === "loading") return <p>Loading...</p>;
  if (status === "error")
    return <p>Could not load your profile ({errorText}). Check the Network tab, or log in again.</p>;
  if (status === "none")
    return (
      <p>
        You have not created a company yet.{" "}
        <Link to="/business/dashboard/createbusiness">Create your company</Link>
      </p>
    );

  const slug = slugForCategory(company.category);
  const v = getVertical(slug);

  if (!v)
    return <p>Unknown category "{company.category}". Check config/verticals.jsx.</p>;

  return (
    <div style={{ padding: 16 }}>
      <Profile company={company} />

      <div style={{ display: "flex", gap: 8, margin: "20px 0", borderBottom: "1px solid #ddd" }}>
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: "8px 14px",
              border: "none",
              background: "none",
              borderBottom: tab === t ? "3px solid #0a7" : "3px solid transparent",
              fontWeight: tab === t ? 700 : 400,
              cursor: "pointer",
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Posts" && (
   <>
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 20,
    }}
  >
    <h3 style={{ margin: 0 }}>My {v.itemLabel}s</h3>

    <Link
      to={`/business/dashboard/services/${slug}/post`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 18px",
        background: "#0a7",
        color: "#fff",
        borderRadius: 999,
        fontWeight: 600,
        textDecoration: "none",
        boxShadow: "0 2px 8px rgba(0,170,119,0.35)",
      }}
    >
      <span style={{ fontSize: 20, lineHeight: 1 }}>+</span>
      Post new {v.itemLabel.toLowerCase()}
    </Link>
  </div>

  <MyPosts slug={slug} />
</>
      )}
      {tab === "Messages" && <Messages />}
      {tab === "Notifications" && <Notifications />}
      {tab === "Balance" && <Balance />}
    </div>
  );

  function Thumb({ api, id, fallback }) {
  const [src, setSrc] = useState(fallback);
  useEffect(() => {
    fetch(`${API}/api/v1/${api}/${id}/images`)
      .then((r) => (r.ok ? r.json() : []))
      .then((ids) => {
        if (ids.length) setSrc(`${API}/api/v1/${api}/images/${ids[0]}`);
      })
      .catch(() => {});
  }, [api, id]);
  return (
    <img
      src={src}
      alt=""
      style={{ width: "100%", height: 170, objectFit: "cover", display: "block" }}
    />
  );
}

function MyPosts({ slug }) {
  const v = getVertical(slug);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const url =
      slug === "car-rentals"
        ? `${API}/api/v1/cars/my-cars`
        : `${API}/api/v1/${v.itemApi}/my-items`;

    fetch(url, { headers: authHeader() })
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.text()) || `HTTP ${r.status}`);
        return r.json();
      })
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [slug]);

  // placeholders: wire these to the backend later
  const handleEdit = (item) => alert(`Edit "${item.title}" is coming soon`);
  const handleDelete = (item) => alert(`Delete "${item.title}" is coming soon`);

  if (loading) return <p>Loading your posts...</p>;
  if (error) return <p style={{ color: "crimson" }}>Could not load posts: {error}</p>;
  if (items.length === 0)
    return <p>You have not posted any {v.itemLabel.toLowerCase()}s yet.</p>;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
        gap: 20,
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            background: "#fff",
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
          }}
        >
          <Thumb api={v.itemApi} id={item.id} fallback={v.defaultImage} />

          <div style={{ padding: 14 }}>
            <h3 style={{ margin: "0 0 6px" }}>{item.title}</h3>
            <p style={{ margin: "0 0 8px", color: "#555" }}>{item.description}</p>
            <strong>
              {v.priceLabel}: {item[v.priceField] ?? "not set"}
            </strong>

            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button
                onClick={() => handleEdit(item)}
                style={{
                  flex: 1, padding: "8px 0", border: "none", borderRadius: 8,
                  background: "#0a7", color: "#fff", fontWeight: 600, cursor: "pointer",
                }}
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(item)}
                style={{
                  flex: 1, padding: "8px 0", border: "none", borderRadius: 8,
                  background: "#d33", color: "#fff", fontWeight: 600, cursor: "pointer",
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
}