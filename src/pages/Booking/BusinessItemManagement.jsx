// src/pages/booking/BusinessItemManagement.jsx
//
// Replaces: BusinessCarManagement.jsx
// The provider's home page for one use case: business profile + "add new" button.
// Route: /business/dashboard/services/:vertical
//
// Labels come from verticals.js (itemLabel) and verticalForms.js (heading),
// so the same page serves car rental, travel partner, accommodation,
// attractions and airport tax.
import React from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Stack, Card, Avatar, Typography, Button } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";

import MainContentDetailPageLayout from "../../components/layout/dashboard/MainContentDetailPageLayout";
import { getVertical } from "../../config/verticals";

// Change this in one place if your provider routes use a different prefix
const postItemPath = (vertical) => `/business/dashboard/services/${vertical}/post`;

export default function BusinessItemManagement() {
  const { vertical } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const v = getVertical(vertical);

  if (!v) return <Typography sx={{ p: 4 }}>Unknown service.</Typography>;

  const itemLabel = v.itemLabel; // e.g. "Car", "Room", "Trip"
  const itemLabelLower = itemLabel.toLowerCase();

  // TODO: replace with the logged-in business fetched from your backend.
  // Until then, a business can be passed via navigate(..., { state: { business } }).
  const business = state?.business || {
    name: "Your Business",
    location: "Uganda",
    description: "Add a description of your business so customers know who you are.",
    logo: v.defaultImage || "/imagesFolderO/defaultCar.jpg",
  };

  // ---------------- LEFT: BUSINESS PROFILE ----------------
  const leftContent = (
    <Card sx={{ p: 3 }}>
      <Stack spacing={2} alignItems="center">
        <Avatar src={business.logo} alt={business.name} sx={{ width: 120, height: 120 }} />

        <Typography variant="h5" fontWeight={700}>
          {business.name}
        </Typography>

        <Stack direction="row" spacing={1} alignItems="center">
          <LocationOnIcon fontSize="small" />
          <Typography variant="body2">{business.location}</Typography>
        </Stack>

        <Typography variant="caption" color="text.secondary">
          {v.label || v.title || itemLabel}
        </Typography>

        <Typography variant="body2" textAlign="center">
          {business.description}
        </Typography>
      </Stack>
    </Card>
  );

  // ---------------- RIGHT: ADD NEW ITEM ----------------
  const rightContent = (
    <Card
      sx={{
        p: 3,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
      }}
    >
      <Typography variant="h6" fontWeight={600} mb={2}>
        Manage Your {itemLabel}s
      </Typography>

      <Button
        variant="contained"
        color="success"
        size="large"
        onClick={() => navigate(postItemPath(vertical), { state: { business } })}
      >
        Add New {itemLabel}
      </Button>

      <Typography variant="body2" color="text.secondary" mt={2} textAlign="center">
        Add a new {itemLabelLower} to your company listings. Customers see it as soon as it is posted.
      </Typography>
    </Card>
  );

  return (
    <MainContentDetailPageLayout
      leftContent={leftContent}
      rightContent={rightContent}
      hideRightOnMobile={false}
    />
  );
}
