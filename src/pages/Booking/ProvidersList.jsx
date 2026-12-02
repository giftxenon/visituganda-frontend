// Replaces CarRental.jsx — works for all 5 use cases.
// Route: /customer/dashboard/services/:vertical
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import UsecaseTemplate from "../../components/common/UsecaseTemplate";
import { getVertical } from "../../config/verticals";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function ProvidersList() {
  const { vertical } = useParams();
  const v = getVertical(vertical);
  const navigate = useNavigate();
  const [providers, setProviders] = useState([]);

  useEffect(() => {
    if (!v) return;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/businesses/all`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setProviders(
          data
            .filter((b) => b.category === v.category)
            .map((b) => ({
              id: b.id,
              name: b.companyName,
              rating: b.rating ?? 4.5,
              image: `${API_BASE_URL}/api/v1/businesses/logo/${b.id}`,
              location: b.location || "Uganda",
            }))
        );
      } catch (err) {
        console.error(`Failed to fetch ${v.title}:`, err);
        setProviders([]);
      }
    })();
  }, [vertical]);

  if (!v) return <p>Unknown service</p>;

  const handleClick = (company) => {
    if (!company.id) return;
    navigate(`/customer/dashboard/services/${vertical}/${company.id}`, { state: { company } });
  };

  return (
    <UsecaseTemplate
      title={v.title}
      items={providers.length > 0 ? providers : v.fallbackProviders}
      onItemClick={handleClick}
    />
  );
}
