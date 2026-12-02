// src/pages/booking/ProviderPostItem.jsx
//
// Replaces: ProviderPostSingleCarDetails.jsx
// One "post a new item" page for all 5 use cases.
// Route: /business/dashboard/services/:vertical/post
//
// What changes per use case lives in:
//   - src/config/verticals.js      -> itemApi, itemLabel, fallbackImages
//   - src/config/verticalForms.js  -> form fields, heading, price field
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useParams } from "react-router-dom";
import {
  Stack,
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardMedia,
  CardContent,
  Grid,
  MenuItem,
  Divider,
  CircularProgress,
  IconButton,
  Snackbar,
  Alert,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";

import { getVertical } from "../../config/verticals";
import { getVerticalForm } from "../../config/verticalForms";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const DEFAULT_MAX_IMAGES = 4;

/* Renders one field from config: text, number, select or textarea */
function FormField({ field, value, onChange }) {
  const common = {
    label: field.label,
    name: field.name,
    value,
    onChange,
    required: field.required,
    fullWidth: true,
  };

  if (field.type === "select") {
    return (
      <TextField {...common} select>
        {field.options.map((opt) => (
          <MenuItem key={opt} value={opt}>
            {opt}
          </MenuItem>
        ))}
      </TextField>
    );
  }

  if (field.type === "textarea") {
    return <TextField {...common} multiline rows={field.rows || 4} />;
  }

  if (field.type === "number") {
    return (
      <TextField
        {...common}
        type="number"
        inputProps={{ min: field.min, max: field.max, step: field.step }}
      />
    );
  }

  return <TextField {...common} />;
}

/* Lays a list of fields out in a 2-column grid; `full` fields take the whole row */
function FieldGrid({ fields, values, onChange }) {
  return (
    <Grid container spacing={2}>
      {fields.map((field) => (
        <Grid item xs={12} sm={field.full ? 12 : 6} key={field.name}>
          <FormField field={field} value={values[field.name] ?? ""} onChange={onChange} />
        </Grid>
      ))}
    </Grid>
  );
}

export default function ProviderPostItem() {
  const { vertical } = useParams();
  const v = getVertical(vertical);
  const form = getVerticalForm(vertical);

  // every field in the form, flattened (used for initial state and submit)
  const allFields = useMemo(
    () => (form ? [...form.basic, ...form.specs, form.about] : []),
    [form]
  );

  const buildInitialState = () =>
    allFields.reduce((acc, f) => ({ ...acc, [f.name]: "" }), {});

  const [values, setValues] = useState(buildInitialState);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [activePreview, setActivePreview] = useState(0);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, severity: "success", message: "" });

  const maxImages = form?.maxImages ?? DEFAULT_MAX_IMAGES;
  const imagesRequired = form?.imagesRequired ?? false;

  // Reset the form when the provider switches to a different use case
  useEffect(() => {
    setValues(buildInitialState());
    clearImages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vertical]);

  // Free preview URLs when leaving the page
  const previewsRef = useRef([]);
  previewsRef.current = imagePreviews;
  useEffect(() => {
    return () => previewsRef.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  if (!v || !form) {
    return <Typography sx={{ p: 4 }}>Unknown service.</Typography>;
  }

  const label = v.itemLabel;
  const showToast = (severity, message) => setToast({ open: true, severity, message });

  const handleChange = (e) => {
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  function clearImages() {
    previewsRef.current.forEach((url) => URL.revokeObjectURL(url));
    setImageFiles([]);
    setImagePreviews([]);
    setActivePreview(0);
  }

  const handleImageChange = (e) => {
    const selected = Array.from(e.target.files);
    const combined = [...imageFiles, ...selected];

    if (combined.length > maxImages) {
      showToast("warning", `You can upload a maximum of ${maxImages} image${maxImages > 1 ? "s" : ""}.`);
      e.target.value = "";
      return;
    }

    setImageFiles(combined);
    setImagePreviews([...imagePreviews, ...selected.map((f) => URL.createObjectURL(f))]);
    setActivePreview(0);
    e.target.value = ""; // lets the same file be picked again after removal
  };

  const handleRemoveImage = (index) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImageFiles(imageFiles.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
    setActivePreview(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (imagesRequired && imageFiles.length === 0) {
      showToast("error", `Add at least one image of the ${label.toLowerCase()}.`);
      return;
    }

    setLoading(true);
    const token = localStorage.getItem("jwtToken");

    try {
      const formData = new FormData();
      allFields.forEach((f) => {
        const fallback = f.name === "rating" ? "0" : "";
        formData.append(f.name, values[f.name] === "" ? fallback : values[f.name]);
      });
      imageFiles.forEach((file) => formData.append("images", file));

           const response = await fetch(`${API_BASE_URL}/api/v1/${v.itemApi}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!response.ok) {
        // read the backend's reason instead of throwing a generic error
        const text = await response.text();
        console.error("Post failed:", response.status, text);

        let message = text;
        try {
          message = JSON.parse(text).message || text; // Spring's error JSON has a "message" field
        } catch {
          // body was not JSON, keep the raw text
        }

        throw new Error(message || `Failed to post ${label.toLowerCase()} (${response.status})`);
      }

      await response.json();
      showToast("success", `${label} posted. Customers can now see it.`);
      setValues(buildInitialState());
      clearImages();
    } catch (err) {
      console.error(err);
      showToast("error", err.message || `Could not post the ${label.toLowerCase()}. Try again.`);
    } finally {
      setLoading(false);
    }
  };

  const previewImage =
    imagePreviews[activePreview] || v.fallbackImages?.[0] || v.defaultImage || "";

  return (
    <Box sx={{ width: "100%", p: { xs: 2, sm: 4 } }}>
      <Stack spacing={4}>
        <Typography variant="h4" fontWeight={700}>
          {form.heading}
        </Typography>

        <Typography variant="body1" color="text.secondary">
          {form.intro}
        </Typography>

        <Divider />

        <Grid container spacing={4}>
          {/* LEFT: FORM */}
          <Grid item xs={12} md={7}>
            <Stack spacing={3} component="form" onSubmit={handleSubmit}>
              <Typography variant="h6" fontWeight={600}>
                Basic Information
              </Typography>

              {/* Title + description first, then images, then rating/price */}
              <FieldGrid fields={form.basic.slice(0, 2)} values={values} onChange={handleChange} />

              {/* Image upload */}
              <Box>
                <Typography variant="body2" fontWeight={600} mb={1}>
                  {form.imagesLabel} ({imageFiles.length}/{maxImages})
                </Typography>

                {imageFiles.length < maxImages && (
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<CloudUploadIcon />}
                    fullWidth
                    sx={{ py: 2, border: "2px dashed #ccc", mb: 2 }}
                  >
                    Click to add images ({maxImages - imageFiles.length} remaining)
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      multiple={maxImages > 1}
                      onChange={handleImageChange}
                    />
                  </Button>
                )}

                {imagePreviews.length > 0 && (
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    {imagePreviews.map((src, index) => (
                      <Box
                        key={src}
                        onClick={() => setActivePreview(index)}
                        sx={{
                          position: "relative",
                          width: 80,
                          height: 80,
                          border:
                            activePreview === index ? "2px solid #2e7d32" : "2px solid transparent",
                          borderRadius: 1,
                          cursor: "pointer",
                          overflow: "hidden",
                        }}
                      >
                        <img
                          src={src}
                          alt={`preview-${index}`}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                        <IconButton
                          size="small"
                          aria-label="Remove image"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            handleRemoveImage(index);
                          }}
                          sx={{
                            position: "absolute",
                            top: 0,
                            right: 0,
                            background: "rgba(0,0,0,0.5)",
                            color: "white",
                            p: "2px",
                            "&:hover": { background: "rgba(200,0,0,0.8)" },
                          }}
                        >
                          <DeleteIcon fontSize="inherit" />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>

              <FieldGrid fields={form.basic.slice(2)} values={values} onChange={handleChange} />

              {form.specs.length > 0 && (
                <>
                  <Divider />
                  <Typography variant="h6" fontWeight={600}>
                    Specifications
                  </Typography>
                  <FieldGrid fields={form.specs} values={values} onChange={handleChange} />
                </>
              )}

              <Divider />

              <Typography variant="h6" fontWeight={600}>
                About this {label}
              </Typography>

              <FormField
                field={{ ...form.about, type: "textarea" }}
                value={values[form.about.name] ?? ""}
                onChange={handleChange}
              />

              <Button
                type="submit"
                variant="contained"
                color="success"
                size="large"
                sx={{ mt: 2 }}
                disabled={loading}
                startIcon={loading && <CircularProgress size={20} />}
              >
                {loading ? "Posting..." : form.submitLabel}
              </Button>
            </Stack>
          </Grid>

          {/* RIGHT: LIVE PREVIEW */}
          <Grid item xs={12} md={5}>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Live Preview
            </Typography>

            <Card>
              {previewImage && (
                <CardMedia
                  component="img"
                  height="220"
                  image={previewImage}
                  alt={`${label} preview`}
                />
              )}

              {imagePreviews.length > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", gap: 1, pt: 1 }}>
                  {imagePreviews.map((_, i) => (
                    <Box
                      key={i}
                      onClick={() => setActivePreview(i)}
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        cursor: "pointer",
                        background: activePreview === i ? "#2e7d32" : "#ccc",
                      }}
                    />
                  ))}
                </Box>
              )}

              <CardContent>
                <Typography variant="h6" fontWeight="bold">
                  {values.title || `${label} Title`}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {values.description || "Short description will appear here"}
                </Typography>

                <Typography mt={1}>Rating: {values.rating || "0"}</Typography>

                <Typography fontWeight={600}>
                  Cost per {form.priceUnit}: ${values[form.priceField] || "0"}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Stack>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((t) => ({ ...t, open: false }))}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
