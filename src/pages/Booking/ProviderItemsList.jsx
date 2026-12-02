// Replaces: ClientViewSingleCompanyCarsList.jsx (CarRentalDetail)
// One company's items — works for all 5 use cases.
// Route: /customer/dashboard/services/:vertical/:companyId
import React, { useState, useEffect } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import MainContentDetailPageLayout from "../../components/layout/dashboard/MainContentDetailPageLayout";
import CompanySidebar from "../../components/layout/dashboard/CompanySidebar";
import { Stack, Box, Typography, Grid } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ItemCard from "./ItemCard";
import { getVertical } from "../../config/verticals";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function ProviderItemsList() {
  const { vertical, companyId } = useParams();
  const v = getVertical(vertical);
  const location = useLocation();
  const navigate = useNavigate();

  const company = location.state?.company;
  const rightContent = <CompanySidebar company={company} />;

  // add `heroImages: [...]` to a use case in verticals.js to customise
  const heroImages = v?.heroImages?.length ? v.heroImages : [v?.defaultImage];

  const [currentHero, setCurrentHero] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHero((prev) => (prev + 1) % heroImages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [heroImages.length]);

  useEffect(() => {
    if (!v || !companyId) return;
    const fetchItems = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/${v.itemApi}/company/${companyId}`);
        if (!res.ok) throw new Error(`Failed to fetch ${v.itemApi}`);
        setItems(await res.json());
      } catch (error) {
        console.error(`Error fetching company ${v.itemApi}:`, error);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, [v, companyId]);

  const renderStars = (rating) => {
    const safe = Math.min(Math.max(Number(rating) || 0, 0), 5);
    const full = Math.floor(safe);
    return (
      <>
        {Array(full).fill(null).map((_, i) => <span key={`f-${i}`}>★</span>)}
        {Array(5 - full).fill(null).map((_, i) => (
          <span key={`e-${i}`} style={{ opacity: 0.3 }}>★</span>
        ))}
      </>
    );
  };

  if (!v) return <Typography sx={{ p: 4 }}>Unknown service.</Typography>;

  const label = v.itemLabel.toLowerCase();

  const leftContent = (
    <Stack spacing={3} sx={{ width: "100%" }}>
      <Box sx={{ position: "relative", height: { xs: 250, sm: 450 } }}>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${heroImages[currentHero]})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            transition: "background-image 0.5s ease-in-out",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.85))",
          }}
        />
        <Stack spacing={1} sx={{ position: "absolute", bottom: 24, left: 24, color: "#fff" }}>
          <Typography variant="h4" fontWeight={700}>{company?.name}</Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <LocationOnIcon fontSize="small" />
            <Typography>{company?.location || "Uganda"}</Typography>
          </Stack>
        </Stack>
      </Box>

      {loading ? (
        <Typography>Loading {label}s...</Typography>
      ) : items.length === 0 ? (
        <Typography>No {label}s posted under this company yet.</Typography>
      ) : (
        <Grid container spacing={2}>
          {items.map((item) => (
            <Grid item xs={12} sm={6} key={item.id}>
              <ItemCard
                v={v}
                vertical={vertical}
                item={item}
                companyId={companyId}
                company={company}
                navigate={navigate}
                renderStars={renderStars}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Stack>
  );

  return (
    <MainContentDetailPageLayout
      leftContent={leftContent}
      rightContent={rightContent}
      hideRightOnMobile={true}
    />
  );
}
