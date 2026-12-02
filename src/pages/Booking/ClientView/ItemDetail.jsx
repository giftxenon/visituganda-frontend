// src/pages/booking/ItemDetail.jsx
//
// Replaces: SingleCarDetail.jsx
// ONE detail page for all 5 use cases.
// Route: /customer/dashboard/services/:vertical/:companyId/:itemId
//
// Everything that differs between use cases comes from config:
//   - verticals.js      -> itemApi, itemLabel, priceField, priceLabel, defaultImage
//   - verticalForms.js  -> specs (the spec rows), about label
//   - PRICING (below)   -> how the booking calculator behaves
import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import {
  Stack,
  Box,
  Typography,
  CardMedia,
  Button,
  TextField,
  IconButton,
  MenuItem,
  Divider,
  Modal,
} from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import CloseIcon from "@mui/icons-material/Close";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

import MainContentDetailPageLayout from "../../../components/layout/dashboard/MainContentDetailPageLayout";
import PaymentModal from "../../../components/payments/PaymentModal";
import CompanySidebar from "../../../components/layout/dashboard/CompanySidebar";
import { getVertical } from "../../../config/verticals";
import { getVerticalForm } from "../../../config/verticalForms";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/* How the booking calculator works for each use case.
 *   range    -> start + end date, units = number of days/nights
 *   quantity -> one date + a number (people, rides, trips)
 * Add a new use case here when you add one to verticals.js.
 */
const PRICING = {
  "car-rentals": { mode: "range", title: "Rental Calculator", startLabel: "Start Date", endLabel: "Return Date", unitLabel: "Days" },
  accommodation: { mode: "range", title: "Stay Calculator", startLabel: "Check-in", endLabel: "Check-out", unitLabel: "Nights" },
  "travel-partners": { mode: "quantity", title: "Trip Calculator", dateLabel: "Trip Date", quantityLabel: "Number of trips" },
  "airport-taxi": { mode: "quantity", title: "Ride Calculator", dateLabel: "Pick-up Date", quantityLabel: "Number of rides" },
  attractions: { mode: "quantity", title: "Tour Calculator", dateLabel: "Visit Date", quantityLabel: "Number of people" },
};

const currencyFlagMap = {
  USD: "🇺🇸",
  EUR: "🇪🇺",
  GBP: "🇬🇧",
  UGX: "🇺🇬",
  KES: "🇰🇪",
  JPY: "🇯🇵",
  CAD: "🇨🇦",
  AUD: "🇦🇺",
};

/* Fetch currency rates once and reuse them across pages */
let cachedRates = null;
function useCurrencyRates() {
  const [rates, setRates] = useState(cachedRates || { USD: 1 });

  useEffect(() => {
    if (cachedRates) return;
    (async () => {
      try {
        const res = await fetch("https://cdn.moneyconvert.net/api/latest.json");
        const data = await res.json();
        cachedRates = data.rates;
        setRates(data.rates);
      } catch (err) {
        console.error("Error fetching currency rates:", err);
      }
    })();
  }, []);

  return rates;
}

