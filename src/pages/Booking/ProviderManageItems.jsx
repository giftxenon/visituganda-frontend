// Replaces: ProviderPostSingleCompanyCarsList.jsx (BusinessCarManagement)
// Route: /business/dashboard/:vertical/manage
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainContentDetailPageLayout from "../../components/layout/dashboard/MainContentDetailPageLayout";
import { Stack, Card, Avatar, Typography, Button } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { getVertical } from "../../config/verticals";

export default function ProviderManageItems() {
  const navigate = useNavigate();
  const { vertical } = useParams();
  const v = getVertical(vertical);

  if (!v) return <Typography sx={{ p: 4 }}>Unknown service.</Typography>;

  // Normally fetched from backend (logged-in business)
  const business = {
    name: "My Business",
    location: "Uganda",
    category: v.title,
    description: `We offer ${v.title.toLowerCase()} services across Uganda.`,
    logo: v.defaultImage,
  };

  const label = v.itemLabel;

  const leftContent = (
    <Card sx={{ p: 3 }}>
      <Stack spacing={2} alignItems="center">
        <Avatar src={business.logo} sx={{ width: 120, height: 120 }} />
        <Typography variant="h5" fontWeight={700}>{business.name}</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <LocationOnIcon fontSize="small" />
          <Typography variant="body2">{business.location}</Typography>
        </Stack>
        <Typography variant="caption" color="text.secondary">{business.category}</Typography>
        <Typography variant="body2" textAlign="center">{business.description}</Typography>
      </Stack>
    </Card>
  );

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
        Manage Your {label}s
      </Typography>
      <Button
        variant="contained"
        color="success"
        size="large"
        onClick={() => navigate(`/business/dashboard/${vertical}/post`)}
      >
        Add New {label}
      </Button>
      <Typography variant="body2" color="text.secondary" mt={2} textAlign="center">
        Click the button above to add a new {label.toLowerCase()} to your company listings.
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