export default function ItemDetail() {
  const { vertical, itemId } = useParams();
  const location = useLocation();

  const v = getVertical(vertical);
  const form = getVerticalForm(vertical);
  const company = location.state?.company || null;

  const [item, setItem] = useState(location.state?.item || null);
  const [images, setImages] = useState([]);
  const [currentImage, setCurrentImage] = useState(0);
  const [openPayment, setOpenPayment] = useState(false);
  const [booking, setBooking] = useState(null);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const api = v?.itemApi;
  const fallbackImage = v?.defaultImage;

  /* Load the item if we did not arrive from a card with it in router state */
  useEffect(() => {
    if (item || !api || !itemId) return;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/${api}/${itemId}`);
        if (!res.ok) throw new Error(`Status ${res.status}`);
        setItem(await res.json());
      } catch (error) {
        console.error(`Error fetching ${api}:`, error);
      }
    })();
  }, [api, itemId, item]);

  /* Load the images */
  useEffect(() => {
    if (!api || !itemId) return;
    const fallback = fallbackImage ? [fallbackImage] : [];

    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/${api}/${itemId}/images`);
        const ids = await res.json();
        setImages(
          ids && ids.length > 0
            ? ids.map((id) => `${API_BASE_URL}/api/v1/${api}/images/${id}`)
            : fallback
        );
      } catch (error) {
        console.error(`Error fetching ${api} images:`, error);
        setImages(fallback);
      }
      setCurrentImage(0);
    })();
  }, [api, itemId, fallbackImage]);

  if (!v || !form) return <Typography sx={{ p: 3 }}>Unknown service.</Typography>;
  if (!item) {
    return <Typography sx={{ p: 3 }}>Loading {v.itemLabel.toLowerCase()} details...</Typography>;
  }

  const price = Number(item[v.priceField]) || 0;
  const pricing = PRICING[vertical] || PRICING["car-rentals"];

  const nextImage = () => setCurrentImage((p) => (p + 1) % images.length);
  const prevImage = () => setCurrentImage((p) => (p - 1 + images.length) % images.length);
  const openLightbox = (i) => {
    setLightboxIndex(i);
    setLightboxOpen(true);
  };
  const closeLightbox = () => setLightboxOpen(false);
  const lightboxNext = () => setLightboxIndex((p) => (p + 1) % images.length);
  const lightboxPrev = () => setLightboxIndex((p) => (p - 1 + images.length) % images.length);

  const specValue = (name) => {
    const val = item[name];
    return val === undefined || val === null || val === "" ? "N/A" : val;
  };

  const rightContent = <CompanySidebar company={company} />;

  return (
    <MainContentDetailPageLayout
      leftContent={
        <Stack spacing={3} sx={{ width: "100%" }}>
          {/* Hero Carousel */}
          <Box
            sx={{
              position: "relative",
              width: "100%",
              height: { xs: 250, sm: 500 },
              overflow: "hidden",
              borderRadius: 2,
              "&:hover img": { transform: "scale(1.05)", transition: "transform 0.5s ease" },
            }}
          >
            <CardMedia
              component="img"
              src={images[currentImage]}
              alt={item.title}
              onClick={() => openLightbox(currentImage)}
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transition: "transform 0.5s ease",
                cursor: "zoom-in",
              }}
            />

            {/* Gradient Overlay */}
            <Box
              sx={{
                position: "absolute",
                bottom: 0,
                left: 0,
                width: "100%",
                height: "50%",
                background: "linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0))",
                pointerEvents: "none",
              }}
            />

            {/* Title */}
            <Stack
              sx={{
                position: "absolute",
                bottom: { xs: 60, sm: 48 },
                left: 24,
                color: "#fff",
                pointerEvents: "none",
              }}
            >
              <Typography variant="h4" fontWeight={700}>
                {item.title}
              </Typography>
            </Stack>

            {/* Arrows */}
            {images.length > 1 && (
              <>
                <IconButton
                  onClick={prevImage}
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: 16,
                    transform: "translateY(-50%)",
                    color: "#fff",
                    bgcolor: "rgba(0,0,0,0.3)",
                    "&:hover": { bgcolor: "rgba(0,0,0,0.5)" },
                  }}
                >
                  <ArrowBackIosIcon />
                </IconButton>
                <IconButton
                  onClick={nextImage}
                  sx={{
                    position: "absolute",
                    top: "50%",
                    right: 16,
                    transform: "translateY(-50%)",
                    color: "#fff",
                    bgcolor: "rgba(0,0,0,0.3)",
                    "&:hover": { bgcolor: "rgba(0,0,0,0.5)" },
                  }}
                >
                  <ArrowForwardIosIcon />
                </IconButton>
              </>
            )}

            {/* Thumbnails: clicking one opens the lightbox on that image */}
            {images.length > 1 && (
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  position: "absolute",
                  bottom: 8,
                  left: "50%",
                  transform: "translateX(-50%)",
                  overflowX: "auto",
                  px: 1,
                }}
              >
                {images.map((img, i) => (
                  <Box
                    key={i}
                    onClick={() => {
                      setCurrentImage(i);
                      openLightbox(i);
                    }}
                    sx={{
                      width: 60,
                      height: 40,
                      minWidth: 60,
                      borderRadius: 1,
                      border: i === currentImage ? "2px solid #4caf50" : "1px solid #fff",
                      cursor: "pointer",
                      backgroundImage: `url(${img})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      transition: "all 0.3s ease",
                    }}
                  />
                ))}
              </Stack>
            )}
          </Box>

          {/* Lightbox */}
          <Modal open={lightboxOpen} onClose={closeLightbox}>
            <Box
              sx={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                bgcolor: "rgba(0,0,0,0.92)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1300,
              }}
              onClick={closeLightbox}
            >
              <IconButton
                onClick={closeLightbox}
                sx={{
                  position: "absolute",
                  top: 16,
                  right: 16,
                  color: "#fff",
                  bgcolor: "rgba(255,255,255,0.1)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
                }}
              >
                <CloseIcon />
              </IconButton>

              {images.length > 1 && (
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    lightboxPrev();
                  }}
                  sx={{
                    position: "absolute",
                    left: 16,
                    color: "#fff",
                    bgcolor: "rgba(255,255,255,0.1)",
                    "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
                  }}
                >
                  <ArrowBackIosIcon />
                </IconButton>
              )}

              <Box
                component="img"
                src={images[lightboxIndex]}
                alt={`${v.itemLabel.toLowerCase()}-full-${lightboxIndex}`}
                onClick={(e) => e.stopPropagation()}
                sx={{
                  maxWidth: "90vw",
                  maxHeight: "90vh",
                  objectFit: "contain",
                  borderRadius: 2,
                  boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
                }}
              />

              {images.length > 1 && (
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    lightboxNext();
                  }}
                  sx={{
                    position: "absolute",
                    right: 16,
                    color: "#fff",
                    bgcolor: "rgba(255,255,255,0.1)",
                    "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
                  }}
                >
                  <ArrowForwardIosIcon />
                </IconButton>
              )}

              <Typography
                sx={{ position: "absolute", bottom: 16, color: "#fff", fontSize: 14, opacity: 0.7 }}
              >
                {lightboxIndex + 1} / {images.length}
              </Typography>
            </Box>
          </Modal>

          {/* Price */}
          <Typography variant="h6" fontWeight="bold">
            {v.priceLabel}: ${price}
          </Typography>

          <Divider />

          {/* Specs and About: rows come from verticalForms.js */}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={3} sx={{ width: "100%" }}>
            {form.specs.length > 0 && (
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" fontWeight={600} mb={1}>
                  Specifications
                </Typography>
                <Stack spacing={1}>
                  {form.specs.map((s) => (
                    <Typography key={s.name}>
                      <strong>{s.label}:</strong> {specValue(s.name)}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            )}

            <Box sx={{ flex: 2 }}>
              <Typography variant="h6" fontWeight={600} mb={1}>
                About this {v.itemLabel}
              </Typography>
              <Typography variant="body1" sx={{ fontSize: 16, color: "text.secondary" }}>
                {item.about || item.description || "No description available."}
              </Typography>
            </Box>
          </Stack>

          <Divider />

          <BookingCalculator pricing={pricing} unitPrice={price} onChange={setBooking} />

          <Button
            variant="contained"
            color="success"
            size="large"
            onClick={() => setOpenPayment(true)}
          >
            Book this {v.itemLabel}
          </Button>

          <PaymentModal
            open={openPayment}
            onClose={() => setOpenPayment(false)}
            vertical={vertical}
            item={item}
            booking={booking}
          />
        </Stack>
      }
      rightContent={rightContent}
    />
  );
}

/* ----------------- Booking Calculator (all use cases) ----------------- */
function BookingCalculator({ pricing, unitPrice, onChange }) {
  const rates = useCurrencyRates();
  const isRange = pricing.mode === "range";

  const [startDate, setStartDate] = useState(dayjs());
  const [endDate, setEndDate] = useState(dayjs().add(1, "day"));
  const [quantity, setQuantity] = useState(1);
  const [currency, setCurrency] = useState("USD");

  const units = isRange ? Math.max(endDate.diff(startDate, "day"), 1) : Math.max(Number(quantity) || 1, 1);
  const total = units * unitPrice;
  const convertedTotal = (total * (rates[currency] || 1)).toFixed(2);

  /* Report the booking upward so the payment modal knows what is being paid for */
  useEffect(() => {
    onChange?.({
      startDate: startDate.format("YYYY-MM-DD"),
      endDate: isRange ? endDate.format("YYYY-MM-DD") : null,
      units,
      total,
      currency,
      convertedTotal,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate, units, total, currency, convertedTotal]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Typography variant="h6" fontWeight={600} mb={1}>
        {pricing.title}
      </Typography>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        alignItems="center"
        sx={{ width: "100%" }}
      >
        <DatePicker
          label={isRange ? pricing.startLabel : pricing.dateLabel}
          value={startDate}
          onChange={(newVal) => {
            const next = newVal || dayjs();
            setStartDate(next);
            if (isRange && !endDate.isAfter(next)) setEndDate(next.add(1, "day"));
          }}
          sx={{ flex: 1 }}
        />

        {isRange ? (
          <DatePicker
            label={pricing.endLabel}
            value={endDate}
            minDate={startDate.add(1, "day")}
            onChange={(newVal) => setEndDate(newVal || startDate.add(1, "day"))}
            sx={{ flex: 1 }}
          />
        ) : null}

        {isRange ? (
          <TextField
            label={pricing.unitLabel}
            value={units}
            InputProps={{ readOnly: true }}
            sx={{ flex: 0.5 }}
          />
        ) : (
          <TextField
            label={pricing.quantityLabel}
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            inputProps={{ min: 1 }}
            sx={{ flex: 0.7 }}
          />
        )}

        <TextField
          label="Currency"
          select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          sx={{ flex: 0.5 }}
        >
          {Object.keys(rates).map((cur) => (
            <MenuItem key={cur} value={cur}>
              {currencyFlagMap[cur] || "🏳️"} {cur}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Total Cost"
          value={`${convertedTotal} ${currency}`}
          InputProps={{ readOnly: true }}
          sx={{ flex: 1 }}
        />
      </Stack>
    </LocalizationProvider>
  );
}